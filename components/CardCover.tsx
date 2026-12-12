import Image from "next/image";

export function CardCover({ src, title, compact }: { src: string; title: string; compact?: boolean }) {
  return (
    <div className={`relative grid ${compact ? "size-12" : "size-16"} shrink-0 place-items-center overflow-hidden rounded-xl bg-white/90 font-averia text-2xl text-[var(--color-brand-ink)] shadow-sm`} aria-hidden="true">
      {src ? (
        <Image src={src} alt="" fill sizes="64px"
          className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
      ) : title.slice(0, 1)}
    </div>
  );
}
