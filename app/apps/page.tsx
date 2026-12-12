import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Apps");
    const tm = await getTranslations("Metadata");
    return pageMetadata({ title: tm("projectTitle", { title: t("title") }), path: "/apps" });
}

/** the overview of all apps; left blank for now, the nav flyout lists them */
export default async function Apps() {
    const t = await getTranslations("Apps");
    return (
        <section aria-labelledby="apps-title">
            <h1 id="apps-title" className="sr-only">{t("title")}</h1>
        </section>
    );
}
