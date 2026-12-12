export const BLOG_IMAGE_MAX_BYTES = 8 * 1024 * 1024;
export const BLOG_IMAGE_MAX_COUNT = 12;

const ALLOWED_IMAGES = {
  "image/jpeg": { extensions: ["jpg", "jpeg"], signature: "jpeg" },
  "image/png": { extensions: ["png"], signature: "png" },
  "image/webp": { extensions: ["webp"], signature: "webp" },
} as const;

export type BlogImageValidation =
  | { ok: true; buffer: Buffer; mime: keyof typeof ALLOWED_IMAGES }
  | { ok: false; status: number; message: string };

function extensionOf(filename: string) {
  const match = filename.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match?.[1] ?? "";
}

function matchesSignature(bytes: Uint8Array, signature: "jpeg" | "png" | "webp") {
  if (signature === "jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (signature === "png") {
    const expected = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return bytes.length >= expected.length && expected.every((value, index) => bytes[index] === value);
  }
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

export async function validateImageFile(
  file: File,
  maxBytes: number,
  maxSizeLabel: string,
): Promise<BlogImageValidation> {
  if (file.size === 0) return { ok: false, status: 422, message: "Ảnh rỗng, vui lòng chọn ảnh khác." };
  if (file.size > maxBytes) {
    return { ok: false, status: 413, message: `Ảnh vượt quá dung lượng cho phép (${maxSizeLabel}).` };
  }

  const mime = file.type.toLowerCase() as keyof typeof ALLOWED_IMAGES;
  const rule = ALLOWED_IMAGES[mime];
  if (!rule) {
    return { ok: false, status: 415, message: "Chỉ chấp nhận ảnh JPG, PNG hoặc WebP." };
  }

  const extension = extensionOf(file.name);
  if (!(rule.extensions as readonly string[]).includes(extension)) {
    return { ok: false, status: 415, message: "Định dạng tên tệp không khớp với loại ảnh." };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!matchesSignature(bytes, rule.signature)) {
    return { ok: false, status: 415, message: "Nội dung tệp không khớp với định dạng ảnh đã khai báo." };
  }

  return { ok: true, buffer: Buffer.from(bytes), mime };
}

export function validateBlogImage(file: File) {
  return validateImageFile(file, BLOG_IMAGE_MAX_BYTES, "8 MB");
}
