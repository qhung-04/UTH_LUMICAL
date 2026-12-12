import { fail, handleError, ok } from "@/lib/api";
import { requireAdmin, requireUser } from "@/lib/auth";
import { validateImageFile } from "@/lib/blogUpload";
import { isCloudinaryConfigured, uploadBuffer, type UploadKind } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";

const MB = 1024 * 1024;
const SAFE_FIELDS = new Set(["file", "folder", "kind"]);
const TOKEN = "[A-Za-z0-9_-]{8,128}";
const ID = "[A-Za-z0-9_-]{5,128}";

type UploadPolicy = { allowedKinds: UploadKind[]; maxBytes: number };

function matches(value: string, expression: RegExp) {
  return value.match(expression)?.slice(1) ?? null;
}

async function uploadPolicy(folder: string): Promise<UploadPolicy | null> {
  if (folder === "templates") {
    await requireAdmin();
    return { allowedKinds: ["image"], maxBytes: 8 * MB };
  }

  const target = matches(folder, new RegExp(`^targets/(${ID})$`));
  if (target) {
    await requireAdmin();
    return { allowedKinds: ["raw"], maxBytes: 20 * MB };
  }

  const project = matches(folder, new RegExp(`^projects/(${ID})/(photos|videos|voice|dates)$`));
  if (project) {
    const user = await requireUser();
    const owned = await prisma.calendarProject.findFirst({
      where: user.role === "ADMIN" ? { id: project[0] } : { id: project[0], userId: user.id },
      select: { id: true },
    });
    if (!owned) throw new Error("FORBIDDEN");
    const destination = project[1];
    return {
      allowedKinds: destination === "photos" ? ["image"] : destination === "videos" || destination === "voice" ? ["video"] : ["image", "video"],
      maxBytes: destination === "photos" || destination === "dates" ? 20 * MB : 60 * MB,
    };
  }

  const manage = matches(folder, new RegExp(`^manage/(${TOKEN})/(videos|voice)$`));
  if (manage) {
    const exists = await prisma.calendarProject.findUnique({ where: { manageToken: manage[0] }, select: { id: true } });
    if (!exists) throw new Error("FORBIDDEN");
    return { allowedKinds: ["video"], maxBytes: 60 * MB };
  }

  const contribute = matches(folder, new RegExp(`^contribute/(${TOKEN})(?:/(videos|voice))?$`));
  if (contribute) {
    const project = await prisma.calendarProject.findUnique({
      where: { contributeToken: contribute[0] },
      select: { contributeOpen: true },
    });
    if (!project?.contributeOpen) throw new Error("FORBIDDEN");
    return contribute[1]
      ? { allowedKinds: ["video"], maxBytes: 60 * MB }
      : { allowedKinds: ["image"], maxBytes: 12 * MB };
  }

  if (folder === "reviews") return { allowedKinds: ["image"], maxBytes: 8 * MB };
  return null;
}

const MEDIA_TYPES: Record<string, readonly string[]> = {
  "video/mp4": ["mp4", "m4v"],
  "video/quicktime": ["mov"],
  "video/webm": ["webm"],
  "audio/mpeg": ["mp3"],
  "audio/wav": ["wav"],
  "audio/x-wav": ["wav"],
  "audio/mp4": ["m4a", "mp4"],
  "audio/webm": ["webm"],
  "audio/ogg": ["ogg"],
};

function extensionOf(filename: string) {
  return filename.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";
}

function validateNonImage(file: File, kind: UploadKind, maxBytes: number) {
  if (file.size === 0) return { status: 422, message: "Tệp rỗng, vui lòng chọn tệp khác." };
  if (file.size > maxBytes) return { status: 413, message: "Tệp vượt quá dung lượng cho phép." };

  const extension = extensionOf(file.name);
  if (kind === "raw") {
    if (extension !== "mind" || !["", "application/octet-stream"].includes(file.type.toLowerCase())) {
      return { status: 415, message: "Chỉ chấp nhận tệp mục tiêu .mind hợp lệ." };
    }
    return null;
  }

  const mediaType = file.type.toLowerCase().split(";", 1)[0];
  const extensions = MEDIA_TYPES[mediaType];
  if (!extensions || !extensions.includes(extension)) {
    return { status: 415, message: "Định dạng âm thanh hoặc video không hợp lệ." };
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    if ([...form.keys()].some((key) => !SAFE_FIELDS.has(key))) return fail("Yêu cầu tải tệp không hợp lệ.", 422);

    const files = form.getAll("file");
    if (files.length !== 1 || !(files[0] instanceof File)) {
      return fail("Mỗi yêu cầu chỉ được tải lên một tệp.", 422);
    }

    const folders = form.getAll("folder");
    const kinds = form.getAll("kind");
    if (folders.length !== 1 || typeof folders[0] !== "string" || folders[0].length > 180) {
      return fail("Thư mục tải tệp không hợp lệ.", 422);
    }
    if (kinds.length !== 1 || typeof kinds[0] !== "string" || !["image", "video", "raw"].includes(kinds[0])) {
      return fail("Loại tệp tải lên không hợp lệ.", 422);
    }

    const folder = folders[0];
    const kind = kinds[0] as UploadKind;
    const policy = await uploadPolicy(folder);
    if (!policy) return fail("Thư mục tải tệp không hợp lệ.", 422);
    if (!policy.allowedKinds.includes(kind)) return fail("Loại tệp không phù hợp với nơi tải lên.", 415);

    const file = files[0];
    let buffer: Buffer;
    if (kind === "image") {
      const validation = await validateImageFile(file, policy.maxBytes, `${policy.maxBytes / MB} MB`);
      if (!validation.ok) return fail(validation.message, validation.status);
      buffer = validation.buffer;
    } else {
      const validation = validateNonImage(file, kind, policy.maxBytes);
      if (validation) return fail(validation.message, validation.status);
      buffer = Buffer.from(await file.arrayBuffer());
    }

    if (!isCloudinaryConfigured()) return fail("Dịch vụ tải tệp hiện chưa sẵn sàng.", 503);
    try {
      const result = await uploadBuffer(buffer, folder, kind);
      return ok({
        url: result.url,
        publicId: result.publicId,
        size: file.size,
        name: file.name,
        hasAudio: result.hasAudio,
        duration: result.duration,
      });
    } catch {
      return fail("Không thể tải tệp lên lúc này. Vui lòng thử lại sau.", 502);
    }
  } catch (error) {
    return handleError(error);
  }
}

export const runtime = "nodejs";
export const maxDuration = 60;
