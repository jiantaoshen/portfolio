import * as rootParams from "next/root-params";

import {hasLocale} from "next-intl";

import {getRequestConfig} from "next-intl/server";

import {routing} from "./routing";


export default getRequestConfig(async ({locale: overrideLocale}) => {
    const paramLocale = await rootParams.locale();
    const requestedLocale = overrideLocale ?? paramLocale;

    const locale =
      requestedLocale && hasLocale(routing.locales, requestedLocale)
        ? requestedLocale
        : routing.defaultLocale;


    const [about, common, dashboard] =
      await Promise.all([
        import(
          `./locales/${locale}/about.json`
        ),

        import(
          `./locales/${locale}/common.json`
        ),
        
        import(
          `./locales/${locale}/dashboard.json`
        ),
      ]);


    return {
      locale,

      messages: {
        // Project documents are content, not ICU translation messages. Keep the
        // rich-text values out of the global client message payload.
        about: {
          hero: about.default.hero,
          about: about.default.about,
          education: about.default.education,
        },

        common: common.default,


        dashboard: dashboard.default,
      },
    };
  },
);
