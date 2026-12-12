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
          <p className="brand-handle text-2xl">{site.title}</p>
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
      <div className="mx-auto mt-6 size-[54px]"><DesktopLike page="about" /></div>
    </ContentPage>
  );
}
