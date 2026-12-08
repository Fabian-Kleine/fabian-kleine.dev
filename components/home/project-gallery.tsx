import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ChevronLink } from "@/components/chevron-link";
import { DeviceFrame } from "@/components/home/device-frame";
import { HighlightsGallery, type HighlightSlide } from "@/components/home/highlights-gallery";
import { config } from "@/config";
import { defaultShowcases, devices, type ShowcaseLayout } from "@/lib/devices";
import { cn } from "@/lib/utils";
import type { ProjectMetaData } from "@/types";

/** "Learn more." style sentence: capitalized, with a closing period */
const sentence = (text: string) => {
    const trimmed = text.trim();
    const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
};

// Apple tagline size (21px / 600) from sm up, with a little more leading since captions wrap
const caption = "max-w-[34rem] text-[17px] leading-[1.42] font-semibold tracking-[-0.01em] text-pretty sm:text-[21px] sm:leading-[1.29] sm:tracking-[0.011em]";

/**
 * The closing slide's two landscape phones, each showing a random project from the rest of the portfolio:
 * one turned around at the upper left with its text below, one at the lower right with its text above,
 * both running off the card's edges and overlapping in the middle.
 */
const phones = [
    {
        device: devices["iphone-pro"],
        flip: true,
        phone: "absolute top-[4%] -left-[12%] z-10 block w-[78%] sm:top-[9%] sm:-left-[7%] sm:w-[56%] md:w-[60%]",
        text: "top-[60%] left-6 max-w-[28%] text-left sm:top-auto sm:bottom-[7%] sm:left-12 sm:max-w-[34%]",
    },
    {
        device: devices.iphone,
        flip: false,
        phone: "absolute -right-[12%] -bottom-[10%] block w-[78%] sm:-right-[7%] sm:-bottom-[5%] sm:w-[56%] md:w-[60%]",
        text: "top-[24%] right-6 max-w-[28%] items-end text-right sm:top-[6%] sm:right-12 sm:max-w-[34%]",
    },
];

/** `count` distinct items in random order; the homepage renders per request, so each visit can show others */
function pickRandom<T>(items: T[], count: number) {
    const pool = [...items];
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, count);
}

// centered above or below the device, left aligned beside it (side by side from md up)
const align: Record<ShowcaseLayout, { text: string; links: string }> = {
    top: { text: "items-center text-center", links: "justify-center" },
    bottom: { text: "items-center text-center", links: "justify-center" },
    side: { text: "items-center text-center md:items-start md:text-left", links: "justify-center md:justify-start" },
};

/**
 * The featured projects as an Apple "Highlights" gallery, with the rest of the portfolio as the closing
 * slide. `projects` come in the order of `config.projects.featuredProjectsSlugs`, which also keys the
 * device and layout of each one in `config.projects.showcase`.
 */
export async function ProjectGallery({ projects, more }: { projects: ProjectMetaData[]; more: ProjectMetaData[] }) {
    const t = await getTranslations("Home.projects");
    const tp = await getTranslations("Project");

    const slides: HighlightSlide[] = projects.map((project, i) => {
        const showcase = config.projects.showcase[config.projects.featuredProjectsSlugs[i]] ?? defaultShowcases[i % defaultShowcases.length];
        const { text, links } = align[showcase.layout];
        return {
            id: project.title,
            dotLabel: t("show", { title: project.title }),
            media: { title: project.title, img: project.img, video: project.video },
            device: devices[showcase.device],
            layout: showcase.layout,
            caption: (
                <div className={cn("flex flex-col gap-3", text)}>
                    <div className={caption}>
                        <h3 className="inline">{project.title}.</h3>{" "}
                        <span className="text-muted-foreground">{sentence(project.description)}</span>
                    </div>
                    {/* projects without a write-up link to their demo or source only */}
                    <div className={cn("flex flex-wrap gap-x-6 gap-y-1 text-[17px]", links)}>
                        {project.slug && <ChevronLink href={`/projects/${project.slug}`}>{tp("learnMore")}</ChevronLink>}
                        {project.demo && <ChevronLink href={project.demo} external>{tp("liveDemo")}</ChevronLink>}
                        {project.github && <ChevronLink href={project.github} external>{tp("sourceCode")}</ChevronLink>}
                    </div>
                </div>
            ),
        };
    });

    if (more.length > 0) {
        slides.push({
            id: "more",
            dotLabel: t("show", { title: t("moreTitle") }),
            layout: "top",
            caption: (
                <div className={cn("flex flex-col gap-3", align.top.text)}>
                    <div className={caption}>
                        <h3 className="inline">{t("moreTitle")}</h3>{" "}
                        <span className="text-muted-foreground">{t("moreText", { count: more.length })}</span>
                    </div>
                    <ChevronLink href="/projects" className="text-[17px]">{t("moreCta")}</ChevronLink>
                </div>
            ),
            panel: (
                <ul>
                    {pickRandom(more, phones.length).map((project, i) => {
                        const { device, flip, phone, text } = phones[i];
                        // projects without a write-up open their demo or source instead
                        const href = project.slug ? `/projects/${project.slug}` : project.demo ?? project.github;
                        const external = !!href && !project.slug && { target: "_blank", rel: "noopener noreferrer" };
                        const screen = (
                            <DeviceFrame device={device} flip={flip} sizes="(min-width: 768px) 620px, 78vw">
                                <Image src={project.img} alt="" fill sizes="(min-width: 768px) 620px, 78vw" className="object-cover object-top" />
                            </DeviceFrame>
                        );
                        return (
                            <li key={project.title}>
                                {href ? (
                                    // the title below carries the same link for keyboard and screen readers
                                    <Link href={href} tabIndex={-1} aria-hidden="true" {...external} className={phone}>
                                        {screen}
                                    </Link>
                                ) : (
                                    <div className={phone}>{screen}</div>
                                )}
                                <div className={cn("absolute z-20 flex flex-col gap-1", text)}>
                                    {href ? (
                                        <Link href={href} {...external} className="text-[15px] leading-[1.25] font-semibold underline-offset-4 outline-none hover:underline focus-visible:focus-ring md:text-[19px]">
                                            {project.title}
                                        </Link>
                                    ) : (
                                        <span className="text-[15px] leading-[1.25] font-semibold md:text-[19px]">{project.title}</span>
                                    )}
                                    <span className="hidden text-[15px] leading-[1.35] text-muted-foreground text-pretty md:block">{sentence(project.description)}</span>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            ),
        });
    }

    return (
        <HighlightsGallery
            slides={slides}
            label={t("title")}
            labels={{ nav: t("nav"), play: t("play"), pause: t("pause"), replay: t("replay") }}
        />
    );
}
