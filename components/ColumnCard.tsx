"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { forwardRef } from "react";
import type { ColumnItem } from "../lib/columns";
import { CardCover } from "./CardCover";

type Props = { item: ColumnItem; highlighted: boolean; saved: boolean; onSave: (slug: string) => void };

export const ColumnCard = forwardRef<HTMLElement, Props>(function ColumnCard({ item, highlighted, saved, onSave }, ref) {
  const reducedMotion = useReducedMotion();
  const external = /^https?:\/\//i.test(item.url);
  const source = external ? new URL(item.url).hostname : "研究手记";

  return (
    <motion.article
      id={`resource-${item.slug}`}
      ref={ref}
      aria-current={highlighted ? "location" : undefined}
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
      whileHover={reducedMotion ? undefined : { scale: 1.05, zIndex: 1 }}
      whileTap={reducedMotion ? undefined : { scale: .95 }}
      transition={{ duration: reducedMotion ? 0 : .2 }}
      className="glass group relative flex min-w-0 scroll-mt-44 flex-col gap-3 p-6 aria-[current=location]:outline-2 aria-[current=location]:outline-offset-4 aria-[current=location]:outline-brand"
    >
      <Link className="flex flex-col gap-3 rounded-xl after:absolute after:inset-0 after:rounded-[inherit]"
        href={item.url} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
        <div className="flex items-center gap-4">
          <CardCover src={item.cover} title={item.title} tags={item.tags} />
          <div className="min-w-0">
            <h2 className="text-lg leading-snug font-bold wrap-break-word">{item.title}</h2>
            <p className="mt-1 truncate text-xs text-[var(--color-muted-text)]">{source} {external ? "↗" : "→"}</p>
          </div>
        </div>
        <ul className="flex flex-wrap gap-1.5" aria-label="资源标签">
          {item.tags.map(tag => <li key={tag} className="rounded-full bg-[#476a6814] px-2 py-0.5 text-xs">{tag}</li>)}
        </ul>
        <p className="line-clamp-2 text-sm leading-relaxed text-[var(--color-muted-text)]">{item.description}</p>
      </Link>
      <button type="button" aria-pressed={saved} aria-label={`${saved ? "取消收藏" : "收藏"}${item.title}`}
        className="relative mt-auto flex min-h-11 items-center gap-1.5 self-start rounded-xl px-2 text-xs! hover:bg-white/50 aria-pressed:bg-white/60"
        onClick={() => onSave(item.slug)}>
        <span aria-hidden="true" className="text-xl text-amber-500">{saved ? "★" : "☆"}</span>
        {saved ? "已收藏" : "收藏"}
      </button>
    </motion.article>
  );
});
