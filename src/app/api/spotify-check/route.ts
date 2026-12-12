import { z } from "zod";
import { fail, handleError, ok } from "@/lib/api";

const SPOTIFY_URL = /^https:\/\/open\.spotify\.com\/(intl-[a-z]{2}\/)?(track|album|playlist|episode)\/[A-Za-z0-9]+/;

const schema = z.object({ url: z.string().trim().url("Link không hợp lệ") });

export async function POST(request: Request) {
  try {
    const { url } = schema.parse(await request.json());
    if (!SPOTIFY_URL.test(url)) {
      return fail("Link chưa đúng định dạng Spotify, cần dạng https://open.spotify.com/track/…", 422);
    }

    const response = await fetch("https://open.spotify.com/oembed?url=" + encodeURIComponent(url), {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      return fail("Spotify không tìm thấy nội dung này hoặc bản nhạc không được phép chia sẻ công khai", 422);
    }

    const data = (await response.json()) as { title?: string; thumbnail_url?: string; provider_name?: string };
    return ok({
      valid: true,
      title: data.title ?? null,
      thumbnailUrl: data.thumbnail_url ?? null,
      canonicalUrl: url.split("?")[0],
    });
  } catch (error) {
    return handleError(error);
  }
}
