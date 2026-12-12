"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

export function ArticleEditLink({ slug }: { slug: string }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : { delay: .3, duration: .2 }}
    >
      <Link href={`/write/${slug}/`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--color-muted-text)]! hover:text-[var(--color-brand-ink)]!">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          <path d="m15 5 4 4" />
        </svg>
        编辑这篇文章
      </Link>
    </motion.div>
  );
}
