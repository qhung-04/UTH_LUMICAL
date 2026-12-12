export type AuthJsonResult =
  | { ok: true; value: unknown }
  | { ok: false; status: 400 | 413 | 415; message: string };

export async function readBoundedAuthJson(request: Request, maxBytes = 4_096): Promise<AuthJsonResult> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (contentType.split(";", 1)[0].trim() !== "application/json") {
    return { ok: false, status: 415, message: "Yêu cầu phải dùng định dạng JSON." };
  }

  const declaredLength = request.headers.get("content-length");
  if (declaredLength) {
    const parsedLength = Number(declaredLength);
    if (!Number.isFinite(parsedLength) || parsedLength < 0) {
      return { ok: false, status: 400, message: "Yêu cầu không hợp lệ." };
    }
    if (parsedLength > maxBytes) {
      return { ok: false, status: 413, message: "Yêu cầu quá lớn." };
    }
  }

  if (!request.body) return { ok: false, status: 400, message: "Dữ liệu không hợp lệ." };

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let raw = "";
  let size = 0;
  let exceeded = false;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        raw += decoder.decode();
        break;
      }

      size += value.byteLength;
      if (size > maxBytes) {
        exceeded = true;
        return { ok: false, status: 413, message: "Yêu cầu quá lớn." };
      }
      raw += decoder.decode(value, { stream: true });
    }
  } catch {
    return { ok: false, status: 400, message: "Không thể đọc yêu cầu." };
  } finally {
    if (exceeded) {
      try {
        await reader.cancel();
      } catch {
        // The size limit is already enforced; cancellation is best effort.
      }
    }
    reader.releaseLock();
  }

  try {
    return { ok: true, value: JSON.parse(raw) as unknown };
  } catch {
    return { ok: false, status: 400, message: "Dữ liệu JSON không hợp lệ." };
  }
}
