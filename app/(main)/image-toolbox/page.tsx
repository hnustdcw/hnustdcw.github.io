"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ContentPage } from "../../content-page";

type Result = { name: string; size: number; url?: string; bytes?: number };
const kb = (size: number) => (size / 1024).toFixed(1) + " KB";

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
  const [busy, setBusy] = useState(false);
  const batch = useRef(0);
  const urls = useRef<string[]>([]);
  function clear() {
    batch.current++;
    urls.current.forEach(url => URL.revokeObjectURL(url));
    urls.current = [];
  }
  useEffect(() => clear, []);
  function select(list: FileList | null) {
    if (busy || !list?.length) return;
    clear();
    setFiles(Array.from(list));
    setResults([]);
  }
  async function run() {
    clear();
    const id = batch.current;
    setResults([]);
    setBusy(true);
    for (const file of files) {
      const blob = /^image\/(png|jpeg|webp)$/.test(file.type)
        ? await convert(file, quality, maxWidth).catch(() => null) : null;
      if (batch.current !== id) return;
      const url = blob ? URL.createObjectURL(blob) : undefined;
      if (url) urls.current.push(url);
      setResults(previous => [...previous, { name: file.name, size: file.size, url, bytes: blob?.size }]);
    }
    setBusy(false);
  }
  return (
    <ContentPage active="/image-toolbox/" title="图片转 WebP" description="在浏览器中压缩 PNG、JPEG 和 WebP，图片留在本机。">
      <fieldset disabled={busy} className="mx-auto grid max-w-3xl min-w-0 gap-5">
        <label className="glass relative grid min-h-40 cursor-pointer place-items-center p-6 hover:bg-white/70 focus-within:ring-2"
          onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); select(e.dataTransfer.files); }}>
          {files.length ? `已选 ${files.length} 张，点击重新选择` : "点击选择或拖入图片"}
          <input className="absolute inset-0 size-full cursor-pointer opacity-0" type="file" multiple accept="image/png,image/jpeg,image/webp"
            onChange={e => { select(e.target.files); e.target.value = ""; }} />
        </label>
        <div className="glass grid gap-4 p-6">
          <label className="grid gap-3">画质 {quality}%
            <input type="range" min="10" max="100" value={quality} onChange={e => setQuality(+e.target.value)} className="accent-brand" />
          </label>
          <label>最大宽度
            <select className="ml-3 rounded-xl bg-white/70 p-2" value={maxWidth} onChange={e => setMaxWidth(+e.target.value)}>
              {[0, 800, 1280, 1920, 2560].map(n => <option key={n} value={n}>{n ? n + " px" : "原尺寸"}</option>)}
            </select>
          </label>
          <button className="brand-btn disabled:opacity-50" disabled={!files.length} onClick={run}>{busy ? "转换中…" : "全部转换"}</button>
          <ul aria-live="polite">
            {results.map((item, index) => (
              <li className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm" key={index}>
                <span className="break-all">{item.name} · {kb(item.size)}</span>
                {item.url ? <a className="quiet-button" href={item.url} download={item.name.replace(/\.[^.]+$/, "") + ".webp"}>下载 {kb(item.bytes!)}</a> : "无法转换，请检查图片格式。"}
              </li>
            ))}
          </ul>
        </div>
        <Link className="note-source justify-self-center" href="/write/">返回写作</Link>
      </fieldset>
    </ContentPage>
  );
}
