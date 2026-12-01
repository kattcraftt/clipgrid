"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, ArrowUpRight, Check, Clapperboard, Filter, Grid2X2, Link2, Play, Plus, Sparkles, X } from "lucide-react";
import { VideoCard } from "@/components/video-card";
import { loadVideos, saveVideos } from "@/lib/storage";
import { parseVideoUrl, platformLabel } from "@/lib/video-parser";
import type { Platform, VideoItem } from "@/types/video";

type FilterValue = "all" | Platform;

export default function Home() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<FilterValue>("all");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setVideos(loadVideos());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveVideos(videos);
  }, [videos, ready]);

  const filteredVideos = useMemo(
    () => filter === "all" ? videos : videos.filter((video) => video.platform === filter),
    [videos, filter]
  );

  const counts = useMemo(() => ({
    all: videos.length,
    youtube: videos.filter((video) => video.platform === "youtube").length,
    tiktok: videos.filter((video) => video.platform === "tiktok").length,
    direct: videos.filter((video) => video.platform === "direct").length,
  }), [videos]);

  function addVideos(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lines = input.split(/[\n,]+/).map((line) => line.trim()).filter(Boolean);
    if (!lines.length) return;

    const parsed = lines.map(parseVideoUrl);
    const valid = parsed.filter((item): item is NonNullable<typeof item> => item !== null);
    const invalidCount = parsed.length - valid.length;
    const existing = new Set(videos.map((video) => video.url));
    const additions: VideoItem[] = valid
      .filter((item) => !existing.has(item.url))
      .map((item) => ({ ...item, id: crypto.randomUUID(), addedAt: Date.now() }));

    setVideos((current) => [...additions, ...current]);
    setInput("");
    if (additions.length) {
      setNotice(`${additions.length} video${additions.length === 1 ? "" : "s"} added${invalidCount ? ` · ${invalidCount} link${invalidCount === 1 ? "" : "s"} skipped` : ""}.`);
    } else if (invalidCount) {
      setNotice("No supported video links found. Try YouTube, TikTok, MP4, or WebM.");
    } else {
      setNotice("Those links are already in your grid.");
    }
    window.setTimeout(() => setNotice(""), 4200);
  }

  function removeVideo(id: string) {
    setVideos((current) => current.filter((video) => video.id !== id));
  }

  function clearAll() {
    setVideos([]);
    setNotice("Your grid has been cleared.");
    window.setTimeout(() => setNotice(""), 3000);
  }

  const filters: { value: FilterValue; label: string; count: number }[] = [
    { value: "all", label: "All videos", count: counts.all },
    { value: "youtube", label: "YouTube", count: counts.youtube },
    { value: "tiktok", label: "TikTok", count: counts.tiktok },
    { value: "direct", label: "Direct", count: counts.direct },
  ];

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="ClipGrid home">
          <span className="brand-mark"><Clapperboard size={18} strokeWidth={2.2} /></span>
          <span>clip<span className="brand-accent">grid</span></span>
          <span className="beta-tag">BETA</span>
        </a>
        <div className="topbar-right"><span className="local-indicator" /> Your collection stays on this device</div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={13} /> A calmer way to watch</div>
          <h1>All your videos.<br /><span>One view.</span></h1>
          <p className="hero-description">Drop in links from around the web. Keep the good stuff together, and let curiosity do the scrolling.</p>
        </div>
        <div className="hero-aside" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="hero-tile tile-back"><span>PLAY</span><div className="tile-lines" /></div>
          <div className="hero-tile tile-front"><Clapperboard size={28} /><span>YOUR NEXT<br />FAVORITE</span><div className="tile-play"><ArrowUpRight size={17} /></div></div>
          <span className="hero-spark spark-a">✳</span><span className="hero-spark spark-b">✳</span>
        </div>
      </section>

      <section className="add-panel" aria-labelledby="add-heading">
        <div className="panel-heading">
          <div><span className="step-label">01 / COLLECT</span><h2 id="add-heading">Add to your grid</h2></div>
          <span className="supported-label"><span className="supported-dot" /> YouTube · TikTok · MP4 · WebM</span>
        </div>
        <form onSubmit={addVideos} className="url-form">
          <div className="input-wrap"><Link2 size={17} /><textarea value={input} onChange={(event) => setInput(event.target.value)} placeholder="Paste video links here — one per line" rows={2} aria-label="Video links" /></div>
          <button type="submit" className="add-button" disabled={!input.trim()}><Plus size={17} /> Add videos</button>
        </form>
        <div className="form-foot"><span>Multiple links welcome. We’ll skip duplicates and unsupported URLs.</span><span className="keyboard-hint">PASTE <kbd>CTRL</kbd> + <kbd>V</kbd></span></div>
        {notice && <div className="notice" role="status"><Check size={14} /> {notice}<button onClick={() => setNotice("")} aria-label="Dismiss message"><X size={13} /></button></div>}
      </section>

      <section className="collection" aria-labelledby="collection-heading">
        <div className="collection-top">
          <div><span className="step-label">02 / BROWSE</span><h2 id="collection-heading">Your collection <span className="total-count">{videos.length.toString().padStart(2, "0")}</span></h2></div>
          <div className="collection-actions"><span className="view-label"><Grid2X2 size={14} /> GRID VIEW</span>{videos.length > 0 && <button className="text-button" onClick={clearAll}>Clear all</button>}</div>
        </div>
        <div className="filter-row" aria-label="Filter videos by platform">
          <div className="filter-label"><Filter size={14} /> FILTER</div>
          <div className="filter-pills">
            {filters.map((item) => <button key={item.value} className={`filter-pill ${filter === item.value ? "active" : ""}`} onClick={() => setFilter(item.value)} aria-pressed={filter === item.value}>
              {item.label}<span className="filter-count">{item.count}</span>
            </button>)}
          </div>
        </div>

        {!ready ? null : filteredVideos.length > 0 ? (
          <div className="video-grid">{filteredVideos.map((video) => <VideoCard key={video.id} video={video} onRemove={removeVideo} />)}</div>
        ) : videos.length > 0 ? (
          <div className="empty-filter"><Filter size={22} /><h3>No {platformLabel(filter as Platform)} videos yet</h3><p>Try another platform filter to see more of your collection.</p><button className="text-button" onClick={() => setFilter("all")}>Show all videos <ArrowUpRight size={13} /></button></div>
        ) : (
          <div className="empty-state">
            <div className="empty-art"><div className="empty-frame frame-one"><Play size={17} fill="currentColor" /></div><div className="empty-frame frame-two"><Play size={17} fill="currentColor" /></div><div className="empty-frame frame-three"><Play size={17} fill="currentColor" /></div><div className="empty-plus">+</div></div>
            <span className="empty-kicker">A LITTLE SPACE TO FILL</span>
            <h3>Your next rabbit hole starts here.</h3>
            <p>Add a few video links above and they’ll show up here, ready when you are.</p>
            <button className="empty-cta" onClick={() => document.querySelector<HTMLTextAreaElement>("textarea")?.focus()}><ArrowDownToLine size={15} /> Add your first video</button>
          </div>
        )}
      </section>

      <footer className="footer"><span>CLIPGRID <span className="footer-dot">●</span> MADE FOR THE WATCH-LATER PILE</span><span>NO ACCOUNT. NO DATABASE. JUST YOUR LINKS.</span></footer>
    </main>
  );
}
