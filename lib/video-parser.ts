import type { Platform, VideoItem } from "@/types/video";

function getYouTubeId(url: URL): string | null {
  if (url.hostname === "youtu.be" || url.hostname.endsWith(".youtu.be")) {
    return url.pathname.split("/").filter(Boolean)[0] ?? null;
  }
  if (url.hostname === "youtube.com" || url.hostname.endsWith(".youtube.com")) {
    if (url.pathname === "/watch") return url.searchParams.get("v");
    const parts = url.pathname.split("/").filter(Boolean);
    if (["shorts", "embed", "live"].includes(parts[0] ?? "")) return parts[1] ?? null;
  }
  return null;
}

function getTikTokId(url: URL): string | null {
  const match = url.pathname.match(/\/(?:video|v)\/(\d+)/);
  return match?.[1] ?? null;
}

export function parseVideoUrl(raw: string): Omit<VideoItem, "id" | "addedAt"> | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");

  const youtubeId = getYouTubeId(url);
  if (youtubeId && /^[\w-]{11}$/.test(youtubeId)) {
    return {
      url: `https://www.youtube.com/watch?v=${youtubeId}`,
      platform: "youtube",
      title: "YouTube video",
    };
  }

  const tiktokId = getTikTokId(url);
  if (tiktokId && (host === "tiktok.com" || host.endsWith(".tiktok.com"))) {
    return { url: url.toString(), platform: "tiktok", title: "TikTok video" };
  }

  if (/\.(mp4|webm|ogg)(?:$)/i.test(url.pathname)) {
    return { url: url.toString(), platform: "direct", title: decodeURIComponent(url.pathname.split("/").pop() || "Video") };
  }

  return null;
}

export function getYouTubeIdFromUrl(value: string): string | null {
  try {
    return getYouTubeId(new URL(value));
  } catch {
    return null;
  }
}

export function getTikTokIdFromUrl(value: string): string | null {
  try {
    return getTikTokId(new URL(value));
  } catch {
    return null;
  }
}

export function platformLabel(platform: Platform): string {
  return platform === "youtube" ? "YouTube" : platform === "tiktok" ? "TikTok" : "Direct video";
}
