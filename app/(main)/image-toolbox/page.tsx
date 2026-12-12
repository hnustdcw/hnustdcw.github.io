"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ContentPage } from "../../content-page";

type Output = { name: string; blob: Blob; url: string };
type Result = { name: string; size: number; output?: Output };

function formatSize(size: number) {
  if (size < 1024) return size + " B";
  if (size < 1024 ** 2) return (size / 1024).toFixed(1) + " KB";
  return (size / 1024 ** 2).toFixed(2) + " MB";
}

function outputName(input: string, used: Set<string>) {
  const stem = input.normalize().replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]/g, "_").trim() || "image";
  let name = stem + ".webp";
  for (let n = 2; used.has(name.toLowerCase()); n++) name = `${stem} (${n}).webp`;
  used.add(name.toLowerCase());
  return name;
}

async function convert(file: File, quality: number, maxWidth: number): Promise<Blob> {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  try {
    const scale = maxWidth ? Math.min(1, maxWidth / image.width) : 1;
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => blob?.type === "image/webp" ? resolve(blob) : reject(), "image/webp", quality / 100);
    });
  } finally {
    image.close();
    canvas.width = canvas.height = 0;
  }
}

export default function ImageToolbox() {
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(80);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [results, setResults] = useState<Result[]>([]);
  const [task, setTask] = useState<"convert" | "zip" | null>(null);
  const [zipError, setZipError] = useState(false);
  const busy = task !== null;
  const batch = useRef(0);
  const urls = useRef<string[]>([]);
  const outputs = results.flatMap(item => item.output ? [item.output] : []);
  const original = results.reduce((sum, item) => sum + (item.output ? item.size : 0), 0);
  const converted = outputs.reduce((sum, item) => sum + item.blob.size, 0);
  const difference = original ? ((converted - original) / original) * 100 : 0;

  function release() {
    batch.current++;
    urls.current.forEach(url => URL.revokeObjectURL(url));
    urls.current = [];
  }
  useEffect(() => release, []);
  function clear() {
    release();
    setResults([]);
    setZipError(false);
    setFiles([]);
  }
  function select(list: FileList | null) {
    if (busy || !list?.length) return;
    clear();
    setFiles(Array.from(list));
  }
  async function run() {
    release();
    const id = batch.current;
    const names = new Set<string>();
    setResults([]);
    setZipError(false);
    setTask("convert");
    for (const file of files) {
      const blob = /^image\/(png|jpeg|webp)$/.test(file.type)
        ? await convert(file, quality, maxWidth).catch(() => null) : null;
      if (batch.current !== id) return;
      const output = blob ? { name: outputName(file.name, names), blob, url: URL.createObjectURL(blob) } : undefined;
      if (output) urls.current.push(output.url);
      setResults(previous => [...previous, { name: file.name, size: file.size, output }]);
    }
    setTask(null);
  }

  async function downloadAll() {
    if (busy || !outputs.length) return;
    const id = batch.current;
    setZipError(false);
    setTask("zip");
    try {
      const { zipSync } = await import("fflate");
      const entries: Record<string, Uint8Array> = Object.create(null);
      for (const item of outputs) {
        entries[item.name] = new Uint8Array(await item.blob.arrayBuffer());
        if (batch.current !== id) return;
      }
      // WebP is already compressed. Store each image without deflating it again.
      const bytes = zipSync(entries, { level: 0 });
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "research-home-webp.zip";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      if (batch.current === id) setZipError(true);
    } finally {
      if (batch.current === id) setTask(null);
    }
  }
  return (
    <ContentPage active="/image-toolbox/" title="图片转 WebP" description="在浏览器中压缩 PNG、JPEG 和 WebP，图片留在本机。">
      <fieldset disabled={busy} className="mx-auto grid max-w-3xl min-w-0 gap-5">
        <label className="glass relative grid min-h-40 cursor-pointer place-items-center p-6 hover:bg-white/70 focus-within:ring-2"
          onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); select(e.dataTransfer.files); }}>
          <span className="mb-3 grid size-16 place-items-center rounded-full bg-brand/15 text-[var(--color-brand-ink)]">
            <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="4" />
              <circle cx="9" cy="10" r="2" />
              <path d="m4 17 4-3 3 2 5-6 5 6" />
            </svg>
          </span>
          <span>{files.length ? `已选 ${files.length} 张，点击重新选择` : "点击选择或拖入图片"}</span>
          <span className="mt-1 text-sm text-[var(--color-muted-text)]">支持 PNG、JPG 和 WebP，可多选</span>
          <input className="absolute inset-0 size-full cursor-pointer opacity-0" type="file" multiple accept="image/png,image/jpeg,image/webp"
            onChange={e => { select(e.target.files); e.target.value = ""; }} />
        </label>
        <div className="glass grid gap-4 p-6 sm:grid-cols-2 sm:items-center">
          <label className="grid gap-3">画质 {quality}%
            <input type="range" min="10" max="100" value={quality} onChange={e => setQuality(+e.target.value)} className="accent-brand" />
          </label>
          <label>最大宽度
            <select className="ml-3 rounded-xl bg-white/70 p-2" value={maxWidth} onChange={e => setMaxWidth(+e.target.value)}>
              {[0, 800, 1280, 1920, 2560].map(n => <option key={n} value={n}>{n ? n + " px" : "原尺寸"}</option>)}
            </select>
          </label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="button" className="brand-btn flex-auto disabled:opacity-50" disabled={!files.length} onClick={run}>
              {task === "convert" ? "转换中…" : "全部转换"}
            </button>
            <button type="button" className="quiet-button flex-auto disabled:opacity-50" disabled={!outputs.length} onClick={downloadAll}>
              {task === "zip" ? "打包中…" : "下载全部（ZIP）"}
            </button>
            <button type="button" className="quiet-button disabled:opacity-50" disabled={!files.length} onClick={clear}>清空</button>
          </div>
          <div role="status" className="grid gap-1 text-sm leading-relaxed empty:hidden sm:col-span-2">
            {results.length > 0 && (
              <p>已处理 {results.length}/{files.length} 张 · 成功 {outputs.length} 张 · 失败 {results.length - outputs.length} 张</p>
            )}
            {outputs.length > 0 && (
              <p>成功图片合计 {formatSize(original)} → {formatSize(converted)} · {difference === 0 ? "体积不变" :
                `${difference < 0 ? "节省" : "增大"} ${Math.abs(difference).toFixed(1)}%`}</p>
            )}
            {zipError && <p>打包失败，请重试或逐张下载。</p>}
          </div>
          <ul className="empty:hidden sm:col-span-2">
            {results.map((item, index) => (
              <li className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm" key={index}>
                <span className="break-all">{item.name} · {formatSize(item.size)}</span>
                {item.output ? (
                  <a className="quiet-button" href={item.output.url} download={item.output.name}
                    title={item.output.name} aria-label={`下载 ${item.output.name}`}>下载 {formatSize(item.output.blob.size)}</a>
                ) : "无法转换，请检查图片格式。"}
              </li>
            ))}
          </ul>
        </div>
        <Link className="note-source justify-self-center" href="/write/">返回写作</Link>
      </fieldset>
    </ContentPage>
  );
}
