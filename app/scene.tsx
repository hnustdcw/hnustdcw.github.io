"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DesktopWidget, useDesktopLayout } from "./desktop-layout";
import { research, site } from "./content";
import { columns } from "../lib/columns";
import { CardCover } from "../components/CardCover";
import type { ArticleTeaser } from "./article-format";
import { Wallpaper, wallpaperKey, type WallpaperMode } from "./wallpaper";
import { MusicPlayer } from "./music-player";
import { DesktopLike } from "./desktop-like";
import { HomeNavigation } from "./home-navigation";
import { Live2DCompanion, useCompanion } from "./live2d-companion";

const weekdays = ["一", "二", "三", "四", "五", "六", "日"];
const clockFormat = new Intl.DateTimeFormat("zh-CN", {
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const weekdayFormat = new Intl.DateTimeFormat("zh-CN", { weekday: "short" });
// Segments run clockwise from the top, with the middle segment last.
const digitSegments = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111] as const;

function useLocalTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => {
      const minute = Math.floor(Date.now() / 60_000) * 60_000;
      setNow((value) => value?.getTime() === minute ? value : new Date(minute));
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function greeting(now: Date | null) {
  if (!now) return "欢迎来访";
  const hour = now.getHours();
  if (hour < 6) return "夜深了";
  if (hour < 12) return "早上好";
  if (hour < 18) return "下午好";
  return "晚上好";
}

function Clock({ now }: { now: Date | null }) {
  const time = now ? clockFormat.format(now) : null;
  const display = time ?? "——:——";

  return (
    <Link className="glass clock-panel" href="/clock/" aria-label={time ? `时钟工具，本地时间 ${time}` : "时钟工具"}>
      <span className="clock-face">
        <time className="clock-time" dateTime={time ?? undefined}>
          <span className="sr-only">{time ?? "—:—"}</span>
          <span aria-hidden="true" className="clock-display">
            {[...display].map((character, index) => {
              if (character === ":") return <i key={index} className="clock-colon" />;
              const mask = digitSegments[Number(character)] ?? 64;
              return (
                <span key={index} className="clock-digit">
                  {Array.from({ length: 7 }, (_, segment) => (
                    <i key={segment} data-on={Boolean(mask & (1 << segment)) || undefined} />
                  ))}
                </span>
              );
            })}
          </span>
        </time>
      </span>
    </Link>
  );
}

function Calendar({ now }: { now: Date | null }) {
  const displayed = now ? new Date(now.getFullYear(), now.getMonth(), 1) : null;
  const firstColumn = displayed ? (displayed.getDay() + 6) % 7 : 0;
  const monthLength = displayed ? new Date(displayed.getFullYear(), displayed.getMonth() + 1, 0).getDate() : 0;
  const weeks = Math.ceil((firstColumn + monthLength) / 7) || 5;
  const today = now ? `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()} ${weekdayFormat.format(now)}` : "本月";
  const cells = Array.from({ length: weeks * 7 }, (_, index) => {
    const day = index - firstColumn + 1;
    return day >= 1 && day <= monthLength ? day : null;
  });

  return (
    <section className="glass calendar-panel" aria-label="日历">
      <div className="calendar-header">
        <h2>{today}</h2>
      </div>
      <div className="calendar-grid" data-weeks={weeks}>
        {weekdays.map((weekday) => <span className="weekday" data-today={now && weekdays[(now.getDay() + 6) % 7] === weekday || undefined} key={weekday}>{weekday}</span>)}
        {cells.map((day, index) => (
          <span
            className="calendar-day"
            key={index}
            aria-current={day && now?.getDate() === day ? "date" : undefined}
            aria-hidden={!day || undefined}
          >{day}</span>
        ))}
      </div>
    </section>
  );
}

function Recommendation() {
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(Math.floor(Math.random() * columns.length)), []);
  const current = columns[index];
  return (
    <Link className="glass recommendation-panel group block" id="recommend" scroll={false} href={`/share/#resource-${current.slug}`}>
      <div className="flex items-center justify-between text-sm text-[var(--color-muted-text)]">
        <h2>随机推荐</h2>
        <span className="text-xs text-[var(--color-brand-ink)]">推荐分享 →</span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <CardCover src={current.cover} title={current.title} tags={current.tags} compact />
        <div className="min-w-0">
          <span className="text-xs text-[var(--color-muted-text)]">{current.tags[0]}</span>
          <h3 className="line-clamp-2 text-sm font-medium leading-tight">{current.title}</h3>
        </div>
      </div>
      <p className="mt-2 line-clamp-2 text-xs leading-snug text-[var(--color-muted-text)]">{current.description}</p>
    </Link>
  );
}

export function ResearchDesktop({ latestArticle }: { latestArticle: ArticleTeaser }) {
  const layout = useDesktopLayout();
  const companion = useCompanion();
  const now = useLocalTime();
  const [wallpaper, setWallpaper] = useState<WallpaperMode>("canvas");
  const settings = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(wallpaperKey) === "gradient") setWallpaper("gradient");
    } catch {
      // The current view can still use either background without storage.
    }
  }, []);

  function toggleWallpaper() {
    const next = wallpaper === "canvas" ? "gradient" : "canvas";
    setWallpaper(next);
    try {
      localStorage.setItem(wallpaperKey, next);
    } catch {
      // Keep the selection in the current view.
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <Wallpaper mode={wallpaper} />
      <main className="desktop" id="desktop">
        <a className="skip-link" href="#about">跳到个人介绍</a>
        <header className="desktop-header">
          <div className="desktop-controls">
            {layout.editing ? (
              <>
                <button type="button" className="quiet-button" onClick={layout.resetLayout}>恢复默认</button>
                <button type="button" className="quiet-button" onClick={layout.cancelEdit}>取消</button>
                <button type="button" className="layout-button" aria-pressed="true" onClick={layout.saveLayout}>保存布局</button>
              </>
            ) : (
              <>
                <Link className="brand-btn" href="/write/">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m5 14 11-11 5 5-11 11-6 1zM14 5l5 5M13 21h8"/></svg>
                  写文章
                </Link>
                <details className="desktop-settings" ref={settings}>
                  <summary title="桌面设置" className="layout-button" aria-label="桌面设置">
                    <span className="icon icon-settings" aria-hidden="true"><i /><i /></span>
                  </summary>
                  <div className="settings-panel">
                    <Link className="quiet-button mobile-write" href="/write/">写文章</Link>
                    <div className="settings-group">
                      <p>外观</p>
                      <button
                        type="button" className="quiet-button"
                        aria-pressed={wallpaper === "canvas"} aria-label="Canvas 背景"
                        onClick={toggleWallpaper}
                      >{wallpaper === "canvas" ? "动态背景" : "静态渐变"}</button>
                      {companion.wide && <button className="quiet-button" type="button" aria-pressed={companion.enabled} onClick={companion.toggle}>
                        {companion.enabled ? "隐藏看板娘" : "显示看板娘"}
                      </button>}
                    </div>
                    <div className="settings-group desktop-layout-settings">
                      <p>布局</p>
                      <motion.button
                        type="button" className="quiet-button" disabled={!layout.canEdit}
                        whileTap={{ scale: .97 }}
                        onClick={() => {
                          if (settings.current) settings.current.open = false;
                          layout.beginEdit();
                        }}
                      >编辑布局</motion.button>
                    </div>
                  </div>
                </details>
              </>
            )}
          </div>
        </header>

        <div className="widget-board" ref={layout.boardRef} data-editing={layout.editing}>
          <DesktopWidget id="nav" label="导航" className="slot-nav" layout={layout}>
            <HomeNavigation />
          </DesktopWidget>

          <DesktopWidget id="art" label="桌面插画" className="slot-art" layout={layout}>
            <Link href="/live2d/" aria-label="打开 Live2D" className="glass art-panel">
              <Image
                src={site.artwork} alt={site.artworkAlt}
                width={1536} height={1024} sizes="(max-width: 900px) 100vw, 45vw" preload
              />
            </Link>
          </DesktopWidget>

          <DesktopWidget id="about" label="个人介绍" className="slot-about" layout={layout}>
            <section className="glass about-panel" id="about" aria-labelledby="welcome-title">
              <Link href="/about/" className="avatar-link" aria-label="关于研究手记">
                <Image src="/images/avatar.webp" className="avatar-img" width={120} height={120} alt="" />
              </Link>
              <div>
                <span className="greeting">{greeting(now)}，我是 <b className="brand-handle">{site.title}</b></span>
                <h1 id="welcome-title" className="text-linear">{site.name}</h1>
                <p>
                  <Link href="/prof/#research" className="research-intro">
                    我在研究如何更早发现<strong>异常网络流量</strong>。
                  </Link>
                </p>
              </div>
            </section>
          </DesktopWidget>

          <DesktopWidget id="writing" label="最新文章" className="slot-writing" layout={layout}>
            <section className="glass writing-panel" aria-labelledby="writing-title">
              <h2 id="writing-title">最新文章</h2>
              <Link href={`/blog/${latestArticle.slug}/`} className="note-card">
                {latestArticle.cover ? <img className="note-thumb" src={latestArticle.cover} alt="" /> : <span className="note-thumb" aria-hidden="true" />}
                <span className="note-card-body">
                  <span className="note-card-title line-clamp-2">{latestArticle.title}</span>
                  <span className="note-card-summary line-clamp-2">{latestArticle.summary}</span>
                  <time dateTime={latestArticle.date}>{latestArticle.date.replaceAll("-", ".")}</time>
                </span>
              </Link>
            </section>
          </DesktopWidget>

          <DesktopWidget id="social" label="社区入口" className="slot-social" layout={layout}>
            <nav className="social-panel" aria-label="社区入口">
              {site.community.map(item => (
                <a className="glass social-link" href={item.href} key={item.href} aria-label={item.label} title={item.label}>
                  <span className={`icon icon-social-${item.icon}`} aria-hidden="true" />
                </a>
              ))}
              <Link className="glass social-link" href="/bloggers/" aria-label="博客与链接" title="博客与链接">
                <span className="icon icon-social-web" aria-hidden="true" />
              </Link>
            </nav>
          </DesktopWidget>

          <DesktopWidget id="recommendation" label="随机推荐" className="slot-recommendation" layout={layout}>
            <Recommendation />
          </DesktopWidget>

          <DesktopWidget id="clock" label="时钟" className="slot-clock" layout={layout}>
            <Clock now={now} />
          </DesktopWidget>

          <DesktopWidget id="calendar" label="日历" className="slot-calendar" layout={layout}>
            <Calendar now={now} />
          </DesktopWidget>

          <DesktopWidget id="music" label="音乐" className="slot-music" layout={layout}>
            <MusicPlayer />
          </DesktopWidget>

          <DesktopWidget id="like" label="点赞" className="slot-like" layout={layout}>
            <DesktopLike />
          </DesktopWidget>

          <DesktopWidget id="hat" label="季节装饰" className="slot-hat" layout={layout}>
            <div className="glass grid place-items-center" aria-hidden="true">
              <span className="seasonal-hat" />
            </div>
          </DesktopWidget>
          {site.filingNumber && (
            <DesktopWidget id="beian" label="备案" className="slot-beian" layout={layout}>
              <div className="glass flex items-center justify-center px-4 text-xs text-[var(--color-muted-text)]">
                <a className="hover:underline" href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">{site.filingNumber}</a>
              </div>
            </DesktopWidget>
          )}

          <DesktopWidget id="timeline" label="研究问题" className="slot-timeline" layout={layout}>
            <Link className="glass timeline-panel" id="timeline" href="/prof/#research">
              <span className="research-caption">研究问题</span>
              <span className="timeline-entry">
                <span>{research.questions[0].title}</span>
                <span aria-hidden="true">→</span>
              </span>
            </Link>
          </DesktopWidget>
        </div>
        {!layout.editing && companion.wide && companion.enabled && <Live2DCompanion onHide={companion.toggle} />}
      </main>
    </MotionConfig>
  );
}
