# Jiantao.dev

[English](https://jiantao.dev/en) · [Svenska](https://jiantao.dev/sv)

My portfolio presents my work, skills and education in English and Swedish. Visitors can browse project screenshots, open live demos and read technical overviews. I edit both languages in a local dashboard and publish through Git and Vercel.

Built with Next.js, TypeScript, next-intl, Tailwind CSS, shadcn/ui and Plate.

## Run locally

Use Node.js 24 to match [CI](.github/workflows/ci.yml).

```bash
npm ci
npm run dev
```

| Page | English | Swedish |
| --- | --- | --- |
| Portfolio | [/en](http://localhost:3000/en) | [/sv](http://localhost:3000/sv) |
| Dashboard | [/en/dashboard](http://localhost:3000/en/dashboard) | [/sv/dashboard](http://localhost:3000/sv/dashboard) |

## Edit and publish

1. Open the local dashboard, select a content language and edit the CV or a project. Use Plate to add an optional technical overview.
2. Save each language you edit. Dates, links, screenshots and technology lists are shared. Uploads create WebP files in `public/projects/` immediately.
3. Preview both languages. Review the Git diff, commit the changed JSON and images, then push to the branch Vercel uses for production.

**On Vercel**, the dashboard runs as a demo. Edits stay in the current tab, uploads are disabled, and refreshing or resetting restores the published content.

## Project structure

| Location | Responsibility |
| --- | --- |
| `app/[locale]/(portfolio)/` | Home page and read-only project overviews at `/{locale}/projects/{id}` |
| `app/[locale]/(career)/dashboard/` | Editor, demo mode and dashboard-only translations |
| [i18n/locales](i18n/locales) | CV and project text in `about.json`, interface labels in `common.json` and `dashboard.json` |
| [i18n/shared](i18n/shared) | Project and skill data shared by both languages |
| [server](server) and [app/api/local](app/api/local) | Content loading, local saves and image uploads |
| [components](components) and [app/globals.css](app/globals.css) | Shared UI, responsive styles and document rendering |

[Page metadata](lib/site-metadata.ts) and the [sitemap](app/sitemap.ts) link the available translations of each public page. A project appears in the sitemap only for languages with a written overview.

## Trade-offs

- **JSON and Git** keep a single author's edits easy to review and revert. Publishing requires a deployment.
- **Short project overviews** reduce duplicate writing across two languages. Detailed implementation notes live in the project repositories.
- **Next.js** gives me practice with the stack I plan to use. My earlier Astro version loaded faster in mobile Lighthouse tests.

[Read the design decisions and historical Lighthouse results](document/trade-offs.md).

## Checks

Run `npm run lint`, `npm run typecheck` and `npm run build` before publishing. Use `npm run start` after building to try the production version locally.
