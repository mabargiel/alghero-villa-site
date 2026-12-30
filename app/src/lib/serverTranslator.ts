import { createTranslator } from "next-intl";

type Messages = typeof import("../../messages/en.json");

function translatorFor(locale: string, messages: Messages) {
  return createTranslator({ locale, messages });
}

/** A typed translator over the whole message tree, for route handlers. */
export type Translator = ReturnType<typeof translatorFor>;

export async function loadTranslator(locale: string): Promise<Translator> {
  const messages: Messages = (await import(`../../messages/${locale}.json`))
    .default;
  return translatorFor(locale, messages);
}
