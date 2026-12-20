# Portfolio trade-offs

[Back to the README](../README.md)

## What belongs on the portfolio?

I want visitors to see what I build, which technologies I use and where to find more detail. Earlier versions had a bilingual technical blog and separate case studies. A project change could mean updating a README, a case study and a blog post across two languages.

I removed the blog and separate case studies. Each project can now have a short technical overview covering the problem, decisions and trade-offs. The live demo shows the result, GitHub holds source code and development history, and I use LinkedIn for professional writing. Readers may need to follow a link for implementation details.

## Why use JSON and a local dashboard?

One person maintains a small CV and a few projects. The dashboard saves translated text separately and shares stable fields such as dates and links across languages. Git gives me a reviewable history without a database or hosted CMS.

The cost is a local editing setup and a deployment for every published change. Concurrent edits can cause merge conflicts, especially in Plate's rich-text JSON. A hosted CMS would make more sense if several people needed to edit and publish from a browser.

## Why Next.js?

I chose Next.js because I want to keep working with it. The App Router lets me render public content on the server and keep the interactive editor on its own route. Only the dashboard loads the editor translations.

My earlier Astro implementation performed better in mobile Lighthouse tests. These figures come from earlier builds of this portfolio. They are historical measurements, not a benchmark of the current deployment or the frameworks in general.

| Mobile Lighthouse metric | Astro | Next.js (React) |
| --- | ---: | ---: |
| First Contentful Paint | 0.8 s | 1.2 s |
| Largest Contentful Paint | 0.8 s | 1.5 s |
| Total Blocking Time | 0 ms | 270 ms |
| Cumulative Layout Shift | 0 | 0 |
| Speed Index | 0.8 s | 1.9 s |

## How is the UI shared?

I use shadcn/ui for controls, Tailwind CSS for layout and CSS variables for recurring sizes and colors. Media queries adjust selected values on larger screens. This keeps typography and spacing consistent, but a change to a shared variable can affect several components. I keep one-off styles close to the component that uses them.
