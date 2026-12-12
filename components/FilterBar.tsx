"use client";

import { motion, useReducedMotion } from "motion/react";

type FilterBarProps<Key extends string> = {
  items: readonly { key: Key; label: string }[];
  active: Key;
  onChange: (key: Key) => void;
};

export function FilterBar<Key extends string>({ items, active, onChange }: FilterBarProps<Key>) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="sticky top-[84px] z-10 mx-auto mb-3 w-fit max-w-full rounded-3xl backdrop-blur-md">
      <div className="no-scrollbar flex gap-2 overflow-x-auto p-1.5 sm:flex-wrap sm:justify-center" role="group" aria-label="分类筛选">
        {items.map(({ key, label }) => (
          <motion.button
            key={key}
            type="button"
            aria-pressed={key === active}
            whileTap={reducedMotion ? undefined : { scale: .95 }}
            onClick={() => onChange(key)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm! sm:min-h-8 whitespace-nowrap motion-safe:transition-colors ${
              key === active ? "bg-brand text-[#193b36]!" : "bg-[#e4e8eccc] text-primary! hover:bg-[var(--color-brand-soft)]"
            }`}
          >
            {label}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
