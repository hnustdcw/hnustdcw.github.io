import { getArticles, summarizeArticle } from "../articles";
import { ResearchDesktop } from "../scene";

export default async function HomePage() {
  const articles = await getArticles();
  const latest = articles[0];
  const featured = articles.find(article => article.slug === "transformer-background") ?? latest;
  return <ResearchDesktop latestArticle={summarizeArticle(latest)} featuredNote={summarizeArticle(featured)} />;
}
