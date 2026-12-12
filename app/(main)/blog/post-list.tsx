"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { FilterBar } from "../../../components/FilterBar";
import { postTopics, type PostItem, type PostTopic } from "../../../lib/posts";

const filters = postTopics.map(topic => ({ key: topic, label: topic }));
const MotionLink = motion.create(Link);
const coverScale = { idle: { scale: 1 }, hover: { scale: 1.05 } };

const modes = ["日", "周", "月", "年", "分类", "卡片"] as const;
type Mode = typeof modes[number];

function archiveKey(post: PostItem, mode: Mode) {
  const { date } = post;
  switch (mode) {
    case "日": return date;
    case "周": {
      // Use the Monday's date to keep a week spanning New Year's Day together.
      const monday = new Date(date + "T00:00:00Z");
      monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
      return monday.toISOString().slice(0, 10) + " 当周";
    }
    case "月": return date.slice(0, 7);
    case "年": return date.slice(0, 4) + "年";
    default: return post.topic;
  }
}

function Archive({ posts, mode }: { posts: PostItem[]; mode: Mode }) {
  const groups = new Map<string, PostItem[]>();
  for (const post of posts) {
    const key = archiveKey(post, mode);
    const group = groups.get(key);
    if (group) group.push(post);
    else groups.set(key, [post]);
  }
  return (
    <div className="mx-auto grid max-w-[840px] gap-6">
      {Array.from(groups, ([label, articles]) => (
        <section key={label} className="glass px-5 py-6 sm:px-6">
          <h2 className="mb-2 flex items-center gap-3 font-medium">{label}
            <span className="text-sm font-normal text-[var(--color-muted-text)]">·　{articles.length} 篇文章</span>
          </h2>
          {articles.map(post => (
            <Link key={post.slug} href={`/blog/${post.slug}/`}
              className="archive-link group flex min-h-11 items-center gap-3 rounded-xl text-sm hover:bg-white/60">
              <time dateTime={post.date} className="shrink-0 tabular-nums text-[var(--color-muted-text)]">
                {mode === "分类" ? post.date : post.date.slice(5)}
              </time>
              <span className="archive-point" aria-hidden="true" />
              <span className="min-w-0 flex-1 py-2 leading-relaxed group-hover:text-[var(--color-brand-ink)]">{post.title}</span>
              {mode !== "分类" && <span className="hidden pr-2 text-[var(--color-muted-text)] sm:block">#{post.topic}</span>}
            </Link>
          ))}
        </section>
      ))}
    </div>
  );
}

export function PostList({ posts }: { posts: PostItem[] }) {
  const [mode, setMode] = useState<Mode>("年");
  const [active, setActive] = useState<PostTopic>("全部");
  const reducedMotion = useReducedMotion();
  const visible = useMemo(() => active === "全部" ? posts : posts.filter(post => post.topic === active), [active, posts]);

  return (
    <>
      <div className="mx-auto mb-6 flex w-fit max-w-full rounded-xl border border-white bg-card p-1 backdrop-blur-md" role="group" aria-label="文章归档方式">
        {modes.map(key => (
          <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)}
            className="min-h-11 min-w-10 rounded-lg px-2 text-sm! whitespace-nowrap hover:bg-white/70 aria-pressed:bg-brand aria-pressed:text-[#103932]! sm:min-h-8 sm:px-3">
            {key}
          </button>
        ))}
      </div>
      {mode !== "卡片" ? <Archive posts={posts} mode={mode} /> : <>
      <FilterBar items={filters} active={active} onChange={setActive} />
      <div className="grid gap-3.5 sm:grid-cols-2">
        {visible.map(post => (
          <MotionLink href={`/blog/${post.slug}/`} key={post.slug} animate="idle" whileHover={reducedMotion ? undefined : "hover"}
            className="flex min-w-0 gap-4 overflow-hidden rounded-2xl border border-white/95 bg-white/75 p-4 shadow-sm hover:bg-white/90 hover:shadow-md">
            <div className="relative hidden size-24 shrink-0 overflow-hidden rounded-xl bg-linear-to-br from-blue-100 to-indigo-200 sm:block" aria-hidden="true">
              {post.cover && (
                <motion.div className="absolute inset-0" variants={coverScale} transition={{ duration: .35 }}>
                  <Image src={post.cover} alt="" fill sizes="96px" className="object-cover" />
                </motion.div>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <div className="flex flex-wrap gap-x-2.5 text-xs text-[var(--color-muted-text)]">
                <span>{post.topic}</span><time dateTime={post.date}>{post.date}</time>
              </div>
              <h2 className="mt-0.5 truncate font-semibold">{post.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[var(--color-muted-text)]">{post.summary}</p>
            </div>
          </MotionLink>
        ))}
      </div>
      {visible.length === 0 && <p className="rounded-2xl border border-white/90 bg-white/65 px-5 py-7 text-[var(--color-muted-text)]" role="status">这个主题下暂时没有文章。</p>}
      </>}
    </>
  );
}
