import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Link from "next/link";
import { MarkdownBody } from "../../article-markdown";
import { DesktopLike } from "../../desktop-like";
import { ContentPage } from "../../content-page";
import { site } from "../../content";

export const metadata = { title: "关于" };

export default async function AboutPage() {
  const markdown = await readFile(join(process.cwd(), "content/about.md"), "utf8");
  return (
    <ContentPage active="/about/" title="关于研究手记" description={site.description}>
      <div className="project-panels">
        <section className="glass content-card">
          <Link href="/prof/" className="brand-handle note-source text-2xl">{site.title} →</Link>
          <MarkdownBody markdown={markdown} />
          <Link href="/blog/" className="note-source">浏览技术笔记</Link>
        </section>
        <section className="glass content-card">
          <h2>社区与学习入口</h2>
          <ul className="detail-list">
            {site.community.map(item => <li key={item.href}><a className="note-source" href={item.href}>{item.label}</a></li>)}
            <li><Link href="/share/#resources" className="note-source">搜索研究资源</Link></li>
          </ul>
        </section>
      </div>
      <section className="glass content-card mt-6">
        <h2>关于互动数据</h2>
        <p>红心按页面累计，每点一次加一，可以连续点赞。数字代表已收到的赞，不能用来统计人数。每次点击会生成随机编号，网络重试时只计一次。资源收藏和写作草稿仅保存在本机。</p>
      </section>
      <div className="mx-auto mt-6 size-[54px]"><DesktopLike page="about" /></div>
    </ContentPage>
  );
}
