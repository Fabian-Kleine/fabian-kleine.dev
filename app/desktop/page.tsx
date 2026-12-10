import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Desktop } from "@/components/desktop/desktop";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Desktop");
    const tm = await getTranslations("Metadata");
    return pageMetadata({ title: tm("projectTitle", { title: t("title") }), description: t("description"), path: "/desktop" });
}

/** the portfolio on a Mac-style desktop, built from swiftcn and GlassyUI (components/desktop) */
export default function DesktopPage() {
    return <Desktop />;
}
