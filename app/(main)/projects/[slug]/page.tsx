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
    <ContentPage active="/projects/" title={project.title} description={project.summary}>
      <div className="project-panels">
        <section id="demo" className="glass content-card" aria-labelledby="demo-title">
          <h2 id="demo-title">站内演示</h2>
          {project.demo?.type === "attention" && <AttentionDemo />}
          {project.demo?.type === "embed" && (
            <iframe className="demo-frame" src={project.demo.url} title={project.demo.title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
          )}
          {!project.demo && <p>这个项目的网页演示尚未接入。</p>}
        </section>
        <section className="glass content-card">
          <h2>项目说明</h2>
          <p>{project.description}</p>
          <ul className="detail-list">{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          {project.article && <Link className="note-source" href={`/blog/${project.article}/`}>阅读原理解说</Link>}
        </section>
      </div>
    </ContentPage>
  );
}
