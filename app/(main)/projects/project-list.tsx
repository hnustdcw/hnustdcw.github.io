"use client";

import { AnimatePresence } from "motion/react";
import { useMemo, useState } from "react";
import { FilterBar } from "../../../components/FilterBar";
import { ProjectCard } from "../../../components/ProjectCard";
import { projects } from "../../../lib/projects";

const tags = ["全部", ...new Set(projects.flatMap(project => project.tags))];
const filters = tags.map(tag => ({ key: tag, label: tag }));

export function ProjectList() {
  const [active, setActive] = useState("全部");
  const visible = useMemo(() => active === "全部" ? projects : projects.filter(project => project.tags.includes(active)), [active]);

  return (
    <>
      <FilterBar items={filters} active={active} onChange={setActive} />
      <div className="relative grid gap-6 md:grid-cols-2">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map(project => <ProjectCard key={project.slug} project={project} />)}
        </AnimatePresence>
      </div>
    </>
  );
}
