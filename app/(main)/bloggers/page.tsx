"use client";

import { useState } from "react";
import { FilterBar } from "../../../components/FilterBar";
import { ContentPage } from "../../content-page";
import { resources } from "../../content";

const blogs = [
  { title: "Jay Alammar", href: "https://jalammar.github.io/", description: "从图解 Transformer 开始，跟着示意图理解词向量和注意力。" },
  { title: "Lilian Weng · Lil'Log", href: "https://lilianweng.github.io/", description: "按主题梳理论文，追溯生成模型、强化学习和智能体的研究脉络。" },
  { title: "Andrej Karpathy", href: "https://karpathy.github.io/", description: "用代码拆解神经网络，讨论序列建模、训练和调试方法。" },
  { title: "Google Research", href: "https://research.google/blog/", description: "关注机器学习、计算机视觉和系统研究的新进展。" },
  { title: "PyTorch", href: "https://pytorch.org/blog/", description: "PyTorch 团队分享的训练、推理和性能优化实践。" },
  { title: "Hugging Face", href: "https://huggingface.co/blog", description: "开源模型、数据集和机器学习工具的技术文章。" },
  { title: "Next.js", href: "https://nextjs.org/blog", description: "了解本站使用的前端框架及其版本更新。" },
];
const colors = ["bg-[#d4f2ec]", "bg-[#fdf0c4]", "bg-[#d2e9fa]", "bg-[#e1e2f8]", "bg-[#fbe2da]"];
const tabs = ["博客", "链接"].map(key => ({ key, label: key }));

export default function BloggersPage() {
  const [tab, setTab] = useState("博客");
  const [query, setQuery] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const items = tab === "博客" ? blogs : resources;
  const filtered = items.filter(item => {
    const text = [item.title, item.description, item.href, "category" in item ? item.category : ""].join(" ").toLowerCase();
    return terms.every(term => text.includes(term));
  });

  return (
    <ContentPage active="/bloggers/" title="博客与链接" stickyNavigation>
      <div className="relative mx-auto mb-2 max-w-md">
        <input type="search" aria-label="搜索博客和链接" placeholder={tab === "博客" ? "搜索博主…" : "搜索链接…"}
          className="block min-h-11 w-full rounded-xl border border-[#718f903b] bg-white/40 px-4 focus:bg-white"
          value={query} onChange={event => setQuery(event.target.value)} />
      </div>
      <FilterBar items={tabs} active={tab} onChange={setTab} />
      <p className="mb-5 text-center text-sm text-[var(--color-muted-text)]" role="status">
        {filtered.length ? `共 ${filtered.length} 条` : "没有匹配的结果，请换个关键词或分类。"}
      </p>
      {filtered.length === 0 && (
        <button className="quiet-button mx-auto block! min-h-11" type="button" onClick={() => setQuery("")}>清空搜索</button>
      )}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {filtered.map(item => (
          <a key={item.href} className="glass p-6 hover:bg-white/65 motion-safe:transition-transform motion-safe:hover:scale-105"
            href={item.href} target="_blank" rel="noopener noreferrer">
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className={`font-averia grid size-16 shrink-0 place-items-center rounded-full border border-white/75 text-2xl ${colors[item.title.charCodeAt(0) % colors.length]}`}>
                {item.title.split(" ").slice(0, 2).map(word => word[0]).join("")}
              </span>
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
