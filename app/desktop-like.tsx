"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { usePageLikes } from "../hooks/usePageLikes";

const particles = [[-32, -16], [-21, -34], [-4, -41], [15, -37], [30, -21], [29, 6]];

export function DesktopLike({ page = "home" }: { page?: string }) {
  const { count, failure, pending, controls } = usePageLikes(page);
  const [burst, setBurst] = useState(0);
  const reduced = useReducedMotion();
  const retry = failure === "limited" ? "操作频繁，稍后重试" : "同步失败，点击重试";
  const action = failure ? retry : "点赞";
  const busy = pending > 0 && !failure;
  const total = count === null ? "…" : count.toLocaleString("zh-CN");

  function click() {
    if (failure) return controls?.retry();
    setBurst(value => value + 1);
    controls?.add();
  }

  return (
    <motion.button type="button" className="glass like-panel" aria-label={action} disabled={!controls}
      title={failure ? retry : `累计 ${total} 赞，点击继续点赞`} aria-busy={busy}
      data-liked={burst > 0 && !failure || undefined} data-failed={failure || undefined}
      onClick={click} whileTap={reduced ? undefined : { scale: .96 }}>
      <span className="like-mark" aria-hidden="true">
        <motion.span key={burst} initial={false}
          animate={burst && !reduced ? { scale: [1, 1.38, 1.15, 1], rotate: [0, -13, 9, 0] } : { scale: 1, rotate: 0 }}
          transition={{ duration: .55 }}>
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 21C9 18 1 12.5 1 7.5A6 6 0 0 1 12 4.3 6 6 0 0 1 23 7.5C23 12.5 15 18 12 21Z"/></svg>
        </motion.span>
        {burst > 0 && !reduced && !failure && (
          <span className="like-burst" key={`burst-${burst}`}>
            {particles.map(([x, y]) => (
              <motion.i key={x} initial={{ opacity: 1, scale: .55, x: 0, y: 0 }}
                animate={{ opacity: 0, scale: 1, x, y }} transition={{ duration: .8 }}>♥</motion.i>
            ))}
          </span>
        )}
      </span>
      <span className="like-badge" role="status">{total}</span>
      {busy && <span className="like-feedback" aria-hidden="true">+{pending}</span>}
      {failure && <span className="like-feedback" role="alert">{failure === "limited" ? "稍后重试" : "重试"}</span>}
    </motion.button>
  );
}
