/** White logo painted through a mask, so its colour and shadow come from CSS. */
export default function LogoMark({
  className = "",
}: Readonly<{ className?: string }>) {
  return (
    <span
      aria-hidden="true"
      className={`block aspect-[293/156] bg-[var(--nav-logo-bg)] ${className}`}
      style={{
        mask: "url(/logo.svg) center / contain no-repeat",
        WebkitMask: "url(/logo.svg) center / contain no-repeat",
      }}
    />
  );
}
