"use client";

import { useCallback } from "react";

const maxSizeMB = .5;

export function useImageUpload() {
  return useCallback(async (file: File) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("请选择 JPEG、PNG 或 WebP 图片。");
    const { default: imageCompression } = await import("browser-image-compression");
    const compressed = await imageCompression(file, {
      maxSizeMB,
      maxWidthOrHeight: 1920,
      fileType: "image/webp",
      initialQuality: .85,
      useWebWorker: false,
    });
    if (compressed.size > maxSizeMB * 1024 * 1024) throw new Error("无法将图片压缩至 0.5 MB，请换一张图片。");
    return imageCompression.getDataUrlFromFile(compressed);
  }, []);
}
