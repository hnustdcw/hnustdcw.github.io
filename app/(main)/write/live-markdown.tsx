"use client";

import dynamic from "next/dynamic";
import rehypeSanitize from "rehype-sanitize";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => <div className="h-[600px] rounded-xl bg-white/70 motion-safe:animate-pulse" role="status"><span className="sr-only">正在加载 Markdown 编辑器</span></div>,
});

export function LiveMarkdown({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  return (
    <div className="grid min-w-0 gap-2" data-color-mode="light">
      <span className="text-sm font-semibold">Markdown 正文</span>
      <MDEditor
        value={value}
        onChange={next => onChange(next ?? "")}
        preview="live"
        height={600}
        textareaProps={{ "aria-label": "Markdown 正文", placeholder: "## 章节标题", spellCheck: false }}
        previewOptions={{ rehypePlugins: [rehypeSanitize] }}
      />
    </div>
  );
}
