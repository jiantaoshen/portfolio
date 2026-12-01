import en from "../i18n/locales/en/about.json"
import sv from "../i18n/locales/sv/about.json"
import type { AboutByLocale } from "../lib/types"

// These JSON files remain the source of truth for the public About/CV content.
export function getAboutContent(): AboutByLocale {
  return { en, sv} as AboutByLocale
}
