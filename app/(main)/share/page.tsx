"use client";

import { AnimatePresence } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { ColumnCard } from "../../../components/ColumnCard";
import { FilterBar } from "../../../components/FilterBar";
import { columns, columnTags, type ColumnTag } from "../../../lib/columns";
import { ContentPage } from "../../content-page";
import { toast } from "sonner";

const savedKey = "research-home.saved-resources.v1";
type Filter = ColumnTag | "我的收藏";
const tags: Filter[] = ["全部", "我的收藏", ...columnTags.slice(1)];
const filters = tags.map(tag => ({ key: tag, label: tag }));

export default function SharePage() {
  const [activeTag, setActiveTag] = useState<Filter>("全部");
  const [highlight, setHighlight] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(savedKey) ?? "[]");
      if (Array.isArray(data)) setSaved(columns.filter(item => data.includes(item.slug)).map(item => item.slug));
    } catch { /* 收藏仍可在当前页面使用 */ }
    function locate() {
      const id = location.hash.slice(1);
      setHighlight(id);
      if (id.startsWith("resource-")) {
        document.getElementById(id)?.scrollIntoView({ block: "center", behavior: "instant" });
      }
    }
    const frame = requestAnimationFrame(locate);
    window.addEventListener("hashchange", locate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", locate);
    };
  }, []);

  function save(slug: string) {
    const removing = saved.includes(slug);
    const next = removing ? saved.filter(key => key !== slug) : [...saved, slug];
    setSaved(next);
    try {
      localStorage.setItem(savedKey, JSON.stringify(next));
      toast.success(removing ? "已取消收藏" : "已收藏到此浏览器");
    } catch { toast.info("浏览器存储不可用，收藏仅在本页有效"); }
  }

  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return columns.filter(item => (activeTag === "我的收藏" ? saved.includes(item.slug) : activeTag === "全部" || item.tags.includes(activeTag)) &&
      [item.title, item.description, item.url, ...item.tags].some(text => text.toLowerCase().includes(term)));
  }, [query, activeTag, saved]);

  return (
    <ContentPage active="/share/" title="推荐分享" description="按方向查找研究笔记和可操作的小实验。" stickyNavigation>
      <input id="resources" type="search" aria-label="搜索资源" placeholder="搜索资源…" value={query}
        className="mx-auto mb-2 block scroll-mt-24 min-h-10 w-full max-w-md rounded-xl border border-[#718f903b] bg-white/40 px-4 focus:bg-white"
        onChange={event => setQuery(event.target.value)} />
      <FilterBar items={filters} active={activeTag} onChange={setActiveTag} />
      <p role="status" className="mb-4 text-center text-xs text-[var(--color-muted-text)]">共 {visible.length} 条 · 本机收藏 {saved.length} 条</p>
      <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map(item => <ColumnCard key={item.slug} item={item} highlighted={highlight === `resource-${item.slug}`} saved={saved.includes(item.slug)} onSave={save} />)}
        </AnimatePresence>
      </div>
      {visible.length === 0 && <p className="rounded-2xl border border-white/90 bg-white/65 px-5 py-7 text-[var(--color-muted-text)]" role="status">没有匹配的资源。试试其他关键词或分类。</p>}
    </ContentPage>
  );
}
