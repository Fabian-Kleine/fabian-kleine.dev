import { Fragment } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowUpRightIcon, BugIcon, CodeIcon, DownloadSimpleIcon, InfoIcon, NotepadIcon } from "@phosphor-icons/react/ssr";

import { AppFeatureIcon } from "@/components/app/app-feature-icon";
import { AppScreenshot } from "@/components/app/app-screenshot";
import { VibeCoded } from "@/components/app/vibe-coded";
import { TypographyH2, TypographyH3, TypographyH4 } from "@/components/blog/typography";
import { ChevronLink } from "@/components/chevron-link";
import { LocalNav } from "@/components/local-nav";
import { StoryHeading } from "@/components/project/story-heading";
import { container } from "@/components/section";
import { ThemedImg } from "@/components/themed-img";
import { Button } from "@/components/ui/button";
import { config } from "@/config";
import { appColors, loadApp } from "@/lib/apps";
import { pageMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";

// as on the project pages: the write-up's heading on the left, the text at a readable measure on the right
const storyColumns = "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-x-12";
const band = "py-[clamp(4.5rem,11vw,8rem)]";
// Apple's app pages keep their tiles and FAQ narrow (820px)
const narrow = "mx-auto max-w-[820px]";

/** a "\n" in the MDX breaks the line on wider screens; phones wrap it as one sentence */
function Lines({ text }: { text: string }) {
    return text.split("\n").map((line, i) => (
        <Fragment key={i}>
            {i > 0 && <><span className="sm:hidden"> </span><br className="max-sm:hidden" /></>}
            {line}
        </Fragment>
    ));
}

/**
 * An app's download page, built like Apple's app pages (apple.com/apple-books): the icon intro, feature tiles on a
 * gray band, the downloads, the write-up from the MDX body, and cards with links on a closing gray band.
 */
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const locale = await getLocale();
    const app = await loadApp(slug, locale);
    if (!app) notFound();
    const { default: Post, metadata } = app;
    const fallback = app.locale !== locale;
    const t = await getTranslations("AppPage");

    // the closing cards take the note cards' accents (components/home/notes.tsx), as on Apple's environment cards
    const links = metadata.github
        ? [
            { key: "source", href: metadata.github, icon: CodeIcon, color: "text-level-3" },
            { key: "releases", href: `${metadata.github}/releases`, icon: NotepadIcon, color: "text-level-4" },
            { key: "issues", href: `${metadata.github}/issues`, icon: BugIcon, color: "text-turquoise" },
        ] as const
        : [];

    return (
        <>
            <LocalNav
                title={metadata.title}
                back={{ href: "/apps", label: t("back") }}
                action={{ href: "#download", label: t("download") }}
            />

            {fallback && (
                <div className={cn(container, "pt-6")}>
                    <p role="note" aria-label={t("languageLabel")} className="flex items-center justify-center gap-2 rounded-card bg-surface px-4 py-3 text-center text-sm text-muted-foreground">
                        <InfoIcon className="size-4 flex-none" />
                        {t("languageFallback", { language: app.locale })}
                    </p>
                </div>
            )}

            {/* ================= HERO ================= */}
            {/* Apple Books' intro (app-hero-* in globals.css): the icon starts big and low and shrinks into place, the
                headline, text and screenshot riding up right under its bottom edge; the name fades in once it has
                settled. The hero ends a little below the fold, cutting the screenshot off there (it takes the room
                that is left, at least h-48), and grows past that only when its text needs the room */}
            <section aria-labelledby="app-title" className="app-hero flex h-[calc(100svh-1rem)] min-h-min flex-col overflow-clip pt-[clamp(3rem,8vw,5.5rem)]">
                <div className={cn(container, "flex flex-col items-center text-center")}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={metadata.icon} alt="" className="app-hero-icon relative z-10" />
                    <div className="app-hero-follow flex flex-col items-center">
                        <h1 id="app-title" lang={app.locale} className="app-hero-name mt-4 type-eyebrow">{metadata.title}</h1>
                        <p lang={app.locale} className="mt-4 type-headline text-balance">
                            <Lines text={metadata.headline} />
                        </p>
                        <p lang={app.locale} className="mt-6 max-w-2xl type-lead text-muted-foreground text-pretty">
                            {metadata.intro}
                        </p>
                        <div className="mt-9 flex flex-col items-center gap-4">
                            <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
                                <Button asChild size="xl">
                                    <a href="#download">
                                        <DownloadSimpleIcon weight="bold" data-icon="inline-start" />
                                        {t("download")}
                                    </a>
                                </Button>
                                {metadata.github && <ChevronLink href={metadata.github} external className="text-[17px]">{t("viewCode")}</ChevronLink>}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {[t("free"), metadata.platform, metadata.version && t("version", { version: metadata.version })].filter(Boolean).join(" · ")}
                                {metadata.vibeCoded && <>{"\u00a0· "}<VibeCoded /></>}
                            </p>
                        </div>
                    </div>
                </div>
                <div className={cn(container, "app-hero-follow mt-[clamp(3rem,7vw,4.5rem)] h-48 grow")}>
                    <AppScreenshot os={metadata.os} img={metadata.img} title={metadata.title} soon={t("screenshotSoon")} />
                </div>
            </section>

            {/* ================= FEATURES ================= */}
            <section aria-labelledby="features-title" className={cn("bg-surface", band)} style={{ "--app-color": appColors[metadata.color] } as React.CSSProperties}>
                <div className={cn(container, narrow)}>
                    <h2 id="features-title" lang={app.locale} data-reveal className="mb-[clamp(2.5rem,6vw,4rem)] text-center type-headline text-balance">
                        <Lines text={metadata.featuresTitle} />
                    </h2>
                    <ul lang={app.locale} className="grid gap-5 sm:grid-cols-2">
                        {metadata.features.map((feature, i) => (
                            <li key={feature.title} data-reveal data-reveal-delay={(i % 2) * 90} className="flex flex-col gap-5 overflow-hidden rounded-tile bg-background p-8 sm:p-10">
                                {feature.icon && !feature.img && <AppFeatureIcon name={feature.icon} className="size-11 text-(--app-color)" />}
                                <p className="type-eyebrow text-muted-foreground text-pretty">
                                    <span className="text-(--app-color)">{feature.title}</span> {feature.text}
                                </p>
                                {feature.img && (
                                    <ThemedImg src={feature.img} alt="" className="-mb-10 mt-auto w-full rounded-t-card shadow-product sm:-mb-12" />
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* ================= DOWNLOAD ================= */}
            <section id="download" aria-labelledby="download-title" className={cn("scroll-mt-24", band)}>
                <div className={container}>
                    <header data-reveal className="mx-auto mb-[clamp(2.5rem,6vw,4rem)] flex max-w-3xl flex-col items-center gap-3 text-center">
                        <p className="type-eyebrow text-muted-foreground">{t("downloadEyebrow")}</p>
                        <h2 id="download-title" className="type-headline text-balance">{t("downloadTitle", { title: metadata.title })}</h2>
                        <p className="type-lead text-muted-foreground">
                            {t("downloadLead", { platform: metadata.platform })}
                        </p>
                    </header>

                    {metadata.downloads?.length ? (
                        <ul lang={app.locale} className={cn(narrow, "grid gap-5 sm:grid-cols-2")}>
                            {metadata.downloads.map((file, i) => (
                                <li key={file.href} data-reveal data-reveal-delay={i * 90} className="flex flex-col gap-3 rounded-tile bg-surface p-8">
                                    <div className="flex items-baseline justify-between gap-4">
                                        <h3 className="type-eyebrow">{file.name}</h3>
                                        {file.size && <span className="text-sm text-muted-foreground">{file.size}</span>}
                                    </div>
                                    <p className="text-muted-foreground text-pretty">{file.text}</p>
                                    <Button asChild size="lg" className="mt-auto self-start">
                                        <a href={file.href} aria-label={t("downloadFile", { name: file.name })}>
                                            <DownloadSimpleIcon weight="bold" data-icon="inline-start" />
                                            {t("download")}
                                        </a>
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex justify-center">
                            <Button asChild size="xl">
                                <a href={metadata.download} target="_blank" rel="noopener noreferrer">
                                    {t("download")}
                                    <ArrowUpRightIcon weight="bold" data-icon="inline-end" />
                                </a>
                            </Button>
                        </div>
                    )}

                    {metadata.downloads?.length ? (
                        <p className="mt-6 text-center text-sm text-muted-foreground">
                            <ChevronLink href={metadata.download} external>{t("allReleases")}</ChevronLink>
                        </p>
                    ) : null}

                    {/* fine print, spelling out the hero's "Vibe coded" where the app is downloaded */}
                    {metadata.vibeCoded && (
                        <p className="mt-6 text-center text-xs text-muted-foreground text-pretty">{t("vibeCodedNote", { title: metadata.title })}</p>
                    )}

                    {metadata.install?.length ? (
                        <div className={cn(narrow, "mt-[clamp(4rem,9vw,6rem)]")}>
                            <h3 data-reveal className="mb-8 text-center type-title">{t("installTitle")}</h3>
                            <ol lang={app.locale} className="grid gap-8 sm:grid-cols-3">
                                {metadata.install.map((step, i) => (
                                    <li key={step} data-reveal data-reveal-delay={i * 90} className="flex flex-col items-center gap-4 text-center">
                                        <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-secondary text-[17px] font-semibold">{i + 1}</span>
                                        <span className="text-pretty wrap-anywhere">{step}</span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    ) : null}
                </div>
            </section>

            {/* ================= STORY ================= */}
            {/* hidden for apps without a write-up below their metadata */}
            <section aria-labelledby="story-title" className="pb-[clamp(4.5rem,11vw,8rem)] has-[.story:empty]:hidden">
                <div className={container}>
                    <div className={cn("grid border-t pt-[clamp(3rem,7vw,5rem)]", storyColumns)}>
                        <header className="mb-4 flex flex-col gap-3 lg:sticky lg:top-32 lg:mb-0 lg:self-start">
                            <p className="type-eyebrow text-muted-foreground">{t("storyEyebrow")}</p>
                            <StoryHeading id="story-title" title={t("storyTitle")} article="story" />
                        </header>
                        <article id="story" lang={app.locale} className="story min-w-0">
                            {/* the page already has its h1, so write-up headings move one level down */}
                            <Post components={{ h1: TypographyH2, h2: TypographyH3, h3: TypographyH4 }} />
                        </article>
                    </div>
                </div>
            </section>

            {/* ================= MORE ================= */}
            {/* like the environment cards on Apple's product pages: an icon and one sentence with its key words in color */}
            {links.length > 0 && (
                <section aria-labelledby="more-title" className={cn("bg-surface", band)}>
                    <div className={container}>
                        <header data-reveal className="mb-[clamp(2rem,5vw,3rem)] flex flex-col items-start gap-3">
                            <h2 id="more-title" className="type-headline text-balance">{t("moreTitle", { title: metadata.title })}</h2>
                            <ChevronLink href={`${metadata.github}#readme`} external>{t("moreLink")}</ChevronLink>
                        </header>
                        <ul className="grid gap-3 md:grid-cols-3 md:gap-5">
                            {links.map(({ key, href, icon: Icon, color }, i) => (
                                <li key={key} data-reveal data-reveal-delay={i * 90}>
                                    <a
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group/more relative flex h-full min-h-56 flex-col items-start gap-6 rounded-tile bg-background p-8 pb-20 outline-none focus-visible:focus-ring md:min-h-64"
                                    >
                                        <Icon aria-hidden className={cn("size-10", color)} />
                                        <span className="text-[24px] leading-[1.17] font-semibold text-balance">
                                            {t.rich(`${key}Card`, { hl: (chunks) => <span className={color}>{chunks}</span> })}
                                        </span>
                                        <span aria-hidden className="absolute right-5 bottom-5 flex size-9 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-300 ease-(--ease-apple) group-hover/more:scale-110">
                                            <ArrowUpRightIcon weight="bold" className="size-4.5" />
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
        </>
    );
}

export function generateStaticParams() {
    return config.apps.appsSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const app = await loadApp(slug, await getLocale());
    if (!app) return {};
    const t = await getTranslations("Metadata");
    return pageMetadata({
        title: t("projectTitle", { title: app.metadata.title }),
        description: app.metadata.description,
        path: `/apps/${slug}`,
    });
}
