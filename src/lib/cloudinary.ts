import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export type UploadKind ="image" |"video" |"raw" |"auto";

export async function uploadBuffer(buffer: Buffer, folder: string, kind: UploadKind ="auto") {
  return new Promise<{ url: string; publicId: string; hasAudio: boolean | null; duration: number | null }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "postcraft/" + folder, resource_type: kind },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Tải tệp lên thất bại"));
          return;
        }
        const audioInfo = (result as { audio?: Record<string, unknown> }).audio;
        const hasAudio =
          result.resource_type === "video" ? Boolean(audioInfo && Object.keys(audioInfo).length > 0) : null;
        const duration = typeof (result as { duration?: number }).duration === "number" ? (result as { duration?: number }).duration! : null;
        resolve({ url: result.secure_url, publicId: result.public_id, hasAudio, duration });
      },
    );
    stream.end(buffer);
  });
}

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
  );
}

export default cloudinary;
