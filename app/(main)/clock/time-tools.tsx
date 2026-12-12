"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

type Mode = "stopwatch" | "timer";
type Counter = { elapsed: number; started: number | null };
const empty: Counter = { elapsed: 0, started: null };
const clock = new Intl.DateTimeFormat("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
const fields = [{ label: "时", max: 23 }, { label: "分", max: 59 }, { label: "秒", max: 59 }];
const initialDuration = [0, 1, 0];

function read(counter: Counter, timestamp: number) {
  return counter.elapsed + (counter.started === null ? 0 : Math.max(timestamp - counter.started, 0));
}

function timeLabel(ms: number, tenths = false) {
  const seconds = tenths ? Math.floor(ms / 1000) : Math.ceil(ms / 1000);
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  const display = parts.map(value => String(value).padStart(2, "0")).join(":");
  return tenths ? `${display}.${Math.floor(ms / 100) % 10}` : display;
}

export function TimeTools() {
  const [mode, setMode] = useState<Mode>("stopwatch");
  const [stopwatch, setStopwatch] = useState<Counter>(empty);
  const [timer, setTimer] = useState<Counter>(empty);
  const [duration, setDuration] = useState(initialDuration);
  const [laps, setLaps] = useState<number[]>([]);
  const reducedMotion = useReducedMotion();
  const [finished, setFinished] = useState(false);
  const [frame, setFrame] = useState<{ instant: Date; tick: number } | null>(null);
  const tick = frame?.tick ?? 0;
  const active = stopwatch.started !== null || timer.started !== null;
  const total = ((duration[0] * 60 + duration[1]) * 60 + duration[2]) * 1000;
  const remaining = finished ? 0 : Math.max(0, total - read(timer, tick));

  useEffect(() => {
    function update() { setFrame({ instant: new Date(), tick: performance.now() }); }
    update();
    const interval = window.setInterval(update, active ? 95 : 1000);
    return () => window.clearInterval(interval);
  }, [active]);

  useEffect(() => {
    if (timer.started !== null && remaining === 0) {
      setFinished(true);
      setTimer(empty);
    }
  }, [remaining, timer.started]);

  function toggleStopwatch() {
    const next = performance.now();
    setStopwatch(value => value.started === null
      ? { ...value, started: next }
      : { elapsed: read(value, next), started: null });
  }

  function recordLap() {
    if (stopwatch.started === null) return;
    const elapsed = read(stopwatch, performance.now());
    setLaps(previous => [elapsed, ...previous]);
  }

  function resetStopwatch() {
    setStopwatch(empty);
    setLaps([]);
  }

  function toggleTimer() {
    if (!total) return;
    const next = performance.now();
    setTimer(value => {
      if (value.started !== null) return { elapsed: read(value, next), started: null };
      return { elapsed: finished || value.elapsed >= total ? 0 : value.elapsed, started: next };
    });
    setFinished(false);
  }

  const stopwatchRunning = stopwatch.started !== null;
  const timerRunning = timer.started !== null;
  return (
    <section className="glass content-card time-tools">
      <div className="widget-heading">
        <span>本地时间 <time className="wall-clock">{frame ? clock.format(frame.instant) : "—:—:—"}</time></span>
        <div className="filter-actions" aria-label="计时模式">
          <button type="button" className="quiet-button" aria-pressed={mode === "stopwatch"} onClick={() => setMode("stopwatch")}>秒表</button>
          <button type="button" className="quiet-button" aria-pressed={mode === "timer"} onClick={() => setMode("timer")}>倒计时</button>
        </div>
      </div>
      {mode === "stopwatch" ? (
        <>
          <output className="timer-display" aria-label="秒表时间">{timeLabel(read(stopwatch, tick), true)}</output>
          <div className="filter-actions">
            <button type="button" className="quiet-button" onClick={toggleStopwatch}>{stopwatchRunning ? "暂停秒表" : "启动秒表"}</button>
            <button type="button" className="quiet-button" disabled={!stopwatchRunning} onClick={recordLap}>计次</button>
            <button type="button" className="quiet-button" onClick={resetStopwatch}>重置秒表</button>
          </div>
          {laps.length > 0 && (
            <ol className="mt-5 grid gap-1.5" aria-label="计次记录">
              {laps.map((lap, index) => {
                const number = laps.length - index;
                return (
                  <motion.li
                    key={number}
                    initial={reducedMotion ? false : { opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: reducedMotion ? 0 : .2 }}
                    className="flex items-center justify-between rounded-xl border border-white/90 bg-white/60 px-4 py-2 text-sm"
                  >
                    <span className="text-[var(--color-muted-text)]">#{number}</span>
                    <span className="font-mono tabular-nums">{timeLabel(lap, true)}</span>
                  </motion.li>
                );
              })}
            </ol>
          )}
        </>
      ) : (
        <>
          <output className="timer-display" aria-label="倒计时时间">{timeLabel(remaining)}</output>
          <div className="duration-fields">
            {fields.map((field,index) => (
              <label key={field.label}>
                <input type="number" min={0} max={field.max} value={duration[index]} disabled={timerRunning}
                  aria-label={`倒计${field.label}`}
                  onChange={event => {
                    const entry = Math.trunc(Math.max(0, Math.min(field.max, Number(event.target.value) || 0)));
                    setDuration(current => current.map((value,i) => i === index ? entry : value));
                    setTimer(empty);
                    setFinished(false);
                  }} />{field.label}
              </label>
            ))}
          </div>
          <div className="filter-actions">
            <button type="button" className="quiet-button" onClick={toggleTimer} disabled={!total}>{timerRunning ? "暂停倒计时" : "启动倒计时"}</button>
            <button type="button" className="quiet-button" onClick={() => {setTimer(empty);setFinished(false);}}>重置倒计时</button>
          </div>
          {finished && <p role="status">计时结束</p>}
        </>
      )}
    </section>
  );
}
