const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://flavia-eight.vercel.app";

export function siteUrl(path: string) {
  return new URL(path, origin).href;
}
