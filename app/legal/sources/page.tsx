import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/metadata";
import { bezels, packages, tools, vendored, type Source } from "@/lib/sources";
import { TypographyH1, TypographyH2, TypographyLink, TypographyList, TypographyP } from "@/components/blog/typography";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Legal");
    return pageMetadata({ title: t("metaTitle", { title: t("sources") }), path: "/legal/sources" });
}

export default async function SourcesPage() {
    const t = await getTranslations("Sources");

    const list = (sources: Source[]) => (
        <TypographyList>
            {sources.map((source) => (
                <li key={source.name}>
                    <TypographyLink href={source.href}>{source.name}</TypographyLink>
                    {source.license && <span className="text-muted-foreground"> · {source.license}</span>}
                    {source.note && <span className="block text-[15px] leading-[1.47] text-muted-foreground">{t(`notes.${source.note}`)}</span>}
                </li>
            ))}
        </TypographyList>
    );

    return (
        <>
            <TypographyH1>{t("title")}</TypographyH1>
            <TypographyP>{t("intro")}</TypographyP>

            <TypographyH2>{t("bezels.title")}</TypographyH2>
            <TypographyP>{t("bezels.text")}</TypographyP>
            {list(bezels)}

            <TypographyH2>{t("packages.title")}</TypographyH2>
            <TypographyP>{t("packages.text")}</TypographyP>
            {list(packages)}

            <TypographyH2>{t("vendored.title")}</TypographyH2>
            <TypographyP>{t("vendored.text")}</TypographyP>
            {list(vendored)}

            <TypographyH2>{t("tools.title")}</TypographyH2>
            <TypographyP>{t("tools.text")}</TypographyP>
            {list(tools)}
        </>
    );
}
