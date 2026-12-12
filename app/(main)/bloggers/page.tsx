"use client";

import { useState } from "react";
import { FilterBar } from "../../../components/FilterBar";
import { ContentPage } from "../../content-page";
import { resources } from "../../content";

const blogs = [
  { title: "PyTorch", href: "https://pytorch.org/blog/", description: "PyTorch 团队分享的训练、推理和性能优化实践。" },
  { title: "Hugging Face", href: "https://huggingface.co/blog", description: "开源模型、数据集和机器学习工具的技术文章。" },
  { title: "Next.js", href: "https://nextjs.org/blog", description: "了解本站使用的前端框架及其版本更新。" },
];
const tabs = ["博客", "链接"].map(key => ({ key, label: key }));

export default function BloggersPage() {
  const [tab, setTab] = useState("博客");
  return (
    <ContentPage active="/bloggers/" title="博客与链接" stickyNavigation>
      <FilterBar items={tabs} active={tab} onChange={setTab} />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {(tab === "博客" ? blogs : resources).map(item => (
          <a key={item.href} className="glass p-6 hover:bg-white/65 motion-safe:transition-transform motion-safe:hover:scale-105"
            href={item.href} target="_blank" rel="noopener noreferrer">
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className="font-averia grid size-14 shrink-0 place-items-center rounded-2xl bg-white/80 text-2xl">{item.title[0]}</span>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold">{item.title}</h2>
                <p className="mt-1 truncate text-xs text-[var(--color-muted-text)]">{new URL(item.href).hostname} ↗</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed">{item.description}</p>
          </a>
        ))}
      </div>
    </ContentPage>
  );
}
