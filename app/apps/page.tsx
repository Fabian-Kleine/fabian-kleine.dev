import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { APP_SLOTS, AppsHero, CHICLET_SLOTS, type Chiclet } from "@/components/app/apps-hero";
import { VibeCoded } from "@/components/app/vibe-coded";
import { ChevronLink } from "@/components/chevron-link";
import { container } from "@/components/section";
import { config } from "@/config";
import { getApps } from "@/lib/apps";
import { appIcon } from "@/lib/expertise";
import { pageMetadata } from "@/lib/metadata";
import { getAllTech } from "@/lib/projects";
import { TechIcon } from "@/components/tech-icon";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Apps");
    const tm = await getTranslations("Metadata");
    return pageMetadata({ title: tm("projectTitle", { title: t("title") }), description: t("description"), path: "/apps" });
}

/** the hero's icon wall: the real apps in the middle, the stack's techs as app icons (as on the expertise wall) around them */
function chiclets(apps: { icon: string }[]): Chiclet[] {
    const card = config.specialties.find((s) => s.card.kind === "apps")?.card;
    const white = card?.kind === "apps" ? (card.white ?? []) : [];
    // every third colored tile is one flat color, the rest gradients
    const techs = getAllTech().map((tech, i) => appIcon(tech, white.includes(tech.icon) ? "white" : i % 3 === 1 ? "flat" : "gradient"));
    const wall: Chiclet[] = [];
    let next = 0;
    for (let i = 0; i < CHICLET_SLOTS.length; i++) {
        const app = apps[APP_SLOTS.indexOf(i)];
        wall.push(app ? { app } : { tech: techs[next++ % techs.length] });
    }
    return wall;
}

/** the overview of all apps, like the App Store page's intro and the service lists on Apple's pages */
export default async function Apps() {
    const t = await getTranslations("Apps");
    const apps = await getApps();

    return (
        <>
            <AppsHero chiclets={chiclets(apps)} title={t("title")} headline={t("headline")} intro={t("intro")} />

            <section aria-labelledby="apps-list-title" className="pb-[clamp(4.5rem,11vw,8rem)]">
                <div className={cn(container, "max-w-[1060px]")}>
                    <h2 id="apps-list-title" data-reveal className="mx-auto mb-[clamp(3rem,7vw,5rem)] max-w-3xl text-center type-headline text-balance">
                        {t("listTitle")}
                    </h2>
                    <ul className="grid gap-x-12 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                        {apps.map((app, i) => (
                            <li key={app.route} data-reveal data-reveal-delay={(i % 3) * 90} className="flex flex-col items-start">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={app.icon} alt="" className="size-10" />
                                <h3 className="mt-3 font-heading text-2xl leading-tight font-semibold">{app.title}</h3>
                                <p className="mt-3 text-muted-foreground text-pretty">{app.description}</p>
                                {/* where it runs and what it is written in: one-color brand logos beside their names, like the App Store's info row */}
                                <dl className="mt-4 flex gap-5">
                                    {[
                                        { term: t("platform"), name: t("os", { os: app.os }), icon: app.os === "macos" ? "apple" : "windows" },
                                        { term: t("language"), name: app.language.name, icon: app.language.icon },
                                    ].map(({ term, name, icon }) => (
                                        <div key={term}>
                                            <dt className="sr-only">{term}</dt>
                                            <dd className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <TechIcon name="" icon={icon} size={16} mono />
                                                {name}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                                {app.vibeCoded && <p className="mt-3 text-xs"><VibeCoded side="top" /></p>}
                                <ChevronLink href={`/apps/${app.route}`} className="mt-4">
                                    {t("learnMore")}
                                    <span className="sr-only"> {t("about", { title: app.title })}</span>
                                </ChevronLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </>
    );
}
