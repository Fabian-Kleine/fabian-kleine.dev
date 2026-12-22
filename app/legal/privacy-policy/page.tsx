import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/metadata";
import En from "./en.mdx";
import De from "./de.mdx";

const content = { en: En, de: De };

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Legal");
    return pageMetadata({ title: t("metaTitle", { title: t("privacyPolicy") }), path: "/legal/privacy-policy" });
}

export default async function PrivacyPolicy() {
    const Content = content[await getLocale()];
    return <Content />;
}
