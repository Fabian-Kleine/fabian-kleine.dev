import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { CaretRightIcon, EnvelopeSimpleIcon, GithubLogoIcon, MapPinIcon } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import ContactDialog from "@/components/contact-dialog";
import { ChevronLink } from "@/components/chevron-link";
import { Section, container } from "@/components/section";
import { StatusDot } from "@/components/status-badge";
import { TechIcon } from "@/components/tech-icon";
import { Awards } from "@/components/home/awards";
import { Notes } from "@/components/home/notes";
import { ProjectGallery } from "@/components/home/project-gallery";
import { CountUp } from "@/components/home/count-up";
import { EuropeMap } from "@/components/home/europe-map";
import { LocalTime } from "@/components/home/local-time";
import { MetallicText } from "@/components/metallic-text";
import ScrollExpand from "@/components/react-bits/scroll-expand";
import { config } from "@/config";
import { getAwards } from "@/lib/awards";
import { GITHUB_URL } from "@/lib/nav";
import { getAllTech, getProjects, type Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

/** heading color of each skill level; none is the action blue, which means clickable */
const LEVEL_COLORS = { 4: "text-level-4", 3: "text-level-3", 2: "text-level-2", 1: "text-level-1" } as const;

export default async function Home() {
    const t = await getTranslations("Home");
    const projects = await getProjects();
    const featured = await getProjects(config.projects.featuredProjectsSlugs);
    const archived = projects.filter((p) => !featured.some((f) => f.title === p.title));
    const allTech = getAllTech();
    const awards = await getAwards();
    const latest = projects[0];
    const [spotlight] = await getProjects([config.projects.spotlightProjectSlug]);
    const spotlightEyebrow = t("spotlight.eyebrow", { newest: String(spotlight.title === latest.title) });
    const live = projects.filter((p) => p.demo).length;
    const openSource = projects.filter((p) => p.github).length;

    const numbers = [
        { value: projects.length, label: t("numbers.projects") },
        { value: allTech.length, label: t("numbers.tech") },
        { value: config.certificates.length, label: t("numbers.certifications") },
        { value: openSource, label: t("numbers.openSource") },
    ];

    /* the stack as one statement per skill level, the strongest first */
    const stack = config.techStack;
    const levels = ([4, 3, 2, 1] as const)
        .map((level) => ({ level, items: stack.filter((tech) => tech.level === level) }))
        .filter(({ items }) => items.length > 0);

    return (
        <>
            {/* ================= RIBBON ================= */}
            <p className="bg-surface px-5 py-3 text-center text-sm">
                {t("ribbon.latest", { title: latest.title })}{" "}
                <ChevronLink href={`/projects/${latest.route}`}>{t("ribbon.cta")}</ChevronLink>
            </p>

            {/* ================= HERO ================= */}
            <section aria-labelledby="hero-title" className="pt-[clamp(3.5rem,9vw,6.5rem)] pb-[clamp(3.5rem,8vw,5.5rem)] md:pb-0">
                <div className={cn(container, "flex flex-col items-center text-center")}>
                    <Badge asChild variant="secondary" className="hero-in h-7 gap-2 px-3 text-[13px]">
                        <a href="#contact"><StatusDot />{t("hero.available")}</a>
                    </Badge>
                    <p className="hero-in mt-6 type-eyebrow text-muted-foreground" style={{ "--hero-delay": 80 } as React.CSSProperties}>{t("hero.eyebrow")}</p>
                    {/* the metal is drawn one line at a time, so phones get the name as two stacked lines */}
                    <h1 id="hero-title" aria-label="Fabian Kleine" className="hero-in mt-3 type-hero font-name-wide font-black tracking-normal text-[15vw] sm:text-[min(7.2vw,8rem)]" style={{ "--hero-delay": 140 } as React.CSSProperties}>
                        <span className="flex flex-col items-center leading-[0.9] sm:hidden">
                            <MetallicText text="FABIAN" />
                            <MetallicText text="KLEINE" />
                        </span>
                        <MetallicText text="FABIAN KLEINE" className="hidden sm:inline-block" />
                    </h1>
                    <p className="hero-in mt-5 max-w-2xl type-lead text-muted-foreground text-pretty" style={{ "--hero-delay": 240 } as React.CSSProperties}>{t("hero.intro")}</p>
                    <div className="hero-in mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4" style={{ "--hero-delay": 340 } as React.CSSProperties}>
                        <Button asChild size="xl">
                            <Link href="#projects">{t("hero.viewProjects")}</Link>
                        </Button>
                        <ChevronLink href="#contact" className="text-[17px]">{t("hero.contact")}</ChevronLink>
                    </div>
                </div>
            </section>

            {/* ================= SPOTLIGHT ================= */}
            {/* config.projects.spotlightProjectSlug grows from a framed picture to full bleed while scrolling (Apple product film) */}
            <section aria-label={spotlightEyebrow}>
                <ScrollExpand
                    className="hidden md:block"
                    useWindowScroll
                    src={spotlight.img}
                    alt={spotlight.title}
                    title={spotlight.title}
                    startWidth={68}
                    startHeight={66}
                    startRadius={28}
                    mediaZoom={1.15}
                    scrollDistance={0.9}
                    holdDistance={0.3}
                    overlayScrim={0.7}
                >
                    <div className="dark mt-auto mb-[2%] flex max-w-2xl flex-col items-center gap-3 rounded-tile bg-black/55 px-10 py-8 text-foreground ring-1 ring-white/10 backdrop-blur-2xl backdrop-saturate-150">
                        <p className="type-eyebrow text-muted-foreground">{spotlightEyebrow}</p>
                        <h2 className="type-headline">{spotlight.title}</h2>
                        <p className="type-lead text-pretty first-letter:uppercase">{spotlight.description}</p>
                        <SpotlightLinks project={spotlight} className="mt-3" />
                    </div>
                </ScrollExpand>
                {/* phones get a plain framed picture, a portrait crop of a screenshot would hide most of it */}
                <div className={cn(container, "flex flex-col items-center gap-4 pb-[clamp(4.5rem,11vw,8rem)] text-center md:hidden")}>
                    <Image src={spotlight.img} alt={spotlight.title} width={1600} height={900} sizes="(max-width: 768px) 100vw, 1px" className="aspect-video w-full rounded-card object-cover shadow-product ring-1 ring-foreground/10" />
                    <p className="mt-4 type-eyebrow text-muted-foreground">{spotlightEyebrow}</p>
                    <h2 className="type-title">{spotlight.title}</h2>
                    <p className="text-[17px] text-muted-foreground text-pretty first-letter:uppercase">{spotlight.description}</p>
                    <SpotlightLinks project={spotlight} />
                </div>
            </section>

            {/* ================= NUMBERS ================= */}
            <Section id="glance" eyebrow={t("numbers.eyebrow")} title={t("numbers.title")} center dark>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-12 text-center lg:grid-cols-4">
                    {numbers.map((item, i) => (
                        <div key={item.label} data-reveal data-reveal-delay={i * 90} className="flex flex-col-reverse items-center gap-2">
                            <dt className="max-w-[12rem] text-[17px] text-muted-foreground">{item.label}</dt>
                            <dd className="type-stat"><CountUp to={item.value} delay={i * 120} /></dd>
                        </div>
                    ))}
                </dl>
                <div data-reveal className="mx-auto mt-16 flex max-w-md flex-col items-center gap-3 text-center">
                    <Progress value={(live / projects.length) * 100} className="h-1.5 bg-foreground/15" aria-label={t("numbers.live", { live, total: projects.length })} />
                    <p className="text-sm text-muted-foreground">{t("numbers.live", { live, total: projects.length })}</p>
                </div>
            </Section>

            {/* ================= STACK ================= */}
            <Section id="stack" eyebrow={t("stack.eyebrow")} title={t("stack.title")} lead={t("stack.lead", { count: allTech.length })} center>
                <div className="flex flex-col gap-10 text-center">
                    {levels.map(({ level, items }) => (
                        <div key={level} className="scroll-appear flex flex-col gap-4">
                            <h3 className={cn("type-title", LEVEL_COLORS[level])}>{t("stack.level", { level: String(level) })}</h3>
                            <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-x-7 gap-y-3 text-[17px] font-semibold sm:text-[21px]">
                                {items.map((tech) => (
                                    <li key={tech.icon} className="flex items-center gap-2.5">
                                        <TechIcon name="" icon={tech.icon} size={24} />
                                        {tech.name}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                {/* three things worth knowing, as Apple's environment cards */}
                <div className="mt-[clamp(4rem,9vw,6rem)]">
                    <Notes />
                </div>
                {/* Apple's floating pill: it rides the bottom of the window through the section and comes to rest under the cards;
                    the awards show where each skill was used */}
                <div className="pointer-events-none sticky bottom-5 z-30 mt-10 flex justify-center sm:bottom-6">
                    <Link href="#awards" className="group/pill pointer-events-auto flex items-center gap-4 rounded-full bg-chip py-1.5 pr-1.5 pl-6 text-[17px] font-semibold ring-1 ring-foreground/5 backdrop-blur-sm backdrop-saturate-150 outline-none focus-visible:focus-ring">
                        {t("stack.awardsCta")}
                        <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 ease-(--ease-apple) group-hover/pill:translate-x-0.5">
                            <CaretRightIcon weight="bold" className="size-4" />
                        </span>
                    </Link>
                </div>
            </Section>

            {/* ================= PROJECTS ================= */}
            <Section id="projects" title={t("projects.title")} action={<ChevronLink href="/projects">{t("projects.moreCta")}</ChevronLink>} className="overflow-x-clip">
                <ProjectGallery projects={featured} more={archived} />
            </Section>

            {/* ================= ABOUT ================= */}
            <Section id="about" eyebrow={t("about.eyebrow")} title={t("about.title")} surface>
                <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
                    {/* monogram in the same liquid metal as the hero and the awards; decorative, the name is the page's h1 */}
                    <div data-reveal aria-hidden="true" className="mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-tile bg-card ring-1 ring-foreground/5">
                        <div className="font-name-wide text-[clamp(6rem,30vw,9.5rem)] leading-none font-black">
                            <MetallicText text="FK" />
                        </div>
                    </div>
                    <div className="flex flex-col gap-8">
                        <p data-reveal className="type-lead text-pretty">{t("about.summary")}</p>
                        <div data-reveal className="flex flex-col gap-4">
                            <h3 className="text-[21px] font-semibold">{t("about.journey")}</h3>
                            <ol className="relative flex flex-col gap-8 border-l pl-6">
                                {t.raw("about.record").map((entry: { period: string; title: string; org: string; bullets: string[] }, i: number) => (
                                    <li key={entry.title} className="relative">
                                        <span aria-hidden="true" className={cn("absolute top-1.5 -left-[1.82rem] size-2.5 rounded-full ring-4 ring-surface", i === 0 ? "bg-foreground" : "bg-muted-foreground/50")} />
                                        <p className="text-sm text-muted-foreground">{entry.period}</p>
                                        <p className="mt-0.5 text-[19px] font-semibold">{entry.title}</p>
                                        <p className="text-[15px] text-muted-foreground">{entry.org}</p>
                                        {entry.bullets.length > 0 && (
                                            <ul className="mt-3 flex flex-col gap-1.5 text-[15px] text-foreground/85">
                                                {entry.bullets.map((bullet) => (
                                                    <li key={bullet} className="relative pl-4 before:absolute before:top-[0.6em] before:left-0 before:size-1 before:rounded-full before:bg-muted-foreground/60">{bullet}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>
                </div>
            </Section>

            {/* ================= AWARDS (a card grid in one surface panel, like Apple's "reasons to buy") ================= */}
            <Section id="awards" eyebrow={t("awards.eyebrow")} title={t("awards.title")} lead={t("awards.lead")} panel>
                <Awards awards={awards} />
            </Section>

            {/* ================= CONTACT ================= */}
            <section id="contact" aria-labelledby="contact-title" className="scroll-mt-11 py-[clamp(4.5rem,11vw,8rem)]">
                <div className={cn(container, "grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16")}>
                    <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                        <p data-reveal className="type-eyebrow text-muted-foreground">{t("contact.eyebrow")}</p>
                        <h2 id="contact-title" data-reveal className="mt-3 type-headline text-balance">
                            {t("contact.title")}<br />
                            <span className="text-muted-foreground">{t("contact.tagline")}</span>
                        </h2>
                        <p data-reveal className="mt-5 max-w-xl type-lead text-muted-foreground text-pretty">{t("contact.text")}</p>
                        <div data-reveal className="mt-9 flex flex-wrap items-center justify-center gap-3">
                            <ContactDialog>
                                <Button size="xl">
                                    <EnvelopeSimpleIcon data-icon="inline-start" />
                                    {t("contact.message")}
                                </Button>
                            </ContactDialog>
                            <Button asChild size="xl" variant="outline-primary">
                                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                                    <GithubLogoIcon data-icon="inline-start" />
                                    {t("contact.github")}
                                </a>
                            </Button>
                        </div>
                    </div>

                    {/* Apple Maps style location card */}
                    <figure data-reveal className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-tile bg-surface ring-1 ring-foreground/5">
                        <EuropeMap label={t("contact.mapLabel")} className="absolute inset-0 size-full scale-125" />
                        <figcaption className="glass absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-card px-4 py-3 ring-1 ring-foreground/8">
                            <span className="flex size-9 flex-none items-center justify-center rounded-full bg-foreground text-background">
                                <MapPinIcon className="size-4.5" />
                            </span>
                            <span className="flex flex-col text-left">
                                <span className="text-[15px] font-semibold">{t("contact.location")}</span>
                                <span className="text-[13px] text-muted-foreground">{t.rich("contact.localTime", { time: () => <LocalTime /> })}</span>
                            </span>
                        </figcaption>
                    </figure>
                </div>
            </section>
        </>
    );
}

/** the spotlight's links: detail page first, then demo and source */
async function SpotlightLinks({ project, className }: { project: Project; className?: string }) {
    const t = await getTranslations("Project");
    return (
        <div className={cn("flex flex-wrap justify-center gap-x-6 gap-y-1 text-[17px]", className)}>
            <ChevronLink href={`/projects/${project.route}`}>{t("learnMore")}</ChevronLink>
            {project.demo && <ChevronLink href={project.demo} external>{t("liveDemo")}</ChevronLink>}
            {project.github && <ChevronLink href={project.github} external>{t("sourceCode")}</ChevronLink>}
        </div>
    );
}
