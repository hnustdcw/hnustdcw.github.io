"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { site, type MusicTrack } from "./content";

type Status = "idle" | "loading" | "playing" | "unavailable";

type Playback = {
  track: MusicTrack;
  started: boolean;
  status: Status;
  clock: { position: number; duration: number };
  embedOpen: boolean;
  embedId: string;
  toggle: () => void;
};

const MusicContext = createContext<Playback | null>(null);

function readClock(audio: HTMLAudioElement) {
  return {
    position: audio.currentTime,
    duration: Number.isFinite(audio.duration) ? audio.duration : 0,
  };
}

export function useMusicPlayback() {
  const playback = useContext(MusicContext);
  if (!playback) throw new Error("MusicPlaybackProvider is required");
  return playback;
}

export function MusicPlaybackProvider({ children }: { children: ReactNode }) {
  const { track } = site;
  const ref = useRef<HTMLAudioElement>(null);
  const attempt = useRef(0);
  const pendingPlay = useRef(false);
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [clock, setClock] = useState({ position: 0, duration: 0 });
  const [embedOpen, setEmbedOpen] = useState(false);
  const embedId = useId();

  useEffect(() => {
    const audio = ref.current;
    if (!audio) return;

    setClock(readClock(audio));
    if (audio.error) setStatus("unavailable");
    return () => {
      attempt.current += 1;
      pendingPlay.current = false;
      audio.pause();
    };
  }, []);

  function sync(audio: HTMLAudioElement) {
    setClock(readClock(audio));
  }

  async function toggle() {
    setStarted(true);
    if (track.kind === "embed") {
      setEmbedOpen(open => !open);
      return;
    }

    const audio = ref.current;
    if (!audio) return;
    const token = ++attempt.current;

    if (pendingPlay.current || (!audio.paused && !audio.ended && !audio.error)) {
      pendingPlay.current = false;
      audio.pause();
      sync(audio);
      setStatus("idle");
      return;
    }

    if (audio.error) audio.load();
    if (audio.ended) audio.currentTime = 0;
    sync(audio);
    pendingPlay.current = true;
    setStatus("loading");
    try {
      await audio.play();
    } catch {
      if (token !== attempt.current) return;
      pendingPlay.current = false;
      setStatus("unavailable");
    }
  }

  return (
    <MusicContext.Provider value={{ track, started, status, clock, embedOpen, embedId, toggle }}>
      {children}
      {track.kind === "audio" && (
        <audio
          ref={ref} preload={track.preload} src={track.src}
          onWaiting={({ currentTarget: audio }) => {
            if (!audio.paused && !audio.ended && !audio.error) setStatus("loading");
          }}
          onPlaying={({ currentTarget: audio }) => {
            if (audio.paused || audio.ended) return;
            pendingPlay.current = false;
            sync(audio);
            setStatus("playing");
          }}
          onPause={({ currentTarget: audio }) => {
            if (!audio.paused || pendingPlay.current) return;
            sync(audio);
            setStatus(current => current === "unavailable" ? current : "idle");
          }}
          onEnded={({ currentTarget: audio }) => {
            if (!audio.ended) return;
            pendingPlay.current = false;
            sync(audio);
            setStatus("idle");
          }}
          onError={({ currentTarget: audio }) => {
            if (!audio.error) return;
            attempt.current += 1;
            pendingPlay.current = false;
            sync(audio);
            setStatus("unavailable");
          }}
          onLoadedMetadata={event => sync(event.currentTarget)}
          onDurationChange={event => sync(event.currentTarget)}
          onTimeUpdate={event => sync(event.currentTarget)}
        />
      )}
    </MusicContext.Provider>
  );
}
