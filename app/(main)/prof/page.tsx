import Image from "next/image";
import Link from "next/link";
import { getArticles } from "../../articles";
import { site } from "../../content";
import { ContentPage } from "../../content-page";
import { projects } from "../../../lib/projects";

export const metadata = { title: "个人资料" };
const sections = [
  { id: "research", label: "研究方向" },
  { id: "notes", label: "技术笔记" },
  { id: "experiments", label: "项目实验" },
];

export default async function ProfilePage() {
  const posts = await getArticles();
  const demos = projects.filter(project => project.demo && !project.planned);
  return (
    <ContentPage active="/prof/" title="个人资料" stickyNavigation>
      <div className="mx-auto grid max-w-4xl items-start gap-6 md:grid-cols-[216px_minmax(0,1fr)]">
        <aside className="glass h-auto! flex flex-col items-center gap-4 p-6 md:sticky md:top-24">
          <Image width={100} height={100} src="/images/avatar.webp" alt="" className="rounded-full shadow-lg" />
          <h2 className="font-averia text-3xl">{site.title}</h2>
          <a href={site.community[0].href} target="_blank" rel="noopener noreferrer" className="note-source">GitHub ↗</a>
          <nav className="flex flex-wrap justify-center gap-1 md:flex-col md:self-stretch" aria-label="个人资料目录">
            {sections.map(({ id, label }) => (
              <a key={id} href={`#${id}`} className="rounded-2xl px-3 py-3 text-center text-sm hover:bg-white/75">{label}</a>
            ))}
          </nav>
        </aside>
        <div className="flex flex-col gap-5">
          <section id="research" className="glass h-auto! scroll-mt-24! p-7">
            <h2 className="text-xl font-semibold">{sections[0].label}</h2>
            <p className="mt-3 leading-relaxed">{site.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[...new Set(posts.map(post => post.topic))].map(topic => <span className="chip" key={topic}>{topic}</span>)}
            </div>
          </section>
          <section id="notes" className="glass h-auto! scroll-mt-24! p-7">
            <h2 className="mb-3 text-xl font-semibold">{sections[1].label}</h2>
            {posts.map(post => (
              <Link key={post.slug} href={`/blog/${post.slug}/`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-2 py-3 hover:bg-white/60">
                <span>{post.title}</span><time className="text-xs text-[var(--color-muted-text)]" dateTime={post.date}>{post.date}</time>
              </Link>
            ))}
          </section>
          <section id="experiments" className="glass h-auto! scroll-mt-24! p-7">
            <h2 className="mb-3 text-xl font-semibold">{sections[2].label}</h2>
            {demos.map(project => (
              <Link key={project.slug} href={`/projects/${project.slug}/#demo`} className="block rounded-xl p-2 leading-relaxed hover:bg-white/60">
                <span className="note-source">{project.title} →</span>
                <p className="mt-2 text-sm">{project.summary}</p>
              </Link>
            ))}
          </section>
        </div>
      </div>
    </ContentPage>
  );
}
