"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { formatArticleFile, isCoverPath, isWebUrl, readArticleFile, slugPattern, validateArticle, type Article } from "../../article-format";
import { ArticleSources, MarkdownBody } from "../../article-markdown";
import { useImageUpload } from "../../../hooks/useImageUpload";
import { LiveMarkdown } from "./live-markdown";

const storageKey = "research-home.article-drafts.v1";
const emptyFields = { title: "", slug: "", topic: "", summary: "", date: "", markdown: "", cover: "", tags: "", sources: "" };
type Fields = typeof emptyFields;
type Draft = Fields & { id: string; originalSlug?: string };
type DraftStore = { selected: string; drafts: Draft[] };
type DraftSnapshot = { title: string; coverUrl: string; content: string; updatedAt: string };

function singleDraft(draft: Draft): DraftStore {
  return { selected: draft.id, drafts: [draft] };
}

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function storedSnapshot(draft: Draft): Draft {
  try {
    const saved = localStorage.getItem(`draft:${draft.slug || "new"}`);
    const snapshot = saved ? JSON.parse(saved) as Partial<DraftSnapshot> | null : null;
    if (typeof snapshot?.title === "string" && typeof snapshot.coverUrl === "string" && typeof snapshot.content === "string") {
      return { ...draft, title: snapshot.title, cover: snapshot.coverUrl, markdown: snapshot.content };
    }
  } catch {
    // A failed snapshot can still be opened as a draft using the article's data.
  }
  return draft;
}

function readDrafts(start: Draft): DraftStore {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return singleDraft(storedSnapshot(start));
  const data = JSON.parse(saved) as Partial<DraftStore> | null;
  const drafts = Array.isArray(data?.drafts) ? data.drafts.filter(draft =>
    typeof draft?.id === "string" && Object.keys(emptyFields).every(key => typeof draft[key as keyof Fields] === "string") &&
    (draft.originalSlug === undefined || typeof draft.originalSlug === "string"),
  ) : [];
  if (!drafts.length) return singleDraft(storedSnapshot(start));
  if (start.originalSlug) {
    const prior = drafts.find(draft => draft.originalSlug === start.originalSlug && draft.slug === start.slug);
    if (prior) return { selected: prior.id, drafts };
    return { selected: start.id, drafts: [...drafts.filter(draft => draft.id !== start.id), storedSnapshot(start)] };
  }
  return { selected: drafts.find(draft => draft.id === data?.selected)?.id ?? drafts[0].id, drafts };
}

function sourceLines(article: Article) {
  return article.sources.map(({ label, href }) => `${label} | ${href}`).join("\n");
}

function articleFields(article: Article): Fields {
  return { ...article, cover: article.cover ?? "", tags: article.tags?.join(", ") ?? "", sources: sourceLines(article) };
}

function initialDraft(article?: Article): Draft {
  return article
    ? { ...articleFields(article), id: `article:${article.slug}`, originalSlug: article.slug }
    : { ...emptyFields, id: "first" };
}

function isLocalCover(value: string) {
  return /^data:image\/(jpeg|png|webp);base64,/.test(value);
}

function parseSources(value: string) {
  return value.split(/\r?\n/).filter(line => line.trim()).map(line => {
    const separator = line.lastIndexOf("|");
    const label = separator === -1 ? "" : line.slice(0, separator).trim();
    const href = line.slice(separator + 1).trim();
    return { label, href };
  });
}

function parseTags(value: string) {
  return [...new Set(value.split(/[,，]/).map(tag => tag.trim()).filter(Boolean))];
}

export function ArticleEditor({ publishedSlugs, article }: { publishedSlugs: string[]; article?: Article }) {
  const [store, setStore] = useState(() => singleDraft(initialDraft(article)));
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);
  const [preview, setPreview] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [compressingCover, setCompressingCover] = useState(false);
  const compressImage = useImageUpload();
  const draft = store.drafts.find(item => item.id === store.selected) ?? store.drafts[0];
  const slug = draft.slug.trim();
  const conflict = publishedSlugs.includes(slug) && slug !== draft.originalSlug;

  useEffect(() => {
    const start = initialDraft(article);
    start.date ||= today();
    try {
      setStore(readDrafts(start));
    } catch {
      setStore(singleDraft(storedSnapshot(start)));
    }
    setReady(true);
  }, [article]);

  function saveDrafts(current: DraftStore) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(current));
      setSaved(true);
      return true;
    } catch {
      setSaved(false);
      return false;
    }
  }

  useEffect(() => {
    if (ready) saveDrafts(store);
  }, [ready, store]);

  function edit(key: keyof Fields, value: string) {
    setStore(current => ({ ...current, drafts: current.drafts.map(item => item.id === draft.id ? { ...item, [key]: value } : item) }));
    setError("");
    setNotice("");
  }

  function saveCurrentDraft() {
    const snapshot: DraftSnapshot = {
      title: draft.title,
      coverUrl: draft.cover,
      content: draft.markdown,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(`draft:${slugPattern.test(slug) ? slug : "new"}`, JSON.stringify(snapshot));
      if (!saveDrafts(store)) {
        toast.error("文章草稿已保存，草稿列表同步失败");
        return;
      }
      setError("");
      toast.success("草稿已保存在此浏览器");
    } catch {
      reportFailure("浏览器无法写入草稿快照，请检查可用空间或导出 Markdown。");
    }
  }

  function reportFailure(message: string) {
    setError(message);
    toast.error(message);
  }

  function addCoverUrl() {
    const url = window.prompt("输入封面图片 URL 或站内路径")?.trim();
    if (!url) return;
    if (isCoverPath(url)) edit("cover", url);
    else reportFailure("封面应使用站内路径或 HTTP(S) 图片地址。");
  }

  async function chooseCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setCompressingCover(true);
    setError("");
    try {
      edit("cover", await compressImage(file));
    } catch (cause) {
      reportFailure(cause instanceof Error ? cause.message : "无法压缩这张图片。");
    } finally {
      setCompressingCover(false);
    }
  }

  function openDraft(next: Draft) {
    setStore(current => ({ selected: next.id, drafts: [...current.drafts, next] }));
    setPreview(false);
    setError("");
    setNotice("");
  }

  async function importMarkdown(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    try {
      const markdown = (await file.text()).replace(/^\uFEFF/, "");
      const article = /^---[ \t]*\r?\n/.test(markdown) ? readArticleFile(markdown) : undefined;
      const fields = article ? {
        ...articleFields(article),
        originalSlug: publishedSlugs.includes(article.slug) ? article.slug : undefined,
      } : {
        ...emptyFields,
        title: /^#\s+([^\r\n]+)/m.exec(markdown)?.[1]?.trim() ?? file.name.replace(/\.md$/i, ""),
        date: today(),
        markdown,
      };
      openDraft({ ...fields, id: crypto.randomUUID() });
      setNotice("已导入 Markdown 并创建草稿。");
      toast.success("已导入 Markdown");
    } catch (cause) {
      reportFailure(cause instanceof Error ? cause.message : "无法读取 Markdown 文件。");
    }
  }

  function exportMarkdown() {
    setError("");
    setNotice("");
    try {
      if (conflict) throw new Error("此 Slug 已被现有文章使用。请换一个，或打开原文章的写作页进行编辑。");
      if (isLocalCover(draft.cover)) throw new Error("本地封面已随草稿保存。导出前请将封面换成站内路径或图片 URL。");
      const article = validateArticle({ ...draft, tags: parseTags(draft.tags), sources: parseSources(draft.sources) }, draft.markdown);
      const url = URL.createObjectURL(new Blob([formatArticleFile(article)], { type: "text/markdown;charset=utf-8" }));
      const link = document.createElement("a");
      link.download = `${article.slug}.md`;
      link.href = url;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice(`文件已导出。将 ${article.slug}.md 加入 content/articles/。`);
      toast.success("Markdown 文件已导出");
    } catch (cause) {
      reportFailure(cause instanceof Error ? cause.message : "导出失败，请重试。");
    }
  }

  return (
    <section className="glass content-card writer" aria-label="文章编辑器">
      <div className="writer-toolbar">
        <label className="writer-select">草稿
          <select aria-label="草稿" value={draft.id} disabled={!ready} onChange={event => {
            setStore(current => ({ ...current, selected: event.target.value }));
            setError("");
            setNotice("");
          }}>
            {store.drafts.map((item, index) => <option key={item.id} value={item.id}>{item.title || `未命名草稿 ${index + 1}`}</option>)}
          </select>
        </label>
        <div className="writer-actions">
          <button className="quiet-button" type="button" disabled={!ready} onClick={() => openDraft({ ...emptyFields, id: crypto.randomUUID(), date: today() })}>新建草稿</button>
          <label className="quiet-button writer-import">导入 Markdown
            <input type="file" accept=".md,.markdown,text/markdown,text/plain" disabled={!ready} onChange={importMarkdown} />
          </label>
          <button className="quiet-button" type="button" disabled={!ready} onClick={saveCurrentDraft}>保存草稿</button>
          <button className="layout-button writer-export" type="button" disabled={!ready} onClick={exportMarkdown}>导出 Markdown</button>
        </div>
      </div>
      <p className="writer-status" role="status">{ready && (saved ? "草稿已保存在此浏览器。" : "浏览器无法保存草稿，可导出文件以保留内容。")} {notice}</p>
      {error && <p className="writer-error" role="alert">{error}</p>}
      <div className="writer-mode" role="group" aria-label="编辑视图">
        <button type="button" className="quiet-button" aria-pressed={!preview} onClick={() => setPreview(false)}>编辑</button>
        <button type="button" className="quiet-button" aria-pressed={preview} onClick={() => setPreview(true)}>预览</button>
      </div>
      {preview ? (
        <article className="writer-preview">
          <h2>{draft.title || "未命名草稿"}</h2>
          <div className="content-meta">
            {draft.topic && <span className="chip">{draft.topic}</span>}
            {draft.date && <time dateTime={draft.date}>{draft.date}</time>}
            {parseTags(draft.tags).map(tag => <span key={tag}>#{tag}</span>)}
          </div>
          {(isCoverPath(draft.cover) || isLocalCover(draft.cover)) && <img className="article-cover" src={draft.cover} alt="" />}
          {draft.summary && <p className="writer-summary">{draft.summary}</p>}
          {draft.markdown.trim() ? <MarkdownBody markdown={draft.markdown} /> : <p>添加 Markdown 正文后即可预览。</p>}
          <ArticleSources sources={parseSources(draft.sources).filter(source => source.label && isWebUrl(source.href))} />
        </article>
      ) : (
        <fieldset className="writer-fields" disabled={!ready}>
          <div className="grid min-w-0 content-start gap-4">
            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(144px,30%)]">
              <label className="grid gap-1 text-sm font-semibold">标题
                <input value={draft.title} required placeholder="输入文章标题" onChange={event => edit("title", event.target.value)} />
              </label>
              <label className="grid gap-1 text-sm font-semibold">Slug
                <input value={draft.slug} required spellCheck={false} autoCapitalize="none" placeholder="my-research-note" aria-invalid={conflict || undefined}
                  aria-describedby={conflict ? "writer-conflict" : undefined} onChange={event => edit("slug", event.target.value)} />
              </label>
            </div>
            {conflict && <p className="writer-error" id="writer-conflict">此 Slug 已被现有文章使用。</p>}
            {draft.originalSlug && slug === draft.originalSlug && <p>将使用原 Slug 更新对应文章文件。</p>}
            <LiveMarkdown value={draft.markdown} onChange={value => edit("markdown", value)} />
          </div>
          <div className="writer-meta">
            <div className="grid gap-3 rounded-3xl border border-white bg-card p-4">
              <h3>封面</h3>
              {draft.cover && (isCoverPath(draft.cover) || isLocalCover(draft.cover)) ? (
                <div className="relative aspect-[2/1] overflow-hidden rounded-xl">
                  <img src={draft.cover} alt="文章封面预览" className="size-full object-cover" />
                  <button className="quiet-button absolute top-2 right-2" type="button" onClick={() => edit("cover", "")}>移除封面</button>
                </div>
              ) : (
                <button type="button" onClick={addCoverUrl} className="aspect-[2/1] rounded-xl border border-dashed border-[#7cac9b] bg-white/50 hover:bg-white">添加封面图</button>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="writer-import quiet-button min-h-11!">
                  {compressingCover ? "正在压缩图片…" : "选择本地图片"}
                  <input type="file" aria-label="选择本地图片" accept="image/jpeg,image/png,image/webp"
                    disabled={compressingCover} onChange={chooseCover} />
                </label>
                <Link href="/image-toolbox/" className="note-source text-sm">图片压缩</Link>
              </div>
            </div>
            <div className="grid gap-3 rounded-3xl border border-white bg-card p-4">
              <h3>元信息</h3>
              <div className="writer-pair">
                <label>主题<input value={draft.topic} required onChange={event => edit("topic", event.target.value)} /></label>
                <label>日期<input type="date" value={draft.date} required onChange={event => edit("date", event.target.value)} /></label>
              </div>
              <label>摘要<textarea aria-label="摘要" value={draft.summary} rows={2} required onChange={event => edit("summary", event.target.value)} /></label>
              <details className="writer-optional">
                <summary>标签与参考资料</summary>
                <label>标签<input value={draft.tags} placeholder="用逗号分隔" onChange={event => edit("tags", event.target.value)} /></label>
                <label>参考资料<textarea aria-label="参考资料" rows={2} value={draft.sources} placeholder="每行一条：名称 | https://…" onChange={event => edit("sources", event.target.value)} /></label>
              </details>
            </div>
          </div>
        </fieldset>
      )}
      <p className="writer-publish">导出后将文件加入 <code>content/articles/</code>。提交到仓库并完成 GitHub Pages 构建后，文章才公开可访问。</p>
    </section>
  );
}
