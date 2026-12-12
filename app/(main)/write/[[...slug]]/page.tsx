import { notFound } from "next/navigation";
import { getArticles } from "../../../articles";
import { ContentPage } from "../../../content-page";
import { ArticleEditor } from "../article-editor";

export const dynamicParams = false;
export const metadata = { title: "写文章" };

export async function generateStaticParams() {
  const articles = await getArticles();
  return [{ slug: [] }, ...articles.map(article => ({ slug: [article.slug] }))];
}

export default async function WritePage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const [slug] = (await params).slug ?? [];
  const articles = await getArticles();
  const article = slug ? articles.find(entry => entry.slug === slug) : undefined;
  if (slug && !article) notFound();

  return (
    <ContentPage active="/write/" title="写文章">
      <ArticleEditor publishedSlugs={articles.map(entry => entry.slug)} article={article} />
    </ContentPage>
  );
}
