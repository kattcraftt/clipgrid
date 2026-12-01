"use client";

import { useRef, useState } from "react";
import { ExternalLink, Play, Trash2, Youtube } from "lucide-react";
import type { VideoItem } from "@/types/video";
import {
  getTikTokIdFromUrl,
  getYouTubeIdFromUrl,
  platformLabel,
} from "@/lib/video-parser";

type Props = {
  video: VideoItem;
  onRemove: (id: string) => void;
};

export function VideoCard({ video, onRemove }: Props) {
  const nativeVideo = useRef<HTMLVideoElement>(null);
  const youtubeFrame = useRef<HTMLIFrameElement>(null);

  const [playbackRate, setPlaybackRate] = useState(1);

  const youtubeId = getYouTubeIdFromUrl(video.url);
  const tiktokId = getTikTokIdFromUrl(video.url);

  function startPreview() {
    if (nativeVideo.current) {
      nativeVideo.current.playbackRate = playbackRate;
      nativeVideo.current.muted = true;
      void nativeVideo.current.play().catch(() => undefined);
    }

    if (youtubeFrame.current?.contentWindow) {
      const target = youtubeFrame.current.contentWindow;

      target.postMessage(
        JSON.stringify({
          event: "command",
          func: "setPlaybackRate",
          args: [1],
        }),
        "*"
      );

      target.postMessage(
        JSON.stringify({
          event: "command",
          func: "playVideo",
          args: [],
        }),
        "*"
      );
    }
  }

  function stopPreview() {
    if (nativeVideo.current) {
      nativeVideo.current.pause();
    }

    youtubeFrame.current?.contentWindow?.postMessage(
      JSON.stringify({
        event: "command",
        func: "pauseVideo",
        args: [],
      }),
      "*"
    );
  }

  function changePlaybackRate(rate: number) {
    setPlaybackRate(rate);

    if (nativeVideo.current) {
      nativeVideo.current.playbackRate = rate;
    }
  }

  return (
    <article
      className="video-card group"
      onMouseEnter={startPreview}
      onMouseLeave={stopPreview}
    >
      <div className="video-stage">
        {video.platform === "youtube" && youtubeId ? (
          <>
            <iframe
              ref={youtubeFrame}
              src={`https://www.youtube.com/embed/${youtubeId}?enablejsapi=1&playsinline=1&mute=1&controls=1&rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() =>
                youtubeFrame.current?.contentWindow?.postMessage(
                  JSON.stringify({
                    event: "command",
                    func: "setPlaybackRate",
                    args: [1],
                  }),
                  "*"
                )
              }
              allowFullScreen
            />

            <span className="play-hint">
              <Play size={12} fill="currentColor" /> Hover to preview
            </span>
          </>
        ) : video.platform === "tiktok" && tiktokId ? (
          <iframe
            src={`https://www.tiktok.com/player/v1/${tiktokId}?music_info=0&description=0`}
            title={video.title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <>
            <video
              ref={nativeVideo}
              src={video.url}
              controls
              playsInline
              preload="metadata"
            />

            <div
              className="absolute right-3 top-3 z-10"
              onMouseEnter={(event) => event.stopPropagation()}
              onMouseLeave={(event) => event.stopPropagation()}
            >
              <select
                value={playbackRate}
                onChange={(event) =>
                  changePlaybackRate(Number(event.target.value))
                }
                className="rounded-lg border border-white/20 bg-black/80 px-2 py-1.5 text-xs text-white outline-none"
                aria-label="Video playback speed"
                title="Change playback speed"
              >
                <option value={0.5}>0.5×</option>
                <option value={1}>1×</option>
                <option value={1.5}>1.5×</option>
                <option value={2}>2×</option>
              </select>
            </div>

            <span className="play-hint">
              <Play size={12} fill="currentColor" /> Hover for preview
            </span>
          </>
        )}
      </div>

      <div className="card-meta">
        <div className="min-w-0">
          <div className="card-platform">
            {video.platform === "youtube" ? (
              <Youtube size={13} />
            ) : (
              <span className={`platform-dot ${video.platform}`} />
            )}

            <span>{platformLabel(video.platform)}</span>
          </div>

          <p className="card-title" title={video.title}>
            {video.title}
          </p>

          <a
            className="source-link"
            href={video.url}
            target="_blank"
            rel="noreferrer"
          >
            Open original <ExternalLink size={11} />
          </a>
        </div>

        <button
          className="icon-button remove-button"
          onClick={() => onRemove(video.id)}
          aria-label={`Remove ${video.title}`}
          title="Remove video"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  );
}
