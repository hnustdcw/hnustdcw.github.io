"use client";

import { motion, MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import { useMusicPlayback } from "./music-playback";

function durationLabel(seconds: number) {
  const whole = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function MusicPlayer({ label = "桌面音乐" }: { label?: string }) {
  const { track, clock, status, embedOpen, embedId, toggle } = useMusicPlayback();
  const isEmbed = track.kind === "embed";
  const active = status === "playing" || status === "loading";
  const audioAction = status === "unavailable" ? "重试播放音乐" : active ? "暂停音乐" : "播放音乐";
  const audioIndicator = status === "loading" ? "loading" : active ? "pause" : "play";
  const action = isEmbed ? (embedOpen ? "收起官方播放器" : "打开官方播放器") : audioAction;
  const indicator = isEmbed ? (embedOpen ? "collapse" : "play") : audioIndicator;

  return (
    <section className="glass music-panel" aria-label={label}>
      <span className="music-mark" aria-hidden="true"><i /></span>
      <div className="music-info">
        <strong className="track-title" title={track.title}>{track.title}</strong>
        {isEmbed ? (
          <span className="track-time">官方播放器</span>
        ) : (
          <>
            <div className="track-progress">
              <progress aria-label="音乐播放进度" max={clock.duration || 1} value={clock.position} />
              <span className="track-time">{durationLabel(clock.position)} / {clock.duration ? durationLabel(clock.duration) : "—:—"}</span>
            </div>
            {status === "unavailable" && <span className="audio-error" role="status">播放失败，点击重试。</span>}
          </>
        )}
      </div>
      <motion.button
        type="button" className="player-button" aria-label={action}
        aria-expanded={isEmbed ? embedOpen : undefined} aria-controls={isEmbed ? embedId : undefined}
        title={status === "loading" ? "正在加载，点击暂停" : action}
        whileTap={{ scale: .97 }} onClick={toggle}
      ><span className={`player-${indicator}`} aria-hidden="true" /></motion.button>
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
