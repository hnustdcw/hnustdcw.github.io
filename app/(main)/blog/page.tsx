import { ContentPage } from "../../content-page";
import { getArticles } from "../../articles";
import { toPostItem } from "../../../lib/posts";
import { PostList } from "./post-list";

export const metadata = { title: "技术文章" };

export default async function BlogIndex() {
  const articles = await getArticles();
  return (
    <ContentPage active="/blog/" title="技术文章" description="从原理推导到推理实现，按主题记录可以复算的技术细节。" stickyNavigation>
      <PostList posts={articles.map(toPostItem)} />
    </ContentPage>
  );
}
