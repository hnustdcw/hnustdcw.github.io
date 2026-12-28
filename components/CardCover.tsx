import Image from "next/image";

const motifs = [
  { topics: ["数据治理"], tint: "#bdeedf", ink: "#166c64", path: "M9 27V13a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3ZM9 16h22M15 26v-3m5 3v-6m5 6v-4" },
  { topics: ["DB"], tint: "#cbe5ff", ink: "#356a99", path: "M8 11a12 5 0 1 0 24 0a12 5 0 1 0-24 0v18a12 5 0 0 0 24 0V11M8 20a12 5 0 0 0 24 0" },
  { topics: ["OS", "IoT"], tint: "#ffe3ac", ink: "#92572b", path: "M9 9h22v22H9z M15 15h10v10H15z M15 5v4m10-4v4M15 31v4m10-4v4M5 15h4m-4 10h4m22-10h4m-4 10h4" },
  { topics: ["论文", "Track", "学习方法"], tint: "#ffdbd5", ink: "#9e5259", path: "M10 6h15l6 6v22H10z M24 6v7h7M15 18h11m-11 5h11m-11 5h6" },
  { topics: ["Frontend", "编程语言"], tint: "#bcf1dc", ink: "#227865", path: "m13 13-8 7 8 7m14-14 8 7-8 7M23 9l-6 22" },
  { topics: ["ML", "LLM"], tint: "#ded9ff", ink: "#66559c", path: "M9 13 20 20 9 28m22-15L20 20l11 8 M6 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M28 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M6 28a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M28 28a3 3 0 1 0 6 0a3 3 0 1 0-6 0" },
];

type Props = { src: string; title: string; compact?: boolean; tags?: string[] };

export function CardCover({ src, title, compact, tags }: Props) {
  const motif = motifs.find(item => item.topics.some(topic => tags?.includes(topic)));
  return (
    <div className={`relative grid ${compact ? "size-12" : "size-16"} shrink-0 place-items-center overflow-hidden rounded-xl bg-white/90 font-averia text-2xl text-[var(--color-brand-ink)] shadow-sm`} aria-hidden="true">
      {src ? (
        <Image src={src} alt="" fill sizes="64px"
          className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
      ) : motif ? (
        <svg className="size-[80%]" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="17" fill={motif.tint} />
          <path d={motif.path} stroke={motif.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : title.slice(0, 1)}
    </div>
  );
}
