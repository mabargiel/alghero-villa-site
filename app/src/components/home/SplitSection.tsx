import Image from "next/image";
import type { ResolvedImage } from "./homeImage";

type SplitSectionProps = Readonly<{
  id?: string;
  eyebrow: string;
  title: string;
  body: string;
  image: ResolvedImage | null;
  imageSide: "left" | "right";
  tone?: "plain" | "cream";
  /** Aspect of the photo box on desktop; phones always use 4:3. */
  imageAspect?: "square" | "portrait" | "landscape";
  sectionEyebrow?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}>;

const ASPECT = {
  square: "md:aspect-[1/0.95]",
  portrait: "md:aspect-[4/5]",
  landscape: "md:aspect-[5/4]",
};

export default function SplitSection({
  id,
  eyebrow,
  title,
  body,
  image,
  imageSide,
  tone = "plain",
  imageAspect = "landscape",
  sectionEyebrow,
  children,
  action,
}: SplitSectionProps) {
  return (
    <section
      id={id}
      className={tone === "cream" ? "bg-[var(--background)]" : "bg-white"}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-14">
        {sectionEyebrow && (
          <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-[var(--muted)] uppercase">
            {sectionEyebrow}
          </p>
        )}
        <div className="grid items-center gap-6 md:grid-cols-2 md:gap-12">
          {image && (
            <div
              className={`relative aspect-[4/3] overflow-hidden rounded-xl bg-[var(--surface)] ${ASPECT[imageAspect]} ${
                imageSide === "right" ? "md:order-2" : ""
              }`}
            >
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
                style={{ objectPosition: image.objectPosition }}
              />
            </div>
          )}
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[var(--muted)] uppercase">
              {eyebrow}
            </p>
            <h2 className="mt-3 font-serif text-3xl leading-tight text-[var(--foreground)] italic md:text-4xl">
              {title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--foreground)]/80">
              {body}
            </p>
            {children}
            {action && <div className="mt-6">{action}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}
