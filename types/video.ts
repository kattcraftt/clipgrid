export type Platform = "youtube" | "tiktok" | "direct";

export type VideoItem = {
  id: string;
  url: string;
  platform: Platform;
  title: string;
  addedAt: number;
};
