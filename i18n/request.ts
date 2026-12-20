import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { routing } from "./routing";

export default getRequestConfig(async ({ locale: overrideLocale }) => {
  const requestedLocale = overrideLocale ?? (await rootParams.locale());
  const locale = hasLocale(routing.locales, requestedLocale)
    ? requestedLocale
    : routing.defaultLocale;

  const [{ default: about }, { default: common }] = await Promise.all([
    import(`./locales/${locale}/about.json`),
    import(`./locales/${locale}/common.json`),
  ]);

  // Plate documents are content and cannot be parsed as ICU messages.
  return {
    locale,
    messages: {
      about: {
        hero: about.hero,
        about: about.about,
        education: about.education,
      },
      common,
    },
  };
});
