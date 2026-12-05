import { getMessages, getTranslations } from "next-intl/server";
import { config, type Award, type Certificate } from "@/config";
import { getProjects, usesTech } from "@/lib/projects";
import type messages from "@/i18n/messages/en.json";

type AwardId = keyof typeof messages.Awards.items;

export interface AwardDetails extends Award {
    unit: string;
    summary: string;
    caption: string;
    stats: { value: number; label: string }[];
    certificates: Certificate[];
    partners: { name: string; icon: string }[];
    /** professional work from messages first, then the portfolio projects built with this tech */
    projects: { title: string; slug?: string }[];
}

/** everything the award details dialog shows, resolved on the server */
export async function getAwards(): Promise<AwardDetails[]> {
    const t = await getTranslations("Home.awards");
    const ti = await getTranslations("Awards.items");
    const items = (await getMessages()).Awards.items;
    const all = await getProjects();

    return config.awards.map((award) => {
        const id = award.id as AwardId;
        const item = items[id];
        const projects = all.filter((p) => usesTech(p, award.tech) && !(p.slug && award.excludeProjects?.includes(p.slug)));
        const certificates = award.certificateIssuer ? config.certificates.filter((c) => c.issuer === award.certificateIssuer) : [];
        const partners = [...projects.flatMap((p) => p.techs ?? []), ...(award.extraPartners ?? [])].filter(
            (tech, i, list) =>
                tech.icon !== award.tech &&
                !award.excludePartners?.includes(tech.icon) &&
                list.findIndex((other) => other.icon === tech.icon) === i,
        );
        const work = "work" in item ? item.work.map((title) => ({ title })) : [];
        const base = { ...award, unit: ti(`${id}.unit`), summary: ti(`${id}.summary`), certificates, partners, projects: [...work, ...projects] };

        if (certificates.length > 0) {
            const track = (name: string) => certificates.filter((c) => c.name.includes(name)).length;
            return {
                ...base,
                caption: t("certificationsCaption", { count: certificates.length }),
                stats: [
                    { value: certificates.length, label: t("certifications") },
                    { value: track("Backend"), label: t("backend") },
                    { value: track("Frontend"), label: t("frontend") },
                ],
            };
        }

        return {
            ...base,
            caption: t("projectsCaption", { count: projects.length }),
            stats: [
                { value: projects.length, label: t("projects") },
                { value: projects.filter((p) => p.demo).length, label: t("liveDemos") },
                { value: projects.filter((p) => p.github).length, label: t("openSource") },
            ],
        };
    });
}
