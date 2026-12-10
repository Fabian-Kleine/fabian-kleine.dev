import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowUpRightIcon, CaretLeftIcon, CaretRightIcon, CheckCircleIcon, GithubLogoIcon, InfoIcon } from "@phosphor-icons/react/ssr";

import ImageVideo from "@/components/blog/image-video";
import { TypographyH2, TypographyH3, TypographyH4 } from "@/components/blog/typography";
import { ChevronLink } from "@/components/chevron-link";
import { FeatureViewer } from "@/components/project/feature-viewer";
import { StoryHeading } from "@/components/project/story-heading";
import { container } from "@/components/section";
import { StatusBadge } from "@/components/status-badge";
import { TechIcon } from "@/components/tech-icon";
import { Button } from "@/components/ui/button";
import { config } from "@/config";
import { projectStatus } from "@/lib/project-status";
import { pageMetadata } from "@/lib/metadata";
import { getProjects, loadProject } from "@/lib/projects";
import { cn, shortUrl } from "@/lib/utils";

// on large screens the tech specs and the write-up share these columns: labels and the story heading
// on the left, values and the text on the right, which keeps the text at a readable measure
const storyColumns = "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-x-12";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const locale = await getLocale();
    const project = await loadProject(slug, locale);
    if (!project) notFound();
    const { default: Post, metadata } = project;
    // only written in the other language
    const fallback = project.locale !== locale;
    const t = await getTranslations("ProjectPage");
    const tp = await getTranslations("Project");

    const slugs = config.projects.projectsSlugs;
    const nextSlug = slugs[(slugs.indexOf(slug) + 1) % slugs.length];
    const [nextProject] = await getProjects([nextSlug]);
    const techs = metadata.techs ?? [];
    const status = projectStatus(metadata);

    const specs = [
        { label: t("status"), value: <StatusBadge status={status}>{tp(status)}</StatusBadge> },
        metadata.demo && { label: t("demo"), value: <ChevronLink href={metadata.demo} external className="wrap-anywhere">{shortUrl(metadata.demo)}</ChevronLink> },
        metadata.github && { label: t("source"), value: <ChevronLink href={metadata.github} external className="wrap-anywhere">{shortUrl(metadata.github)}</ChevronLink> },
        techs.length > 0 && {
            label: t("builtWith"),
            value: (
                <ul className="flex flex-wrap gap-x-5 gap-y-2.5">
                    {techs.map((tech) => (
                        <li key={tech.icon} className="flex items-center gap-2">
                            <TechIcon name="" icon={tech.icon} size={18} />
                            {tech.name}
                        </li>
                    ))}
                </ul>
            ),
        },
    ].filter((row) => !!row);

    return (
        <>
            {/* ================= LOCAL NAV (Apple product sub-nav) ================= */}
            <nav aria-label={metadata.title} className="glass sticky top-11 z-30 border-b border-foreground/8">
                <div className={cn(container, "flex h-13 items-center justify-between gap-4")}>
                    <div className="flex min-w-0 items-center gap-3">
                        <Link href="/projects" className="flex items-center text-muted-foreground hover:text-foreground" aria-label={t("back")}>
                            <CaretLeftIcon weight="bold" className="size-5" />
                        </Link>
                        <span className="truncate text-[21px] font-semibold tracking-[0.011em]">{metadata.title}</span>
                    </div>
                    {(metadata.demo || metadata.github) && (
                        <Button asChild size="sm" className="px-3.5 text-xs">
                            <a href={metadata.demo ?? metadata.github} target="_blank" rel="noopener noreferrer">
                                {metadata.demo ? tp("liveDemo") : tp("sourceCode")}
                            </a>
                        </Button>
                    )}
                </div>
            </nav>

            {fallback && (
                <div className={cn(container, "pt-6")}>
                    <p role="note" aria-label={t("languageLabel")} className="flex items-center justify-center gap-2 rounded-card bg-surface px-4 py-3 text-center text-sm text-muted-foreground">
                        <InfoIcon className="size-4 flex-none" />
                        {t("languageFallback", { language: project.locale })}
                    </p>
                </div>
            )}

            {/* ================= HERO ================= */}
            <section aria-labelledby="project-title" className="pt-[clamp(3rem,8vw,5.5rem)]">
                <div className={cn(container, "flex flex-col items-center text-center")}>
                    <h1 id="project-title" lang={project.locale} className="hero-in type-hero text-balance">{metadata.title}</h1>
                    <p lang={project.locale} className="hero-in mt-5 max-w-2xl type-lead text-muted-foreground text-pretty first-letter:uppercase" style={{ "--hero-delay": 120 } as React.CSSProperties}>
                        {metadata.description}
                    </p>
                    {(metadata.demo || metadata.github) && (
                        <div className="hero-in mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4" style={{ "--hero-delay": 240 } as React.CSSProperties}>
                            {metadata.demo && (
                                <Button asChild size="xl">
                                    <a href={metadata.demo} target="_blank" rel="noopener noreferrer">
                                        {t("liveDemo")}
                                        <ArrowUpRightIcon weight="bold" data-icon="inline-end" />
                                    </a>
                                </Button>
                            )}
                            {metadata.github && (
                                metadata.demo ? (
                                    <ChevronLink href={metadata.github} external className="text-[17px]">{t("viewCode")}</ChevronLink>
                                ) : (
                                    <Button asChild size="xl">
                                        <a href={metadata.github} target="_blank" rel="noopener noreferrer">
                                            <GithubLogoIcon data-icon="inline-start" />
                                            {t("viewCode")}
                                        </a>
                                    </Button>
                                )
                            )}
                        </div>
                    )}
                </div>
                <div className={cn(container, "hero-in mt-[clamp(3rem,7vw,4.5rem)] max-w-[1100px]")} style={{ "--hero-delay": 360 } as React.CSSProperties}>
                    <div className="overflow-hidden rounded-card shadow-product ring-1 ring-foreground/10 sm:rounded-tile">
                        <ImageVideo title={metadata.title} img={metadata.img} video={metadata.video} />
                    </div>
                </div>
            </section>

            {/* ================= HIGHLIGHTS ================= */}
            <section aria-labelledby="highlights-title" className="mt-[clamp(4.5rem,11vw,8rem)] bg-surface py-[clamp(4.5rem,11vw,8rem)]">
                <div className={container}>
                    <header data-reveal className="mb-[clamp(2.5rem,6vw,4rem)] flex flex-col gap-3">
                        <p className="type-eyebrow text-muted-foreground">{t("highlightsEyebrow")}</p>
                        <h2 id="highlights-title" className="type-headline">{t("highlightsTitle")}</h2>
                    </header>
                    {metadata.features?.length ? (
                        <div lang={project.locale}>
                            <FeatureViewer
                                start={metadata.featuresStart ?? { img: metadata.img }}
                                title={metadata.title}
                                features={metadata.features}
                                labels={{ group: t("features"), close: t("featureClose"), previous: t("featurePrevious"), next: t("featureNext"), soon: t("featureSoon"), play: t("featurePlay"), replay: t("featureReplay"), loading: t("featureLoading") }}
                            />
                        </div>
                    ) : (
                        <ul lang={project.locale} className="grid gap-4 sm:grid-cols-2">
                            {metadata.bullets.map((bullet, i) => (
                                <li key={bullet} data-reveal data-reveal-delay={(i % 2) * 90} className="flex gap-4 rounded-card bg-card p-6 ring-1 ring-foreground/5 sm:p-7 sm:last:odd:col-span-2">
                                    <CheckCircleIcon className="mt-0.5 size-6 flex-none text-foreground" />
                                    <span className="text-[17px] leading-[1.47] first-letter:uppercase">{bullet}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>

            {/* ================= TECH SPECS ================= */}
            <section aria-labelledby="specs-title" className="py-[clamp(4.5rem,11vw,8rem)]">
                <div className={container}>
                    <h2 id="specs-title" data-reveal className="mb-8 type-headline">{t("specs")}</h2>
                    <dl data-reveal className="border-t">
                        {specs.map((row) => (
                            <div key={row.label} className={cn("grid gap-2 border-b py-6 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6", storyColumns)}>
                                <dt className="text-[17px] font-semibold">{row.label}</dt>
                                <dd className="text-[17px]">{row.value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* ================= STORY ================= */}
            {/* hidden for projects without a write-up below their metadata */}
            <section aria-labelledby="story-title" className="pb-[clamp(4.5rem,11vw,8rem)] has-[.story:empty]:hidden">
                <div className={container}>
                    <div className={cn("grid border-t pt-[clamp(3rem,7vw,5rem)]", storyColumns)}>
                        {/* beside the text on large screens, where it stays in view while the write-up scrolls */}
                        <header className="mb-4 flex flex-col gap-3 lg:sticky lg:top-32 lg:mb-0 lg:self-start">
                            <p className="type-eyebrow text-muted-foreground">{t("storyEyebrow")}</p>
                            <StoryHeading id="story-title" title={t("storyTitle")} article="story" />
                        </header>
                        <article id="story" lang={project.locale} className="story min-w-0">
                            {/* the page already has its h1, so write-up headings move one level down */}
                            <Post components={{ h1: TypographyH2, h2: TypographyH3, h3: TypographyH4 }} />
                        </article>
                    </div>
                </div>
            </section>

            {/* ================= NEXT ================= */}
            {nextSlug !== slug && (
                <div className={cn(container, "pb-[clamp(4.5rem,11vw,8rem)]")}>
                    <Link
                        href={`/projects/${nextSlug}`}
                        className="group/next flex items-center justify-between gap-6 rounded-tile bg-surface px-7 py-8 transition-colors hover:bg-secondary sm:px-10"
                    >
                        <span className="flex flex-col gap-1">
                            <span className="text-sm text-muted-foreground">{t("next")}</span>
                            <span className="type-title">{nextProject.title}</span>
                        </span>
                        <span className="flex size-11 flex-none items-center justify-center rounded-full bg-background text-foreground transition-transform group-hover/next:translate-x-1">
                            <CaretRightIcon weight="bold" className="size-5" />
                        </span>
                    </Link>
                </div>
            )}
        </>
    );
}

export function generateStaticParams() {
    return config.projects.projectsSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const project = await loadProject(slug, await getLocale());
    if (!project) return {};
    const t = await getTranslations("Metadata");
    return pageMetadata({
        title: t("projectTitle", { title: project.metadata.title }),
        description: project.metadata.description,
        path: `/projects/${slug}`,
        type: "article",
        image: { url: project.metadata.img, alt: project.metadata.title },
    });
}
