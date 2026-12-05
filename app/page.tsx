import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { HugeiconsIcon } from "@hugeicons/react";
import { GithubIcon, Location01Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import ContactDialog from "@/components/contact-dialog";
import { ChevronLink } from "@/components/chevron-link";
import { ProjectTile } from "@/components/project-tile";
import { Section, container } from "@/components/section";
import { StatusDot } from "@/components/status-badge";
import { TechIcon } from "@/components/tech-icon";
import { Awards } from "@/components/home/awards";
import { CountUp } from "@/components/home/count-up";
import { EuropeMap } from "@/components/home/europe-map";
import { LocalTime } from "@/components/home/local-time";
import { MetallicText } from "@/components/metallic-text";
import ScrollExpand from "@/components/react-bits/scroll-expand";
import { config, type Tech } from "@/config";
import { getAwards } from "@/lib/awards";
import { GITHUB_URL } from "@/lib/nav";
import { getAllTech, getProjects } from "@/lib/projects";
import { cn } from "@/lib/utils";
import type { ProjectMetaData } from "@/types";

export default async function Home() {
    const t = await getTranslations("Home");
    const projects = await getProjects();
    const featured = await getProjects(config.projects.featuredProjectsSlugs);
    const archived = projects.filter((p) => !featured.some((f) => f.title === p.title));
    const allTech = getAllTech();
    const awards = await getAwards();
    const latest = projects[0];
    // projects without a write-up (no `slug` in their metadata) link to their demo or source instead
    const latestHref = latest.slug ? `/projects/${latest.slug}` : latest.demo ?? latest.github;
    const live = projects.filter((p) => p.demo).length;
    const openSource = projects.filter((p) => p.github).length;

    const numbers = [
        { value: projects.length, label: t("numbers.projects") },
        { value: allTech.length, label: t("numbers.tech") },
        { value: config.certificates.length, label: t("numbers.certifications") },
        { value: openSource, label: t("numbers.openSource") },
    ];

    const stacks = [
        { title: t("stack.primary"), items: config.techStack.techStackMarquee1Icons },
        { title: t("stack.secondary"), items: config.techStack.techStackMarquee2Icons },
    ];

    return (
        <>
            {/* ================= RIBBON ================= */}
            {latestHref && (
                <p className="bg-surface px-5 py-3 text-center text-sm">
                    {t("ribbon.latest", { title: latest.title })}{" "}
                    <ChevronLink href={latestHref} external={!latest.slug}>{t("ribbon.cta")}</ChevronLink>
                </p>
            )}

            {/* ================= HERO ================= */}
            <section aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-[clamp(3.5rem,9vw,6.5rem)] pb-[clamp(3.5rem,8vw,5.5rem)] md:pb-0">
                <div aria-hidden="true" className="absolute inset-x-0 -top-40 -z-10 mx-auto h-[36rem] max-w-4xl bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_22%,transparent),transparent)] blur-3xl" />
                <div className={cn(container, "flex flex-col items-center text-center")}>
                    <Badge asChild variant="secondary" className="hero-in h-7 gap-2 px-3 text-[13px]">
                        <a href="#contact"><StatusDot />{t("hero.available")}</a>
                    </Badge>
                    <p className="hero-in mt-6 type-eyebrow text-muted-foreground" style={{ "--hero-delay": 80 } as React.CSSProperties}>{t("hero.eyebrow")}</p>
                    <h1 id="hero-title" className="hero-in mt-2 type-hero" style={{ "--hero-delay": 140 } as React.CSSProperties}>Fabian Kleine</h1>
                    {/* one line, sized to fit phones too, since the metal is drawn as a single line */}
                    <div className="hero-in mt-1 type-hero" style={{ "--hero-delay": 220, fontSize: "min(clamp(3rem, 9vw, 6rem), 10.5vw)" } as React.CSSProperties}>
                        <MetallicText text={t("hero.tagline")} />
                    </div>
                    <p className="hero-in mt-5 max-w-2xl type-lead text-muted-foreground text-pretty" style={{ "--hero-delay": 320 } as React.CSSProperties}>{t("hero.intro")}</p>
                    <div className="hero-in mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4" style={{ "--hero-delay": 420 } as React.CSSProperties}>
                        <Button asChild size="xl">
                            <Link href="#projects">{t("hero.viewProjects")}</Link>
                        </Button>
                        <ChevronLink href="#contact" className="text-[17px]">{t("hero.contact")}</ChevronLink>
                    </div>
                </div>
            </section>

            {/* ================= SPOTLIGHT ================= */}
            {/* the newest project grows from a framed picture to full bleed while scrolling (Apple product film) */}
            <section aria-label={t("spotlight.eyebrow")}>
                <ScrollExpand
                    className="hidden md:block"
                    useWindowScroll
                    src={latest.img}
                    alt={latest.title}
                    title={latest.title}
                    startWidth={68}
                    startHeight={66}
                    startRadius={28}
                    mediaZoom={1.15}
                    scrollDistance={0.9}
                    holdDistance={0.3}
                    overlayScrim={0.7}
                >
                    <div className="dark mt-auto mb-[2%] flex max-w-2xl flex-col items-center gap-3 rounded-[2rem] bg-black/55 px-10 py-8 text-foreground ring-1 ring-white/10 backdrop-blur-2xl backdrop-saturate-150">
                        <p className="type-eyebrow text-muted-foreground">{t("spotlight.eyebrow")}</p>
                        <h2 className="type-headline">{latest.title}</h2>
                        <p className="type-lead text-pretty first-letter:uppercase">{latest.description}</p>
                        <SpotlightLinks project={latest} className="mt-3" />
                    </div>
                </ScrollExpand>
                {/* phones get a plain framed picture, a portrait crop of a screenshot would hide most of it */}
                <div className={cn(container, "flex flex-col items-center gap-4 pb-[clamp(4.5rem,11vw,8rem)] text-center md:hidden")}>
                    <Image src={latest.img} alt={latest.title} width={1600} height={900} sizes="(max-width: 768px) 100vw, 1px" className="aspect-video w-full rounded-2xl object-cover shadow-[0_20px_60px_rgb(0_0_0/0.2)] ring-1 ring-foreground/10" />
                    <p className="mt-4 type-eyebrow text-muted-foreground">{t("spotlight.eyebrow")}</p>
                    <h2 className="type-title">{latest.title}</h2>
                    <p className="text-[17px] text-muted-foreground text-pretty first-letter:uppercase">{latest.description}</p>
                    <SpotlightLinks project={latest} />
                </div>
            </section>

            {/* ================= NUMBERS ================= */}
            <Section id="glance" eyebrow={t("numbers.eyebrow")} title={t("numbers.title")} center className="border-t">
                <dl className="grid grid-cols-2 gap-x-6 gap-y-12 text-center lg:grid-cols-4">
                    {numbers.map((item, i) => (
                        <div key={item.label} data-reveal data-reveal-delay={i * 90} className="flex flex-col-reverse items-center gap-2">
                            <dt className="max-w-[12rem] text-[17px] text-muted-foreground">{item.label}</dt>
                            <dd className="type-stat"><CountUp to={item.value} delay={i * 120} /></dd>
                        </div>
                    ))}
                </dl>
                <div data-reveal className="mx-auto mt-16 flex max-w-md flex-col items-center gap-3 text-center">
                    <Progress value={(live / projects.length) * 100} className="h-1.5" aria-label={t("numbers.live", { live, total: projects.length })} />
                    <p className="text-sm text-muted-foreground">{t("numbers.live", { live, total: projects.length })}</p>
                </div>
            </Section>

            {/* ================= PROJECTS ================= */}
            <Section id="projects" eyebrow={t("projects.eyebrow")} title={t("projects.title")} lead={t("projects.lead")} surface>
                <div className="grid gap-5 md:grid-cols-2">
                    {featured.map((project, i) => (
                        <ProjectTile key={project.title} project={project} wide={i === 0} className={cn(i === 0 && "md:col-span-2")} />
                    ))}
                    <article data-reveal className="flex flex-col items-center gap-4 rounded-3xl bg-card px-7 py-12 text-center ring-1 ring-foreground/5 sm:px-10 md:col-span-2">
                        <h3 className="type-title">{t("projects.moreTitle")}</h3>
                        <p className="max-w-md text-[17px] text-muted-foreground">{t("projects.moreText", { count: archived.length })}</p>
                        <ul className="flex max-w-2xl flex-wrap justify-center gap-2">
                            {archived.map((project) => (
                                <li key={project.title}>
                                    {project.slug ? (
                                        <Badge asChild variant="secondary" className="h-8 px-3.5 text-[13px]">
                                            <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                                        </Badge>
                                    ) : (
                                        <Badge variant="secondary" className="h-8 px-3.5 text-[13px]">{project.title}</Badge>
                                    )}
                                </li>
                            ))}
                        </ul>
                        <Button asChild size="lg" variant="secondary" className="mt-2">
                            <Link href="/projects">{t("projects.moreCta")}</Link>
                        </Button>
                    </article>
                </div>
            </Section>

            {/* ================= STACK ================= */}
            <Section id="stack" eyebrow={t("stack.eyebrow")} title={t("stack.title")} lead={t("stack.lead", { count: allTech.length })}>
                <div className="grid gap-5 lg:grid-cols-2">
                    {stacks.map((stack) => (
                        <div key={stack.title} data-reveal className="rounded-3xl bg-surface p-6 sm:p-8">
                            <h3 className="mb-2 text-[21px] font-semibold">{stack.title}</h3>
                            <ul className="divide-y">
                                {stack.items.map((tech) => <StackRow key={tech.icon} tech={tech} label={t("stack.level", { level: String(tech.level) })} aria={t("stack.levelAria", { level: tech.level })} />)}
                            </ul>
                        </div>
                    ))}
                </div>
            </Section>

            {/* ================= ABOUT ================= */}
            <Section id="about" eyebrow={t("about.eyebrow")} title={t("about.title")} surface>
                <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
                    {/* monogram in the same liquid metal as the hero and the awards; decorative, the name is the page's h1 */}
                    <div data-reveal aria-hidden="true" className="mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-3xl bg-card ring-1 ring-foreground/5">
                        <div className="font-heading text-[clamp(8rem,30vw,13rem)] leading-none font-bold tracking-[-0.04em]">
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
                                        <span aria-hidden="true" className={cn("absolute top-1.5 -left-[1.82rem] size-2.5 rounded-full ring-4 ring-surface", i === 0 ? "bg-primary" : "bg-muted-foreground/50")} />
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

            {/* ================= AWARDS (always on a dark stage, like Apple Fitness) ================= */}
            <div className="dark bg-background text-foreground">
                <Section id="awards" eyebrow={t("awards.eyebrow")} title={t("awards.title")} lead={t("awards.lead")} center>
                    <Awards awards={awards} />
                </Section>
            </div>

            {/* ================= CONTACT ================= */}
            <section id="contact" aria-labelledby="contact-title" className="scroll-mt-12 py-[clamp(4.5rem,11vw,8rem)]">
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
                                    <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.75} data-icon="inline-start" />
                                    {t("contact.message")}
                                </Button>
                            </ContactDialog>
                            <Button asChild size="xl" variant="secondary">
                                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                                    <HugeiconsIcon icon={GithubIcon} strokeWidth={1.75} data-icon="inline-start" />
                                    {t("contact.github")}
                                </a>
                            </Button>
                        </div>
                    </div>

                    {/* Apple Maps style location card */}
                    <figure data-reveal className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-3xl bg-surface ring-1 ring-foreground/5">
                        <EuropeMap label={t("contact.mapLabel")} className="absolute inset-0 size-full scale-125" />
                        <figcaption className="glass absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl px-4 py-3 ring-1 ring-foreground/8">
                            <span className="flex size-9 flex-none items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <HugeiconsIcon icon={Location01Icon} strokeWidth={1.75} className="size-4.5" />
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

/** one row of the tech specs table: icon, name, level as five dots */
function StackRow({ tech, label, aria }: { tech: Tech; label: string; aria: string }) {
    return (
        <li className="flex items-center gap-4 py-3.5">
            <TechIcon name="" icon={tech.icon} size={22} />
            <span className="flex-1 text-[17px]">{tech.name}</span>
            <span className="hidden text-sm text-muted-foreground sm:inline">{label}</span>
            <span role="img" aria-label={aria} className="flex gap-1">
                {[1, 2, 3, 4, 5].map((dot) => (
                    <span key={dot} className={cn("size-2 rounded-full", dot <= tech.level ? "bg-primary" : "bg-foreground/12")} />
                ))}
            </span>
        </li>
    );
}

/** the spotlight's "Learn more" links: write-up first, then demo and source */
async function SpotlightLinks({ project, className }: { project: ProjectMetaData; className?: string }) {
    const t = await getTranslations("Project");
    return (
        <div className={cn("flex flex-wrap justify-center gap-x-6 gap-y-1 text-[17px]", className)}>
            {project.slug && <ChevronLink href={`/projects/${project.slug}`}>{t("learnMore")}</ChevronLink>}
            {project.demo && <ChevronLink href={project.demo} external>{t("liveDemo")}</ChevronLink>}
            {project.github && <ChevronLink href={project.github} external>{t("sourceCode")}</ChevronLink>}
        </div>
    );
}
