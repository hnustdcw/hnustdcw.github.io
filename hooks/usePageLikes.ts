"use client";

import { useEffect, useState } from "react";

type Failure = "network" | "limited" | null;
type Status = { count: number | null; pending: number; failure: Failure };
const initial: Status = { count: null, pending: 0, failure: null };
const batchSize = 12;

function endpoint() {
  if (["localhost", "127.0.0.1"].includes(location.hostname)) return "http://127.0.0.1:8787";
  return process.env.NEXT_PUBLIC_LIKES_URL?.trim().replace(/\/+$/, "");
}

function restore(key: string): string[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    if (Array.isArray(value)) return value.filter(id => typeof id === "string" &&
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id));
  } catch { /* The in-memory queue still works when storage is unavailable. */ }
  return [];
}

export function usePageLikes(page: string) {
  const [status, setStatus] = useState(initial);
  const [controls, setControls] = useState<{ add: () => void; retry: () => void } | null>(null);

  useEffect(() => {
    const base = endpoint();
    if (!base) {
      setStatus({ ...initial, failure: "network" });
      return;
    }
    const url = base + "/api/like?page=" + encodeURIComponent(page);
    const key = "research-home.pending-likes.v2:" + page;
    const queue = restore(key);
    let active = true;
    let count: number | null = null;
    let failure: Failure = null;
    let reading: AbortController | undefined;
    let writing = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function display() {
      if (active) setStatus({ count, pending: queue.length, failure });
    }

    function persist() {
      try {
        if (queue.length) sessionStorage.setItem(key, JSON.stringify(queue));
        else sessionStorage.removeItem(key);
      } catch { /* Keep retrying in memory. */ }
    }

    async function request(ids: string[], signal: AbortSignal) {
      const response = await fetch(url, {
        method: ids.length ? "POST" : "GET",
        headers: ids.length ? { "X-Like-Ids": ids.join(",") } : {},
        signal, cache: "no-store", credentials: "omit", keepalive: ids.length > 0,
      });
      if (!response.ok) throw new Error(String(response.status));
      const { count } = await response.json();
      if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid count");
      return count as number;
    }

    // Keep the IDs until the server confirms them, even if an acknowledgement is lost.
    async function flush() {
      clearTimeout(timer);
      timer = undefined;
      if (writing || !queue.length) return;
      writing = true;
      reading?.abort();
      failure = null;
      display();
      try {
        while (queue.length) {
          const batch = queue.slice(0, batchSize);
          count = await request(batch, AbortSignal.timeout(10000));
          if (!active) return;
          queue.splice(0, batch.length);
          persist();
          display();
        }
      } catch (error) {
        failure = error instanceof Error && error.message === "429" ? "limited" : "network";
        display();
      } finally {
        writing = false;
      }
    }

    async function sync() {
      if (!active || writing || document.hidden) return;
      if (queue.length) return flush();
      if (reading) return;
      const controller = new AbortController();
      reading = controller;
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const latest = await request([], controller.signal);
        if (!controller.signal.aborted) {
          count = latest;
          failure = null;
        }
      } catch {
        if (!queue.length && !writing) failure = "network";
      } finally {
        reading = undefined;
        clearTimeout(timeout);
        display();
      }
    }

    function add() {
      queue.push(crypto.randomUUID());
      persist();
      display();
      if (!writing && !timer) timer = setTimeout(flush, 120);
    }

    setControls({ add, retry: sync });
    display();
    void sync();
    const poll = setInterval(sync, 30000);
    window.addEventListener("online", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      clearInterval(poll);
      clearTimeout(timer);
      reading?.abort();
      if (queue.length && !writing && !failure) void flush();
      window.removeEventListener("online", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [page]);

  return { ...status, controls };
}
