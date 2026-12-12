const SAFE_BLOG_PATH = /^\/blog\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSafeCanonicalBlogUrl(value: string, canonicalOrigin: string) {
  try {
    const expectedOrigin = new URL(canonicalOrigin);
    const url = new URL(value);

    return (
      expectedOrigin.origin === canonicalOrigin &&
      (expectedOrigin.protocol === "https:" || expectedOrigin.hostname === "localhost" || expectedOrigin.hostname === "127.0.0.1") &&
      url.origin === expectedOrigin.origin &&
      url.protocol === expectedOrigin.protocol &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      SAFE_BLOG_PATH.test(url.pathname)
    );
  } catch {
    return false;
  }
}
