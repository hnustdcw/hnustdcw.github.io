import { getArticles, summarizeArticle } from "../articles";
import { ResearchDesktop } from "../scene";

export default async function HomePage() {
  const [latest] = await getArticles();
  return <ResearchDesktop latestArticle={summarizeArticle(latest)} />;
}
