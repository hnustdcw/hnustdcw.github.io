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

export function ContentNavigation({ active }: { active: string }) {
  return (
    <nav className="content-navigation" aria-label="站点导航">
      <Link href="/" aria-label="返回桌面" title={site.name}>
        <Image src="/images/avatar.webp" width={38} height={38} alt="" className="rounded-full shadow-sm" />
      </Link>
      {[...items, { label: "Live2D", short: "Live2D", href: "/live2d/", icon: "live2d" }, { label: "时钟", short: "时钟", href: "/clock/", icon: "clock" }].map(item => (
        <Link key={item.href} href={item.href} title={item.label}
          aria-current={active === item.href ? "page" : undefined}>
          <span aria-hidden="true" className={`icon icon-${item.icon}`} />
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
      <a href="#desktop" className="nav-identity" aria-current="page" aria-label={site.name + "桌面"}>
        <Image src="/images/avatar.webp" alt="" width={40} height={40} className="rounded-full shadow-md" />
        <span>{site.name}</span>
      </a>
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
                <span className={`icon icon-${item.icon}`} aria-hidden="true" /><span className="nav-full">{item.label}</span><span className="nav-short">{item.short}</span>
              </Link>
            </div>
          ))}
        </div>
      </LayoutGroup>
    </nav>
  );
}
