export const safeRedirectPath = (value: string | null | undefined): string => {
  if (!value || !value.startsWith("/")) return "/";
  const base = "http://internal.invalid";
  try {
    const url = new URL(value, base);
    if (url.origin !== base || url.pathname.startsWith("//") || url.pathname === "/login") return "/";
    return url.pathname + url.search;
  } catch {
    return "/";
  }
};
