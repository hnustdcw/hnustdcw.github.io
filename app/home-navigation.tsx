"use client";

import Link from "next/link";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import Image from "next/image";
import { site } from "./content";

const items = [
  { label: "近期文章", short: "文章", href: "/blog/", icon: "book" },
  { label: "我的项目", short: "项目", href: "/projects/", icon: "project" },
  { label: "关于网站", short: "关于", href: "/about/", icon: "profile" },
  { label: "推荐分享", short: "分享", href: "/share/", icon: "share" },
  { label: "优秀博客", short: "博客", href: "/bloggers/", icon: "web" },
];

function NavIcon({ name }: { name: string }) {
  if (name === "share") return (
    <svg className="icon icon-share" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 2.4 3.1 6.1 6.8 1-4.95 4.8 1.2 6.8L12 18l-6.15 3.1 1.2-6.8L2.1 9.5l6.8-1Z" />
    </svg>
  );
  return <span aria-hidden="true" className={`icon icon-${name}`} />;
}

export function ContentNavigation({ active }: { active: string }) {
  return (
    <nav className="content-navigation" aria-label="站点导航">
      <Link href="/" aria-label="返回桌面" title={site.name}>
        <Image src="/images/avatar.webp" width={38} height={38} alt="" className="rounded-full shadow-sm" />
      </Link>
      {[...items, { label: "Live2D", short: "Live2D", href: "/live2d/", icon: "live2d" }, { label: "时钟", short: "时钟", href: "/clock/", icon: "clock" }].map(item => (
        <Link key={item.href} href={item.href} title={item.label}
          aria-current={active === item.href ? "page" : undefined}>
          <NavIcon name={item.icon} />
          <span>{item.short}</span>
        </Link>
      ))}
    </nav>
  );
}

export function HomeNavigation() {
  const [highlight, setHighlight] = useState(items[0].href);
  const reduced = useReducedMotion();

  return (
    <nav className="glass desktop-nav" aria-label="首页导航">
      <Link href="/prof/" className="nav-identity" aria-label={site.title + " 的个人资料"}>
        <Image src="/images/avatar.webp" alt="" width={40} height={40} className="rounded-full shadow-md" />
        <span>{site.name}</span>
      </Link>
      <span className="nav-caption">GENERAL</span>
      <LayoutGroup id="desktop-navigation">
        <div className="nav-items">
          {items.map(item => (
            <div className="nav-entry" key={item.href}
              onPointerEnter={event => { if (event.pointerType !== "touch") setHighlight(item.href); }}
              onFocus={event => { if (event.target.matches(":focus-visible")) setHighlight(item.href); }}>
              {highlight === item.href && (
                <motion.span className="nav-highlight" aria-hidden="true" initial={false}
                  layoutId={reduced ? undefined : "focus-panel"}
                  transition={{ duration: .22, ease: "easeOut" }} />
              )}
              <Link href={item.href} title={item.label}>
                <NavIcon name={item.icon} /><span className="nav-full">{item.label}</span><span className="nav-short">{item.short}</span>
              </Link>
            </div>
          ))}
        </div>
      </LayoutGroup>
    </nav>
  );
}
