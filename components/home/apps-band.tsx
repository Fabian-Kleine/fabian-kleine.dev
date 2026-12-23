import { getTranslations } from "next-intl/server";

import { AppsShowcase } from "@/components/home/apps-showcase";
import { ChevronLink } from "@/components/chevron-link";
import { Section } from "@/components/section";
import { appColors, getApps } from "@/lib/apps";

/**
 * The homepage's apps band, before Contact: the story behind the apps as the headline, then every app of
 * `config.apps.appsSlugs` in turn on a MacBook, its icon row, details and specs beside it (see AppsShowcase).
 */
export async function AppsBand() {
    const apps = await getApps();
    if (apps.length === 0) return null;
    const t = await getTranslations("Home.apps");
    const tPage = await getTranslations("AppPage");

    return (
        <Section id="apps" surface title={t("title")} lead={t("lead")} action={<ChevronLink href="/apps">{tPage("back")}</ChevronLink>} className="overflow-x-clip">
            <AppsShowcase apps={apps.map(({ route, title, description, icon, img, download, platform, language, version, vibeCoded, color }) => ({ route, title, description, icon, img, download, platform, language, version, vibeCoded, accent: appColors[color] }))} />
        </Section>
    );
}
