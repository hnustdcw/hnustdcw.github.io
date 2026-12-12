import { parse, stringify } from "yaml";

export type ArticleSource = { label: string; href: string };

export type Article = {
  slug: string;
  title: string;
  topic: string;
  summary: string;
  date: string;
  cover?: string;
  tags?: string[];
  sources: ArticleSource[];
  markdown: string;
};

export type ArticleTeaser = Omit<Article, "markdown"> & { excerpt?: string };

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function field(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function record(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  throw new Error("文章元数据应由字段和值组成。");
}

export function isWebUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isCoverPath(value: string) {
  return /^\/(?![\/\\])[^\\\s]+$/.test(value) || isWebUrl(value);
}

export function validateArticle(input: unknown, markdown: string): Article {
  const raw = record(input);
  const title = field(raw.title);
  const slug = field(raw.slug);
  const summary = field(raw.summary);
  const topic = field(raw.topic);
  const date = field(raw.date);
  const body = markdown.trim();

  if (!title || !summary || !topic || !body) throw new Error("请填写标题、摘要、主题和 Markdown 正文。");
  if (!slugPattern.test(slug)) throw new Error("Slug 只能使用小写字母、数字和分隔用的短横线。");
  const day = new Date(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
    throw new Error("请输入有效的发布日期（YYYY-MM-DD）。");
  }

  const cover = field(raw.cover);
  if (cover && !isCoverPath(cover)) throw new Error("封面应使用站内路径或 HTTP(S) 图片地址。");
  if (raw.tags != null && (!Array.isArray(raw.tags) || raw.tags.some(tag => typeof tag !== "string"))) {
    throw new Error("标签应为文字列表。");
  }
  if (raw.sources != null && !Array.isArray(raw.sources)) throw new Error("参考资料应为链接列表。");
  const sources = (raw.sources ?? []).map(source => {
    const item = record(source);
    const label = field(item.label);
    const href = field(item.href);
    if (!label || !isWebUrl(href)) throw new Error("每条参考资料都需要名称和 HTTP(S) 链接。");
    return { label, href };
  });
  const tags = Array.from(new Set(((raw.tags ?? []) as string[]).map(field).filter(Boolean)));

  return { slug, title, topic, summary, date, ...(cover ? { cover } : {}), ...(tags.length ? { tags } : {}), sources, markdown: body };
}

export function readArticleFile(text: string): Article {
  const source = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const header = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(source);
  if (!header) throw new Error("文章文件需要以两行 --- 包住的 YAML 元数据开头。");
  const fields = parse(header[1], { maxAliasCount: 0 }) as unknown;
  return validateArticle(fields, source.slice(header[0].length));
}

export function formatArticleFile({ markdown, ...metadata }: Article) {
  return `---\n${stringify(metadata, { lineWidth: 0 })}---\n\n${markdown.trim()}\n`;
}
