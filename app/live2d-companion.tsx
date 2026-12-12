"use client";

import { useEffect, useState } from "react";
import { Live2DCanvas, type Live2DStatus } from "./live2d-model";

const visibleKey = "research-home.live2d.visible";

export function useCompanion() {
  const [enabled, setEnabled] = useState(false);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const media = matchMedia("(min-width: 1300px) and (pointer: fine)");
    const sync = () => setWide(media.matches);
    sync();
    media.addEventListener("change", sync);
    try { setEnabled(localStorage.getItem(visibleKey) === "1"); } catch { /* optional */ }
    return () => media.removeEventListener("change", sync);
  }, []);
  function toggle() {
    setEnabled(!enabled);
    try { localStorage.setItem(visibleKey, enabled ? "0" : "1"); } catch { /* optional */ }
  }
  return { enabled, wide, toggle };
}

export function Live2DCompanion({ onHide }: { onHide: () => void }) {
  const [status, setStatus] = useState<Live2DStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  return (
    <div className="live2d-companion" data-status={status}>
      <Live2DCanvas key={attempt} className="live2d-companion-stage" onStatus={setStatus} />
      {status === "error" || status === "slow" ? (
        <button type="button" className="quiet-button absolute bottom-3 right-0 pointer-events-auto" onClick={() => setAttempt(a => a + 1)}>重试加载</button>
      ) : status !== "ready" && <span className="live2d-companion-note">看板娘加载中…</span>}
      <button type="button" className="live2d-companion-toggle" onClick={onHide} aria-label="隐藏看板娘">隐藏</button>
    </div>
  );
}
