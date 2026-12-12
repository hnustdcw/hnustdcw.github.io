"use client";

import { useEffect, useRef, useState } from "react";

export const MODEL_URL =
  "https://cdn.jsdelivr.net/gh/Open-LLM-VTuber/Open-LLM-VTuber@main/live2d-models/mao_pro/runtime/mao_pro.model3.json";
const CORE_URL = "https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js";

export type Live2DStatus = "idle" | "loading" | "slow" | "ready" | "error";

let corePromise: Promise<void> | null = null;

function loadCubismCore() {
  const ready = () => Boolean(Reflect.get(window, "Live2DCubismCore")?.Moc);
  if (ready()) return Promise.resolve();
  if (corePromise) return corePromise;
  corePromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = CORE_URL;
    script.async = true;
    script.dataset.live2dCore = "true";
    const timer = window.setTimeout(fail, 20000);
    function fail() {
      window.clearTimeout(timer);
      script.onload = script.onerror = null;
      script.remove();
      reject(new Error("Cubism Core unavailable"));
    }
    script.onload = () => {
      if (!ready()) return fail();
      window.clearTimeout(timer);
      resolve();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  }).catch(error => {
    corePromise = null;
    throw error;
  });
  return corePromise;
}

export function Live2DCanvas({
  className,
  onStatus,
}: {
  className?: string;
  onStatus?: (status: Live2DStatus) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Live2DStatus>("idle");

  useEffect(() => {
    onStatus?.(status);
  }, [onStatus, status]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let canvas: HTMLCanvasElement | null = null;
    let app: { destroy: (removeView?: boolean) => void } | null = null;
    let model: {
      destroy: () => void;
      focus: (x: number, y: number) => void;
      motion: (group: string) => Promise<boolean>;
      scale: { set: (value: number) => void };
      x: number;
      y: number;
      width: number;
      height: number;
    } | null = null;
    let handleMove: ((event: PointerEvent) => void) | null = null;
    let handleTap: (() => void) | null = null;
    let handleResize: (() => void) | null = null;
    type Renderer = { on: (event: string, fn: () => void) => void; off: (event: string, fn: () => void) => void };
    let renderer: Renderer | null = null;

    setStatus("loading");
    // Let a slow transfer finish unless the visitor explicitly requests a retry.
    const slowTimer = window.setTimeout(() => setStatus("slow"), 15000);

    (async () => {
      try {
        await loadCubismCore();
        if (disposed) return;

        const PIXI = await import("pixi.js");
        const { Live2DModel } = await import("pixi-live2d-display/cubism4");
        if (disposed) return;

        Live2DModel.registerTicker(PIXI.Ticker);

        canvas = document.createElement("canvas");
        canvas.style.display = "block";
        canvas.style.width = "100%";
        canvas.style.height = "100%";
        host.appendChild(canvas);

        const application = new PIXI.Application({
          view: canvas,
          backgroundAlpha: 0,
          antialias: true,
          autoDensity: true,
          resolution: Math.min(window.devicePixelRatio || 1, 2),
          resizeTo: host,
        });
        app = application as unknown as { destroy: (removeView?: boolean) => void };
        renderer = application.renderer as unknown as Renderer;

        const instance = await Live2DModel.from(MODEL_URL, { autoInteract: false });
        if (disposed) {
          instance.destroy();
          return;
        }
        model = instance as unknown as typeof model;

        (application.stage as unknown as { addChild: (child: unknown) => void }).addChild(instance);

        const baseWidth = instance.width;
        const baseHeight = instance.height;

        handleResize = () => {
          const screen = application.renderer.screen;
          const scale = Math.min(screen.width / baseWidth, screen.height / baseHeight);
          instance.scale.set(scale);
          instance.x = (screen.width - baseWidth * scale) / 2;
          instance.y = screen.height - baseHeight * scale;
        };
        handleResize();
        renderer?.on("resize", handleResize);

        handleMove = event => {
          if (!canvas || !model) return;
          const rect = canvas.getBoundingClientRect();
          model.focus(event.clientX - rect.left, event.clientY - rect.top - rect.height * 0.32);
        };
        window.addEventListener("pointermove", handleMove, { passive: true });

        handleTap = () => {
          void model?.motion("");
        };
        canvas.addEventListener("pointerdown", handleTap);

        setStatus("ready");
      } catch {
        if (!disposed) {
          app?.destroy(true);
          app = null;
          canvas?.remove();
          setStatus("error");
        }
      } finally {
        window.clearTimeout(slowTimer);
      }
    })();

    return () => {
      disposed = true;
      window.clearTimeout(slowTimer);
      if (handleMove) window.removeEventListener("pointermove", handleMove);
      if (canvas && handleTap) canvas.removeEventListener("pointerdown", handleTap);
      if (renderer && handleResize) renderer.off("resize", handleResize);
      model?.destroy();
      app?.destroy(true);
      canvas?.remove();

    };
  }, []);

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
