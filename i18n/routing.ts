import {defineRouting} from "next-intl/routing";

export const routing =
  defineRouting({
    locales: [
      "en",
      "sv",
    ],

    defaultLocale: "sv",
  });


export type Locale =
  (typeof routing.locales)[number];