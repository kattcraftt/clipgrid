import type { VideoItem } from "@/types/video";

const STORAGE_KEY = "clipgrid.videos.v1";

export function loadVideos(): VideoItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is VideoItem =>
      !!item && typeof item.id === "string" && typeof item.url === "string" &&
      ["youtube", "tiktok", "direct"].includes(item.platform) &&
      typeof item.title === "string" && typeof item.addedAt === "number"
    );
  } catch {
    return [];
  }
}

export function saveVideos(videos: VideoItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(videos));
  } catch {
    // Storage can be unavailable in private browsing; the current session still works.
  }
}
