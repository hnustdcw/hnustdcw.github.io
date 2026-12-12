import Link from "next/link";
import type { ReactNode } from "react";
import { ContentNavigation } from "./home-navigation";
import { Wallpaper } from "./wallpaper";

export function ContentPage({ active, title, description, children, stickyNavigation = false }: {
  active: string; title: string; description?: string; children: ReactNode; stickyNavigation?: boolean;
}) {
  return (
    <>
      <Wallpaper />
      <main className="content-page" data-section={active} data-catalogue={stickyNavigation || undefined}>
        <header className="content-header">
          <ContentNavigation active={active} />
          {active !== "/write/" && <Link href="/write/" className="quiet-button content-write">写文章</Link>}
        </header>
        <div className={stickyNavigation || active === "/live2d/" || active === "/write/" ? "sr-only" : "content-intro"}>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {children}
      </main>
    </>
  );
}
