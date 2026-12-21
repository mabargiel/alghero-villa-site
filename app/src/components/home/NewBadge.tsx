import { getTranslations } from "next-intl/server";

export default async function NewBadge({
  className = "",
}: Readonly<{ className?: string }>) {
  const t = await getTranslations("home");
  return (
    <span
      className={`inline-flex rounded-md bg-[var(--brand)] px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] text-white uppercase ${className}`}
    >
      {t("newBadge")}
    </span>
  );
}
