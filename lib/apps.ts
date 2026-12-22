import type { MDXComponents } from "mdx/types";
import { getLocale } from "next-intl/server";
import { config } from "@/config";
import { locales, type Locale } from "@/i18n/config";
import type { AppColor, AppMetaData } from "@/types";

/** an app's color as a site token, so it keeps its contrast in light and dark mode (the stack section's level colors) */
export const appColors: Record<AppColor, string> = {
    green: "var(--level-1)",
    pink: "var(--level-2)",
    indigo: "var(--level-3)",
    orange: "var(--level-4)",
    turquoise: "var(--turquoise)",
};

type AppModule = { default: React.ComponentType<{ components?: MDXComponents }>; metadata: AppMetaData };

/**
 * Loads `apps/<locale>/<slug>.mdx`. An app written up in only one language
 * falls back to that language; `locale` on the result says which one was loaded.
 */
export async function loadApp(slug: string, locale: Locale) {
    for (const candidate of [locale, ...locales.filter((l) => l !== locale)]) {
        try {
            const app = await import(`@/apps/${candidate}/${slug}.mdx`) as AppModule;
            return { ...app, locale: candidate };
        } catch {
            // not written in this language
        }
    }
    return null;
}

/** an app's metadata plus `route`, its file name and the slug of its page under /apps */
export type App = AppMetaData & { route: string };

export async function getApps(slugs: string[] = config.apps.appsSlugs): Promise<App[]> {
    const locale = await getLocale();
    return Promise.all(
        slugs.map(async (slug) => {
            const app = await loadApp(slug, locale);
            if (!app) throw new Error(`App "${slug}" from config.ts has no MDX file in apps/`);
            return { ...app.metadata, route: slug };
        })
    );
}
