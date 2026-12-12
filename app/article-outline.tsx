"use client";

import { useEffect, useId, useState } from "react";

type Entry = { id: string; title: string; depth: number };

export function ArticleOutline({ entries }: { entries: Entry[] }) {
  const listId = useId();
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(entries[0]?.id);
  const firstDepth = Math.min(...entries.map(entry => entry.depth));

  useEffect(() => {
    let frame = 0;
    const headings = entries.flatMap(entry => {
      const heading = document.getElementById(entry.id);
      return heading ? [heading] : [];
    });
    function positionOutline() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const guide = Math.min(window.innerHeight * .24, 156);
        const heading = headings.findLast(element => element.getBoundingClientRect().top <= guide);
        setActive(heading?.id ?? entries[0]?.id);
      });
    }
    function followHash() {
      const id = window.location.hash.slice(1);
      if (entries.some(entry => entry.id === id)) setActive(id);
      else positionOutline();
    }
    followHash();
    window.addEventListener("scroll", positionOutline, { passive: true });
    window.addEventListener("resize", positionOutline);
    window.addEventListener("hashchange", followHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", positionOutline);
      window.removeEventListener("resize", positionOutline);
      window.removeEventListener("hashchange", followHash);
    };
  }, [entries]);

  return (
    <nav className="glass article-toc" aria-label="本文目录" data-expanded={expanded}>
      <strong className="toc-heading">本文目录</strong>
      <button type="button" className="toc-toggle" aria-expanded={expanded} aria-controls={listId}
        onClick={() => setExpanded(value => !value)}>
        本文目录 <span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      <ul className="toc-links" id={listId}>
        {entries.map(({ id, title, depth }) => (
          <li key={id} style={{ paddingInlineStart: `${Math.min(3, depth - firstDepth) * .6}rem` }}>
            <a href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => {
              setActive(id);
              setExpanded(false);
            }}>{title || "未命名章节"}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
