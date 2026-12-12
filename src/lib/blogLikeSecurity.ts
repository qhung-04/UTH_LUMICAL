import { Prisma } from "@prisma/client";
export { isSameOriginRequest } from "./blogOrigin";

export async function mutationBodyStatus(request: Request): Promise<400 | 413 | null> {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) return 400;
    if (Number(contentLength) > 0) return 413;
  }

  // Some Next adapters expose a stream even when the request has no payload.
  // Read only until the first non-empty chunk, then cancel without buffering it.
  if (!request.body) return null;
  try {
    const reader = request.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) return null;
        if (value?.byteLength) {
          try {
            await reader.cancel();
          } catch {
            // The body has already been rejected; stream cancellation is best effort.
          }
          return 413;
        }
      }
    } finally {
      reader.releaseLock();
    }
  } catch {
    return 400;
  }
}

export function isUniqueConstraintError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}
