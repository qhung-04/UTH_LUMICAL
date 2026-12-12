import { fail, handleError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { validateBlogImage } from "@/lib/blogUpload";
import { isCloudinaryConfigured, uploadBuffer } from "@/lib/cloudinary";

const SAFE_FIELDS = new Set(["file", "folder", "kind"]);

export async function POST(request: Request) {
  try {
    await requireAdmin();

    const form = await request.formData();
    if ([...form.keys()].some((key) => !SAFE_FIELDS.has(key))) {
      return fail("Yêu cầu tải ảnh không hợp lệ.", 422);
    }

    const files = form.getAll("file");
    if (files.length !== 1 || !(files[0] instanceof File)) {
      return fail("Mỗi yêu cầu chỉ được tải lên một ảnh.", 422);
    }

    const folders = form.getAll("folder");
    if (folders.length > 1 || (folders.length === 1 && folders[0] !== "blog")) {
      return fail("Thư mục tải ảnh không hợp lệ.", 422);
    }
    const kinds = form.getAll("kind");
    if (kinds.length > 1 || (kinds.length === 1 && kinds[0] !== "image")) {
      return fail("Loại tệp tải lên không hợp lệ.", 422);
    }

    const validation = await validateBlogImage(files[0]);
    if (!validation.ok) return fail(validation.message, validation.status);
    if (!isCloudinaryConfigured()) return fail("Dịch vụ tải ảnh hiện chưa sẵn sàng.", 503);

    try {
      const result = await uploadBuffer(validation.buffer, "blog", "image");
      return ok({
        url: result.url,
        publicId: result.publicId,
        size: files[0].size,
        name: files[0].name,
        hasAudio: null,
        duration: null,
      });
    } catch {
      return fail("Không thể tải ảnh lên lúc này. Vui lòng thử lại sau.", 502);
    }
  } catch (error) {
    return handleError(error);
  }
}

export const runtime = "nodejs";
export const maxDuration = 30;
