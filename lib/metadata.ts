import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { alt, size } from "@/app/opengraph-image";
import { locales } from "@/i18n/config";

export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://tactical.fabian-kleine.dev");
export const siteName = "Fabian Kleine";

/** a page's own `openGraph` drops the image file its parent segment inherits, so pages name it themselves */
const defaultImage = { url: "/opengraph-image", alt, ...size };

const ogLocales = { en: "en_US", de: "de_DE" } as const;

interface PageMetadata {
    title: string;
    description?: string;
    /** the page's path, e.g. `/projects/portfolio` */
    path: string;
    /** share image; defaults to the site's generated one (app/opengraph-image.tsx) */
    image?: { url: string; alt: string };
    type?: "website" | "article";
}

/**
 * Title, description, canonical URL and the Open Graph and Twitter tags of a page.
 * A page's `openGraph` replaces its parent's as a whole, so every page builds all of it here.
 */
export async function pageMetadata({ title, description, path, image = defaultImage, type = "website" }: PageMetadata): Promise<Metadata> {
    const locale = await getLocale();
    const images = [image];
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: {
            type,
            siteName,
            title,
            description,
            url: path,
            locale: ogLocales[locale],
            alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocales[l]),
            images,
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images,
        },
    };
}
