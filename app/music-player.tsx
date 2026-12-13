"use client";

import { motion, MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import { useId } from "react";
import { useMusicPlayback } from "./music-playback";

function durationLabel(seconds: number) {
  const whole = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function MusicNote() {
  const gradient = useId();
  return (
    <svg aria-hidden="true" className="music-mark" viewBox="0 0 32 32">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="var(--color-brand)" />
          <stop offset="1" stopColor="var(--color-brand-secondary)" />
        </linearGradient>
      </defs>
      <g fill={`url(#${gradient})`}>
        <ellipse cx="10" cy="24" rx="7" ry="5.3" transform="rotate(-12 10 24)" />
        <path d="M15 24 17 3.6Q17.2 2 18.6 2c1.7 0 2.4 3.7 6.2 6.2 3.5 2.3 4.4 4.2 3.3 7.4-1.2-4.8-6.9-4.3-9.3-8L16.9 24Z" />
      </g>
    </svg>
  );
}

export function MusicPlayer({ label = "桌面音乐" }: { label?: string }) {
  const { track, clock, status, embedOpen, embedId, toggle } = useMusicPlayback();
  const isEmbed = track.kind === "embed";
  const active = status === "playing" || status === "loading";
  const audioAction = status === "unavailable" ? "重试播放音乐" : active ? "暂停音乐" : "播放音乐";
  const audioIndicator = status === "loading" ? "loading" : active ? "pause" : "play";
  const action = isEmbed ? (embedOpen ? "收起官方播放器" : "打开官方播放器") : audioAction;
  const indicator = isEmbed ? (embedOpen ? "collapse" : "play") : audioIndicator;
  const time = `${durationLabel(clock.position)} / ${clock.duration ? durationLabel(clock.duration) : "—:—"}`;
  const percent = clock.duration ? Math.min(100, clock.position / clock.duration * 100) : 0;

  return (
    <section className="glass music-panel" aria-label={label}>
      <MusicNote />
      <div className="music-info" title={isEmbed ? track.title : `${track.title} · ${time}`}>
        <div className="track-heading">
          <strong className="track-title">{track.title}</strong>
          {!isEmbed && !!clock.duration && <span className="track-time" aria-hidden="true">{time}</span>}
        </div>
        {isEmbed ? (
          <span className="track-source">官方播放器</span>
        ) : status === "unavailable" ? (
          <span className="audio-error" role="status">播放失败，请重试</span>
        ) : (
          <div className="track-progress" role="progressbar" aria-label="音乐播放进度"
            aria-valuenow={Math.round(percent)} aria-valuetext={time}>
            <span style={{ width: `${percent}%` }} />
          </div>
        )}
      </div>
      <motion.button
        type="button" className="player-button" aria-label={action}
        aria-expanded={isEmbed ? embedOpen : undefined} aria-controls={isEmbed ? embedId : undefined}
        title={status === "loading" ? "正在加载，点击暂停" : action}
        aria-description={!isEmbed && clock.duration ? `${track.title} · ${time}` : track.title}
        whileTap={{ scale: .97 }} onClick={toggle}
      >
        {indicator === "play" ? (
          <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16">
            <path fill="currentColor" d="M2 3.25C2 .94 4.1-.05 6.1 1.13l7.3 4.46c2.1 1.31 2.1 3.5 0 4.82L6.1 14.87C4.1 16.05 2 15.06 2 12.75Z" />
          </svg>
        ) : <span className={`player-${indicator}`} aria-hidden="true" />}
      </motion.button>
    </section>
  );
}

export function SharedMusicControls() {
  const pathname = usePathname();
  const { track, started, embedOpen, embedId, toggle } = useMusicPlayback();
  const showMini = started && pathname !== "/";

  return (
    <>
      {showMini && (
        <div className="floating-music">
          <MotionConfig reducedMotion="user"><MusicPlayer label="迷你音乐播放器" /></MotionConfig>
        </div>
      )}
      {track.kind === "embed" && (
        <aside className="music-embed-panel" id={embedId} hidden={!embedOpen} aria-label="官方播放器">
          {embedOpen && (
            <>
              <div className="music-embed-header">
                <strong>{track.title}</strong>
                <button type="button" className="text-button" onClick={() => {
                  toggle();
                  document.querySelector<HTMLButtonElement>(`button[aria-controls="${embedId}"]`)?.focus();
                }}>关闭</button>
              </div>
              <iframe src={track.src} title={`${track.title} 官方播放器`} allow="encrypted-media" />
            </>
          )}
        </aside>
      )}
    </>
  );
}
