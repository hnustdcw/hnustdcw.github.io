import { ContentPage } from "../../../content-page";

const paragraphWidths = ["w-full", "w-11/12", "w-4/5"];

export default function PostLoading() {
  return (
    <ContentPage active="/blog/" title="文章">
      <div className="max-w-3xl rounded-[22px] border border-white/95 bg-white/70 p-5 motion-safe:animate-pulse sm:p-8" role="status">
        <span className="sr-only">正在加载文章</span>
        <div aria-hidden="true">
          <div className="mb-4 h-5 w-16 rounded bg-[var(--color-brand-soft)]" />
          <div className="mb-8 h-9 w-3/4 rounded bg-[#dce7e1]" />
          <div className="space-y-3">
            {Array.from({ length: 12 }, (_, line) => (
              <div key={line} className={`h-4 rounded bg-[#e6eee9] ${paragraphWidths[line % paragraphWidths.length]}`} />
            ))}
          </div>
        </div>
      </div>
    </ContentPage>
  );
}
