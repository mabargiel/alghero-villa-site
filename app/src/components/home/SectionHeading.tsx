type SectionHeadingProps = Readonly<{
  title: string;
  subtitle?: string;
}>;

/** Serif title, gold underline and brand-coloured subtitle of a home section. */
export default function SectionHeading({
  title,
  subtitle,
}: SectionHeadingProps) {
  return (
    <div>
      <h2 className="text-3xl leading-tight text-balance md:text-4xl">
        {title}
      </h2>
      <div className="mt-3 h-1 w-12 rounded-full bg-[var(--accent-warm)]" />
      {subtitle && (
        <p className="mt-2 text-lg font-normal text-[var(--brand)]">
          {subtitle}
        </p>
      )}
    </div>
  );
}
