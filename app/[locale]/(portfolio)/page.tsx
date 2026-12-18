import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { routing, type Locale } from "@/i18n/routing";
import Intro from "@/app/[locale]/(portfolio)/_sections/Intro";
import Skills from "@/app/[locale]/(portfolio)/_sections/Skills";
import Projects from "@/app/[locale]/(portfolio)/_sections/Projects";
import Education from "@/app/[locale]/(portfolio)/_sections/Education";

interface HomePageProps {
  params: Promise<{locale: string;}>;
}

export async function generateMetadata({params}: HomePageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const about = await getTranslations({locale, namespace: "about"});
  const title = "Jiantao Shen | Fullstack Developer";
  const description = about("about.description");
  const image = {
    url: "/share-preview.png",
    width: 1200,
    height: 630,
    type: "image/png",
    alt: "Jiantao Shen - Fullstack Developer",
  };

  return {
    metadataBase: new URL("https://jiantao.dev"),
    title,
    description,
    openGraph: {
      type: "website",
      url: `/${locale}`,
      siteName: "Jiantao.dev",
      locale: locale === "sv" ? "sv_SE" : "en_US",
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const currentLocale = locale as Locale;

  return (
      <div className="mx-auto container grid grid-cols-1 items-start lg:grid-cols-[minmax(0,2.15fr)_minmax(18rem,0.85fr)]">
        <div>
          <Intro locale={currentLocale} />
          <Projects locale={currentLocale} />
        </div>

        <div className="lg:border-l-4 border-accent/50">
          <Skills locale={currentLocale} />
          <Education locale={currentLocale} />
        </div>
      </div>
  );
}
