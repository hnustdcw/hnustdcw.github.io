import type { Article } from "../app/article-format";

export const postTopics = ["全部", "推理", "注意力", "序列建模"] as const;
export type PostTopic = (typeof postTopics)[number];

export type PostItem = Pick<Article, "slug" | "title" | "topic" | "summary" | "date"> & {
  cover: string | null;
};

export function toPostItem({ slug, title, topic, summary, date, cover }: Article): PostItem {
  const fallback = slug === "kv-cache" ? "/model-landscape.webp" : null;
  return { slug, title, topic, summary, date, cover: cover ?? fallback };
}
