"use client";

import { useEffect, useState } from "react";

type Snapshot = { count: number; liked: boolean };
type Controls = { toggle: () => void; retry: () => void };
const identityKey = "research-home.likes-client.v1";
let temporaryId: string | undefined;

function identity() {
  try {
    const stored = localStorage.getItem(identityKey);
    if (stored && /^[a-f0-9-]{36}$/.test(stored)) return stored;
    const id = crypto.randomUUID();
    localStorage.setItem(identityKey, id);
    return id;
  } catch {
    return temporaryId ??= crypto.randomUUID();
  }
}

function endpoint() {
  if (["localhost", "127.0.0.1"].includes(location.hostname)) return "http://127.0.0.1:8787";
  return process.env.NEXT_PUBLIC_LIKES_URL?.trim().replace(/\/+$/, "");
}

export function usePageLikes(page: string) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const [controls, setControls] = useState<Controls | null>(null);

  useEffect(() => {
    const base = endpoint();
    const key = page === "home" ? "research-home.desktop-liked" : "research-home.liked:" + page;
    if (!base) {
      let local = false;
      try { local = localStorage.getItem(key) === "true"; } catch { /* session only */ }
      setLiked(local);
      setControls({ toggle() {
        local = !local;
        setLiked(local);
        try { localStorage.setItem(key, String(local)); } catch { /* session only */ }
      }, retry() {} });
      return;
    }

    const client = identity();
    const url = base + "/api/like?page=" + encodeURIComponent(page);
    let current: Snapshot | undefined;
    let desired: boolean | undefined;
    let retryValue: boolean | undefined;
    let writing = false;
    let active = true;
    let read: AbortController | undefined;
    function display() {
      setLiked(desired ?? current?.liked ?? false);
      setCount(current?.count ?? null);
    }
    async function request(method: string, signal: AbortSignal) {
      const response = await fetch(url, {
        method, headers: { "X-Like-Client": client }, signal, cache: "no-store", credentials: "omit",
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      if (!Number.isSafeInteger(data.count) || data.count < 0 || typeof data.liked !== "boolean") {
        throw new Error("Invalid like response");
      }
      return data as Snapshot;
    }
    async function refresh() {
      if (!active || writing || read || document.hidden) return;
      const operation = new AbortController();
      read = operation;
      const timer = setTimeout(() => operation.abort(), 8000);
      try {
        const result = await request("GET", operation.signal);
        if (!active || writing || read !== operation) return;
        current = result;
        if (retryValue === result.liked) retryValue = undefined;
        setFailed(retryValue !== undefined);
        display();
      } catch {
        if (active && read === operation) setFailed(true);
      } finally {
        clearTimeout(timer);
        if (read === operation) read = undefined;
      }
    }
    // Serialize writes. A rapid toggle may change the desired state mid-request.
    async function submit(next: boolean) {
      desired = next;
      retryValue = undefined;
      setFailed(false);
      display();
      if (writing) return;
      writing = true;
      setPending(true);
      read?.abort();
      read = undefined;
      try {
        do {
          const target: boolean = desired;
          const result = await request(target ? "PUT" : "DELETE", AbortSignal.timeout(10000));
          if (!active) return;
          current = result;
          if (result.liked !== target) throw new Error("Like not applied");
        } while (desired !== current.liked);
      } catch {
        if (!active) return;
        retryValue = desired;
        setFailed(true);
      } finally {
        writing = false;
        desired = undefined;
        if (active) {
          setPending(false);
          display();
        }
      }
    }
    setControls({
      toggle: () => void submit(!(desired ?? current?.liked ?? false)),
      retry: () => void (retryValue === undefined ? refresh() : submit(retryValue)),
    });
    void refresh();
    const poll = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(poll);
      read?.abort();
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [page]);

  return { liked, count, failed, pending, controls };
}
