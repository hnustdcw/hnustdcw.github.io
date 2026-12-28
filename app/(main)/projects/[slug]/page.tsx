import Link from "next/link";
import { notFound } from "next/navigation";
import { AttentionDemo } from "../attention-demo";
import { projects } from "../../../../lib/projects";
import { ContentPage } from "../../../content-page";

export const dynamicParams = false;
export function generateStaticParams() { return projects.map(project => ({ slug: project.slug })); }

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projects.find(entry => entry.slug === slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = projects.find(entry => entry.slug === slug);
  if (!project) notFound();

  return (
    <ContentPage active="/projects/" title={project.title} description={project.teamRole ? project.description : project.summary}>
      <div className="project-panels">
        <section id="demo" className="glass content-card" aria-labelledby="demo-title">
          {project.teamRole && (
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-primary/10 pb-4 text-sm leading-relaxed">
              <span className="chip">团队项目</span>
              <span><strong>个人贡献</strong>　{project.teamRole}</span>
            </div>
          )}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h2 className="mb-0!" id="demo-title">{project.demo?.type === "embed" ? project.demo.title : "站内演示"}</h2>
            {project.demo?.type === "embed" && (
              <a className="quiet-button min-h-11!" href={project.demo.url} target="_blank" rel="noopener noreferrer">
                新窗口打开 <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
          {project.demo?.type === "attention" && <AttentionDemo />}
          {project.demo?.type === "embed" && (
            <>
              {project.demo.instructions && <p className="text-sm leading-relaxed">{project.demo.instructions}</p>}
              <iframe className="demo-frame" src={project.demo.url} title={`${project.title} · ${project.demo.title}`}
                loading="lazy" referrerPolicy="no-referrer" />
            </>
          )}
          {!project.demo && <p>这个项目的网页演示尚未接入。</p>}
        </section>
        <section className="glass content-card">
          <h2>{project.teamRole ? "我负责的前端功能" : "项目说明"}</h2>
          {!project.teamRole && <p>{project.description}</p>}
          <ul className="detail-list">{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          {project.article && <Link className="note-source" href={`/blog/${project.article}/`}>阅读原理解说</Link>}
        </section>
      </div>
    </ContentPage>
  );
}
