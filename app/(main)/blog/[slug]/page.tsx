import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleEditLink } from "../../../../components/ArticleEditLink";
import { getArticles } from "../../../articles";
import { ArticleSources, MarkdownBody, markdownSummary } from "../../../article-markdown";
import { ArticleOutline } from "../../../article-outline";
import { DesktopLike } from "../../../desktop-like";
import { ContentPage } from "../../../content-page";

export const dynamicParams = false;
export async function generateStaticParams() { return (await getArticles()).map(article => ({ slug: article.slug })); }

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const article = (await getArticles()).find(entry => entry.slug === slug);
  return article ? { title: article.title, description: article.summary } : {};
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = (await getArticles()).find(entry => entry.slug === slug);
  if (!article) notFound();
  const { outline } = markdownSummary(article.markdown);

  return (
    <ContentPage active="/blog/" title={article.title} description={article.summary}>
      <div className="article-shell">
        {outline.length > 0 && <ArticleOutline entries={outline} />}
        <article className="glass content-card article-reading">
          <div className="content-meta">
            <span className="chip">{article.topic}</span><time dateTime={article.date}>{article.date}</time>
            {article.tags?.map(tag => <span key={tag}>#{tag}</span>)}
          </div>
          {article.cover && <img className="article-cover" src={article.cover} alt="" />}
          <MarkdownBody markdown={article.markdown} />
          {slug === "attention-softmax" && <Link className="button-link" href="/projects/attention-explorer/#demo">打开注意力演示</Link>}
          <ArticleSources sources={article.sources} />
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#397d6a32] pt-4">
            <ArticleEditLink slug={slug} />
            <div className="size-[54px] shrink-0"><DesktopLike page={`blog/${slug}`} /></div>
          </div>
        </article>
      </div>
    </ContentPage>
  );
}
