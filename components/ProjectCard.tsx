"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { forwardRef } from "react";
import { projectDemoHref, type Project } from "../lib/projects";
import { CardCover } from "./CardCover";

const action = "inline-flex min-h-11 items-center rounded-xl border border-white bg-card px-3 text-sm hover:bg-white";

export const ProjectCard = forwardRef<HTMLElement, { project: Project }>(function ProjectCard({ project }, ref) {
  const reducedMotion = useReducedMotion();
  const href = `/projects/${project.slug}/`;

  return (
    <motion.article
      ref={ref}
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
      whileHover={reducedMotion ? undefined : { scale: 1.05, zIndex: 1 }}
      whileTap={reducedMotion ? undefined : { scale: .95 }}
      transition={{ duration: reducedMotion ? 0 : .2 }}
      className="glass group relative flex min-w-0 flex-col gap-4 p-6"
    >
      <Link href={href} className="block rounded-xl">
        <div className="flex items-center gap-4">
          <CardCover src={project.cover} title={project.title} tags={project.tags} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="text-lg font-bold text-balance sm:text-xl">{project.title}</h2>
              <span className="text-sm text-[var(--color-muted-text)]">{project.year}</span>
            </div>
            <ul className="mt-2 flex flex-wrap gap-1.5 text-xs" aria-label="项目标签">
              {project.teamRole && <li className="rounded-md bg-[var(--color-brand-soft)] px-2 py-1 text-[var(--color-brand-ink)]">团队项目</li>}
              {project.tags.map(tag => <li key={tag} className="rounded-md bg-white/60 px-2 py-1">{tag}</li>)}
              {project.planned && <li className="rounded-md bg-[#f4edd7] px-2 py-1 text-[#6c5529]">规划中</li>}
            </ul>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[var(--color-muted-text)]">{project.summary}</p>
        {project.teamRole && <p className="mt-2 text-sm leading-relaxed"><strong>个人贡献</strong>　{project.teamRole}</p>}
      </Link>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {project.repository && <a href={project.repository} className={action} aria-label="GitHub 站点仓库">GitHub</a>}
          <Link href={projectDemoHref(project)} className={project.demo?.type === "embed" ? "brand-btn" : action}>
            {project.demo?.type === "embed" ? "体验演示" : project.demo ? "演示" : "查看规划"}
          </Link>
        </div>
      </div>
    </motion.article>
  );
});
