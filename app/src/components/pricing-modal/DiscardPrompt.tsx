"use client";

import { useTranslations } from "next-intl";

type DiscardPromptProps = Readonly<{
  onKeep: () => void;
  onDiscard: () => void;
}>;

/** Asks before closing the modal over a half-filled contact form. */
export default function DiscardPrompt({
  onKeep,
  onDiscard,
}: DiscardPromptProps) {
  const t = useTranslations("pricing");
  return (
    <div className="absolute inset-0 z-10">
      <button
        type="button"
        aria-label={t("closeDirtyKeep")}
        onClick={onKeep}
        className="absolute inset-0 cursor-default bg-black/40"
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-5">
        <div className="pointer-events-auto w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
          <p className="text-sm text-[var(--foreground)]">
            {t("closeDirtyPrompt")}
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onKeep}
              className="rounded-xl border border-[var(--surface-strong)] bg-white px-4 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface)]"
            >
              {t("closeDirtyKeep")}
            </button>
            <button
              type="button"
              onClick={onDiscard}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              {t("closeDirtyDiscard")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
