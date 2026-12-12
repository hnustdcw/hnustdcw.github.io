import { ContentPage } from "../app/content-page";

export function CatalogueSkeleton({ active, title, rows = false }: { active: string; title: string; rows?: boolean }) {
  return (
    <ContentPage active={active} title={title} stickyNavigation>
      <div className="motion-safe:animate-pulse" role="status">
        <span className="sr-only">正在加载{title}</span>
        <div className="mb-5 flex gap-2 overflow-hidden rounded-2xl border border-white/95 bg-white/65 p-2.5" aria-hidden="true">
          {Array.from({ length: rows ? 4 : 5 }, (_, item) => <div key={item} className="h-10 w-14 shrink-0 rounded-xl bg-[#e2ece6]" />)}
        </div>
        <div className={`grid gap-4 sm:grid-cols-2 ${rows ? "" : "lg:grid-cols-3"}`} aria-hidden="true">
          {[0, 1, 2].map(item => (
            <div key={item} className={`overflow-hidden rounded-2xl border border-white/95 bg-white/70 ${rows ? "flex gap-4 p-4" : ""}`}>
              <div className={`bg-[var(--color-brand-soft)] ${rows ? "hidden size-24 shrink-0 rounded-xl sm:block" : "aspect-video"}`} />
              <div className={`space-y-3 ${rows ? "min-w-0 flex-1 py-1" : "p-4"}`}>
                <div className="h-5 w-2/3 rounded bg-[#dce7e1]" />
                <div className="h-3 w-full rounded bg-[#e6eee9]" />
                <div className="h-3 w-2/5 rounded bg-[#e6eee9]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </ContentPage>
  );
}
