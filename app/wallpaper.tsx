"use client";

import { useEffect, useRef, useState } from "react";

const clouds = [
  { x: .14, y: 1.26, radius: .42, color: "--cloud-mint", phase: 0 },
  { x: .55, y: .93, radius: .37, color: "--cloud-yellow", phase: 1.2 },
  { x: .84, y: .92, radius: .4, color: "--cloud-sage", phase: 2.6 },
  { x: .24, y: 1.4, radius: .28, color: "--cloud-cyan", phase: 4.1 },
  { x: .63, y: 1.32, radius: .43, color: "--cloud-jade", phase: 5 },
  { x: .96, y: 1.12, radius: .27, color: "--cloud-aqua", phase: 6 },
];

export type WallpaperMode = "canvas" | "gradient";
export const wallpaperKey = "research-home.wallpaper-mode";

export function Wallpaper({ mode }: { mode?: WallpaperMode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [preferenceMode, setPreferenceMode] = useState<WallpaperMode>("gradient");
  const activeMode = mode ?? preferenceMode;

  useEffect(() => {
    if (mode !== undefined) return;
    try {
      setPreferenceMode(localStorage.getItem(wallpaperKey) === "gradient" ? "gradient" : "canvas");
    } catch {
      setPreferenceMode("canvas");
    }
  }, [mode]);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const palette = getComputedStyle(document.documentElement);
    const colors = clouds.map(cloud => ({ ...cloud, rgb: palette.getPropertyValue(cloud.color).trim() }));
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastDraw = 0;
    let started = performance.now();

    function draw(seconds: number) {
      if (!context || !width || !height) return;
      context.clearRect(0, 0, width, height);
      const baseRadius = Math.max(width, height);

      for (const cloud of colors) {
        const x = (cloud.x + Math.sin(seconds * .18 + cloud.phase) * .06) * width;
        const y = (cloud.y + Math.cos(seconds * .14 + cloud.phase) * .05) * height;
        const radius = cloud.radius * baseRadius;
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `rgb(${cloud.rgb} / .72)`);
        gradient.addColorStop(.55, `rgb(${cloud.rgb} / .26)`);
        gradient.addColorStop(1, `rgb(${cloud.rgb} / 0)`);
        context.fillStyle = gradient;
        context.fillRect(0, 0, width, height);
      }
    }

    function resize() {
      if (!canvas || !context) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(preference.matches ? 0 : (performance.now() - started) / 1000);
    }

    function tick(timestamp: number) {
      if (timestamp - lastDraw >= 167) {
        draw((timestamp - started) / 1000);
        lastDraw = timestamp;
      }
      frame = requestAnimationFrame(tick);
    }

    function syncMotion() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!document.hidden && !preference.matches) {
        started = performance.now();
        lastDraw = 0;
        frame = requestAnimationFrame(tick);
      } else if (preference.matches) {
        draw(0);
      }
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", syncMotion);
    preference.addEventListener("change", syncMotion);
    resize();
    syncMotion();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncMotion);
      preference.removeEventListener("change", syncMotion);
    };
  }, [activeMode]);

  return (
    <div className="wallpaper" aria-hidden="true">
      <div className="wallpaper-clouds" />
      {activeMode === "canvas" && <canvas className="wallpaper-canvas" ref={ref} />}
      <div className="wallpaper-grain" />
    </div>
  );
}
