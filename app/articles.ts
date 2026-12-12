import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { cache } from "react";
import { readArticleFile, type Article, type ArticleTeaser } from "./article-format";
import { markdownSummary } from "./article-markdown";

const directory = resolve("content/articles");

export const getArticles = cache(async (): Promise<Article[]> => {
  const entries = await readdir(directory, { withFileTypes: true });
  const articles = await Promise.all(entries.filter(entry => entry.isFile() && entry.name.endsWith(".md")).map(async entry => {
    try {
      const article = readArticleFile(await readFile(resolve(directory, entry.name), "utf8"));
      if (`${article.slug}.md` !== entry.name) throw new Error("文件名应与 slug 一致。");
      return article;
    } catch (error) {
      throw new Error(`无法读取 content/articles/${entry.name}`, { cause: error });
    }
  }));
  return articles.sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
});

export function summarizeArticle({ markdown, ...metadata }: Article): ArticleTeaser {
  return { ...metadata, excerpt: markdownSummary(markdown).excerpt };
}
