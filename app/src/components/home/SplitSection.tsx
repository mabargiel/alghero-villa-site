import Image from "next/image";
import type { ResolvedImage } from "./homeImage";
import SectionHeading from "./SectionHeading";

type SplitSectionProps = Readonly<{
  title: string;
  subtitle: string;
  body: string;
  image: ResolvedImage | null;
  imageSide: "left" | "right";
  tone?: "plain" | "cream";
  /** "wide" gives the photo about two thirds of the row instead of 60%. */
  photoSize?: "regular" | "wide";
  children?: React.ReactNode;
  action?: React.ReactNode;
}>;

const LAYOUT = {
  regular: {
    left: "md:grid-cols-[3fr_2fr]",
    right: "md:grid-cols-[2fr_3fr]",
    aspect: "md:aspect-[4/3]",
    sizes: "(min-width: 1152px) 640px, (min-width: 768px) 60vw, 100vw",
  },
  wide: {
    left: "md:grid-cols-[3fr_2fr] lg:grid-cols-[2fr_1fr]",
    right: "md:grid-cols-[2fr_3fr] lg:grid-cols-[1fr_2fr]",
    aspect: "md:aspect-[4/3] lg:aspect-[3/2]",
    sizes: "(min-width: 1152px) 710px, (min-width: 768px) 65vw, 100vw",
  },
};

export default function SplitSection({
  title,
  subtitle,
  body,
  image,
  imageSide,
  tone = "plain",
  photoSize = "regular",
  children,
  action,
}: SplitSectionProps) {
  const layout = LAYOUT[photoSize];
  return (
    <section
      className={tone === "cream" ? "bg-[var(--background)]" : "bg-white"}
    >
      <div
        className={`mx-auto grid max-w-6xl items-center gap-6 px-4 py-12 md:gap-10 md:px-6 md:py-14 ${
          image ? layout[imageSide] : ""
        }`}
      >
        {image && (
          <div
            className={`group relative aspect-[4/3] overflow-hidden rounded-lg bg-[var(--surface)] shadow-[0_25px_55px_-35px_rgba(20,20,20,0.5)] ${layout.aspect} ${
              imageSide === "right" ? "md:order-2" : ""
            }`}
          >
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes={layout.sizes}
              className="object-cover transition duration-700 group-hover:scale-[1.02]"
              style={{ objectPosition: image.objectPosition }}
            />
          </div>
        )}
        <div>
          <SectionHeading title={title} subtitle={subtitle} />
          <p className="mt-4 text-lg leading-relaxed text-[var(--muted)]">
            {body}
          </p>
          {children}
          {action && <div className="mt-6">{action}</div>}
        </div>
      </div>
    </section>
  );
}
