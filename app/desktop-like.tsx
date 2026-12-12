"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { formatNumber } from "../lib/format-number";
import { usePageLikes } from "../hooks/usePageLikes";

export function DesktopLike({ page }: { page?: string }) {
  const { liked, count, failed, pending, controls } = usePageLikes(page ?? "home");
  const [burst, setBurst] = useState(0);
  const reduced = useReducedMotion();

  function toggle() {
    if (failed) return controls?.retry();
    if (!liked) setBurst(value => value + 1);
    controls?.toggle();
  }

  const action = failed ? "同步失败，点击重试" : liked ? "取消点赞" : "点赞";
  return (
    <motion.button type="button" className="glass like-panel" aria-label={action} disabled={!controls}
      title={count === null ? action : `${action} · ${count.toLocaleString("zh-CN")} 赞`} aria-busy={pending} aria-pressed={liked} onClick={toggle} whileTap={reduced ? undefined : { scale: .96 }}>
      <span className="like-mark" aria-hidden="true">
        <motion.span key={burst} initial={false}
          animate={liked && burst && !reduced ? { scale: [.85, 1.23, 1] } : { scale: 1 }}
          transition={{ duration: .32 }}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 21C9 18 1 12.5 1 7.5A6 6 0 0 1 12 4.3 6 6 0 0 1 23 7.5C23 12.5 15 18 12 21Z"/></svg>
          </motion.span>
        {liked && burst > 0 && !reduced && (
          <span className="like-burst" key={`burst-${burst}`}>
            {[-12, 0, 12].map((x, index) => (
              <motion.i key={x} initial={{ opacity: .8, scale: .65, x: 0, y: 0 }}
                animate={{ opacity: 0, scale: .95, x, y: -20 - (index % 2) * 6 }} transition={{ duration: .42 }}>♥</motion.i>
            ))}
          </span>
        )}
      </span>
      <span className="like-badge empty:hidden" role="status">
        {failed ? "重试" : count !== null ? formatNumber(count) : pending ? "…" : liked ? "已赞" : null}
      </span>
    </motion.button>
  );
}
