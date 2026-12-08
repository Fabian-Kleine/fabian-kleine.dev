"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { ArrowUpRightIcon, PlusIcon, XIcon } from "@phosphor-icons/react/ssr";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Separator } from "@/components/ui/separator";
import MetallicPaint from "@/components/react-bits/metallic-paint";
import { TechIcon } from "@/components/tech-icon";
import type { AwardDetails } from "@/lib/awards";
import { cn, getSimpleIconsUrl } from "@/lib/utils";

const desktopQuery = "(min-width: 48rem)";

function subscribeDesktop(onChange: () => void) {
    const query = window.matchMedia(desktopQuery);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

/** md and up: the card expands over the grid; below: a bottom drawer */
function useDesktop() {
    return useSyncExternalStore(subscribeDesktop, () => window.matchMedia(desktopQuery).matches, () => false);
}

/** room for the fixed nav when scrolling the panel into view */
const NAV_OFFSET = 60;
/** how long the card takes to grow into the panel and back (ms); the card fade delays in `Awards` are timed against it */
const MORPH_DURATION = 500;

/** the clip-path that shows only the `card` part of the `panel`, with the panel's rounded corners */
function clipTo(card: DOMRect, panel: DOMRect, radius: string) {
    return `inset(${card.top - panel.top}px ${panel.right - card.right}px ${panel.bottom - card.bottom}px ${card.left - panel.left}px round ${radius})`;
}

/**
 * Grows the panel out of the card (or shrinks it back): the panel is clipped to the card's box and the clip opens up,
 * so its content never stretches; the section's height follows. The panel is opaque and sits above every other card,
 * so nothing shows through or overlaps it. `logo` is the card's logo frame, already placed in the panel's logo slot
 * (see `Awards`): it flies there from the card and back. Resolves when done.
 */
function morph({
    stage,
    panel,
    card,
    logo,
    collapsedHeight,
    opening,
}: {
    stage: HTMLElement;
    panel: HTMLElement;
    card: HTMLElement;
    logo?: HTMLElement | null;
    collapsedHeight: number;
    opening: boolean;
}) {
    const easing = getComputedStyle(stage).getPropertyValue("--ease-apple").trim() || "ease";
    const radius = getComputedStyle(panel).borderTopLeftRadius;
    const panelBox = panel.getBoundingClientRect();
    const timing: KeyframeAnimationOptions = { duration: MORPH_DURATION, easing, fill: opening ? "none" : "forwards" };
    // closing plays the same frames backwards, with the same easing
    const order = <T,>(frames: T[]) => (opening ? frames : frames.reverse());

    const animations = [
        panel.animate(order([{ clipPath: clipTo(card.getBoundingClientRect(), panelBox, radius) }, { clipPath: `inset(0px 0px 0px 0px round ${radius})` }]), timing),
        stage.animate(order([{ height: `${collapsedHeight}px` }, { height: `${panel.offsetHeight}px` }]), timing),
    ];

    if (logo?.style.transform) animations.push(logo.animate(order([{ transform: "none" }, { transform: logo.style.transform }]), timing));

    // the text arrives once the panel has room for it, and leaves before it shrinks
    for (const el of panel.querySelectorAll("[data-award-fade]")) {
        animations.push(
            el.animate([{ opacity: opening ? 0 : 1 }, { opacity: opening ? 1 : 0 }], opening ? { duration: 300, delay: 180, easing, fill: "backwards" } : { duration: 150, easing, fill: "forwards" }),
        );
    }

    return Promise.allSettled(animations.map((animation) => animation.finished)).then(() => animations);
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** award cards like Apple's "reasons to buy" grid; a card opens its details across the whole grid, or in a drawer on phones */
export function Awards({ awards }: { awards: AwardDetails[] }) {
    const isDesktop = useDesktop();
    const [openId, setOpenId] = useState<string | null>(null);
    // the last opened award: the drawer keeps showing it while it slides out, and its card is the one that morphs
    const [lastId, setLastId] = useState<string | null>(null);
    const [closing, setClosing] = useState(false);
    const busy = useRef(false);
    const stageRef = useRef<HTMLDivElement>(null);
    const gridRef = useRef<HTMLUListElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const cardRefs = useRef(new Map<string, HTMLButtonElement>());
    const open = awards.find((award) => award.id === openId);
    const inDrawer = awards.find((award) => award.id === lastId);
    const panelOpen = !!open && isDesktop;

    // while the panel is open, the opened card's own logo sits in the panel's logo slot: one live WebGL canvas, nothing swapped
    useLayoutEffect(() => {
        const logo = lastId ? logoOf(cardRefs.current.get(lastId)) : null;
        const slot = panelRef.current?.querySelector<HTMLElement>("[data-award-logo-slot]");
        const stage = stageRef.current;
        if (!panelOpen || !logo || !slot || !stage) return;

        const place = () => {
            // a resize mid-morph waits; the morph animates to the position measured when it started
            if (busy.current) return;
            logo.style.transform = "none";
            const from = logo.getBoundingClientRect();
            const to = slot.getBoundingClientRect();
            logo.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
        };
        place();
        const observer = new ResizeObserver(place);
        observer.observe(stage);
        return () => {
            observer.disconnect();
            logo.style.transform = "";
        };
    }, [panelOpen, lastId]);

    function show(id: string) {
        if (busy.current) return;
        if (!isDesktop) {
            setOpenId(id);
            setLastId(id);
            return;
        }
        const stage = stageRef.current;
        const card = cardRefs.current.get(id);
        if (!stage || !card) return;
        const collapsedHeight = stage.offsetHeight;

        flushSync(() => {
            setOpenId(id);
            setLastId(id);
        });
        const panel = panelRef.current;
        if (panel && !reducedMotion()) {
            busy.current = true;
            morph({ stage, panel, card, logo: logoOf(card), collapsedHeight, opening: true }).then(() => (busy.current = false));
        }
        titleRef.current?.focus({ preventScroll: true });
        const top = stage.getBoundingClientRect().top;
        if (top < NAV_OFFSET) window.scrollBy({ top: top - NAV_OFFSET, behavior: reducedMotion() ? "instant" : "smooth" });
    }

    function hide() {
        const id = openId;
        if (!id || busy.current) return;
        if (!isDesktop) {
            setOpenId(null);
            return;
        }
        const stage = stageRef.current;
        const panel = panelRef.current;
        const card = cardRefs.current.get(id);

        const done = (animations: Animation[] = []) => {
            flushSync(() => {
                setOpenId(null);
                setClosing(false);
            });
            // the closing frames hold their end state until the panel is gone (and the logo is back in its card)
            animations.forEach((animation) => animation.cancel());
            busy.current = false;
            card?.focus({ preventScroll: true });
            card?.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "instant" : "smooth" });
        };

        if (!stage || !panel || !card || !gridRef.current || reducedMotion()) {
            done();
            return;
        }
        busy.current = true;
        flushSync(() => setClosing(true));
        morph({ stage, panel, card, logo: logoOf(card), collapsedHeight: gridRef.current.offsetHeight, opening: false }).then(done);
    }

    // five cards fill a three column grid (and a two column one on phones) when the first one spans two columns
    const wideOnPhone = awards.length % 2 === 1;
    const wideOnDesktop = awards.length % 3 === 2;

    return (
        <>
            {/* the panel and the grid share one cell, so the panel covers the grid exactly and the stage grows with whichever is taller */}
            <div ref={stageRef} className="grid">
                {panelOpen && <AwardPanel award={open} ref={panelRef} titleRef={titleRef} onClose={hide} />}
                {/* stays mounted under the panel: the cards keep their reveal state and WebGL canvases, and the panel closes onto them */}
                <ul ref={gridRef} inert={panelOpen} className="grid grid-cols-2 gap-3 self-start [grid-area:1/1] md:grid-cols-3 md:gap-5">
                    {awards.map((award, i) => {
                        const lifted = panelOpen && award.id === lastId;
                        return (
                            <li
                                key={award.id}
                                data-reveal
                                data-reveal-delay={i * 80}
                                className={cn(
                                    i === 0 && wideOnPhone && "col-span-2",
                                    i === 0 && (wideOnDesktop ? "md:col-span-2" : "md:col-span-1"),
                                    // the opened card stays above the panel: its logo becomes the panel's, the rest of it fades
                                    lifted && "pointer-events-none relative z-20",
                                )}
                            >
                                <AwardCard
                                    award={award}
                                    ref={(el) => {
                                        if (el) cardRefs.current.set(award.id, el);
                                        else cardRefs.current.delete(award.id);
                                    }}
                                    covered={panelOpen && !closing}
                                    lifted={lifted}
                                    closing={closing}
                                    onOpen={() => show(award.id)}
                                />
                            </li>
                        );
                    })}
                </ul>
            </div>

            <Drawer open={!!open && !isDesktop} onOpenChange={(value) => !value && hide()}>
                <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[90svh]">
                    {inDrawer && (
                        <div className="overflow-y-auto px-2 pb-6">
                            <DrawerHeader className="items-center gap-0 pt-2 text-center">
                                <MetalLogo icon={inDrawer.tech} followTheme className="mb-2 size-28" />
                                <p className="text-sm font-semibold text-muted-foreground">{inDrawer.unit}</p>
                                <DrawerTitle className="text-[28px] leading-tight font-semibold">{inDrawer.name}</DrawerTitle>
                                <DrawerDescription className="mt-2 text-[15px] text-pretty">{inDrawer.summary}</DrawerDescription>
                            </DrawerHeader>
                            <div className="flex flex-col gap-6 px-4">
                                <AwardStats award={inDrawer} />
                                <AwardFacts award={inDrawer} />
                            </div>
                        </div>
                    )}
                </DrawerContent>
            </Drawer>
        </>
    );
}

/** the card's logo frame, which moves into the open panel */
function logoOf(card: HTMLElement | undefined) {
    return card?.querySelector<HTMLElement>("[data-award-logo-frame]");
}

/**
 * `covered`: the panel is open over the grid, so the card is hidden; `lifted`: it is the opened card, which stays above
 * the panel with only its logo visible; `closing`: the panel is shrinking back, the card reappears as it lands.
 */
function AwardCard({
    award,
    ref,
    covered,
    lifted,
    closing,
    onOpen,
}: {
    award: AwardDetails;
    ref: React.Ref<HTMLButtonElement>;
    covered: boolean;
    lifted: boolean;
    closing: boolean;
    onOpen: () => void;
}) {
    const t = useTranslations("Awards");
    // still until hovered or focused, so five WebGL canvases cost one frame each; the opened award's logo keeps moving
    const [active, setActive] = useState(false);
    // on the way back the neighbors appear as the panel uncovers them, the opened card as the panel lands on it
    const fade = cn("transition-[opacity,background-color] duration-300 ease-(--ease-apple) motion-reduce:transition-none", closing && (lifted ? "delay-250 duration-250" : "delay-100"));
    const lose = covered && lifted && "opacity-0";

    return (
        <button
            ref={ref}
            type="button"
            aria-label={t("open", { name: award.name })}
            onClick={onOpen}
            onPointerEnter={() => setActive(true)}
            onPointerLeave={() => setActive(false)}
            onFocus={() => setActive(true)}
            onBlur={() => setActive(false)}
            className={cn(
                "group/award relative flex h-full min-h-64 w-full flex-col items-center gap-2 rounded-tile bg-card px-4 pt-7 pb-14 text-center outline-none focus-visible:focus-ring md:min-h-80 md:px-8 md:pt-10",
                fade,
                covered && (lifted ? "bg-transparent" : "opacity-0"),
            )}
        >
            <span className={cn("flex flex-col gap-0.5", fade, lose)}>
                <span className="text-[17px] font-semibold md:text-[21px]">{award.name}</span>
                <span className="text-sm text-muted-foreground md:text-[17px]">{award.caption}</span>
            </span>
            <span className="flex w-full flex-1 items-center justify-center">
                {/* the hover glow (dark mode only) is sized by the logo, not the card, so it stays inside wide cards too */}
                <span data-award-logo-frame className="relative size-28 origin-top-left md:size-40">
                    <span aria-hidden="true" className="absolute inset-[18%] hidden rounded-full bg-white/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover/award:opacity-100 dark:block" />
                    <MetalLogo icon={award.tech} paused={!active && !lifted} followTheme className="relative size-full transition-transform duration-500 ease-(--ease-apple) group-hover/award:scale-105" />
                </span>
            </span>
            <span aria-hidden="true" className={cn("absolute right-4 bottom-4 flex size-9 items-center justify-center rounded-full bg-chip group-hover/award:bg-chip-hover md:right-5 md:bottom-5", fade, lose)}>
                <PlusIcon weight="bold" className="size-4" />
            </span>
        </button>
    );
}

/** the opened award, covering the whole grid; Escape or the close button folds it back into its card */
function AwardPanel({ award, ref, titleRef, onClose }: { award: AwardDetails; ref: React.Ref<HTMLDivElement>; titleRef: React.Ref<HTMLHeadingElement>; onClose: () => void }) {
    const t = useTranslations("Awards");
    const titleId = `award-${award.id}-title`;

    return (
        <div
            ref={ref}
            role="region"
            aria-labelledby={titleId}
            onKeyDown={(event) => event.key === "Escape" && onClose()}
            className="relative z-10 rounded-tile bg-card p-8 [grid-area:1/1] lg:p-12"
        >
            <Button data-award-fade variant="chip" size="icon-xl" onClick={onClose} aria-label={t("close")} className="absolute top-5 right-5">
                <XIcon weight="bold" />
            </Button>

            <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
                <div className="flex flex-col items-start gap-6">
                    {/* the opened card's logo is placed here (see `Awards`) */}
                    <span data-award-logo-slot aria-hidden="true" className="-ml-4 block size-36" />
                    <div data-award-fade className="flex flex-col gap-1">
                        <p className="text-sm font-semibold text-muted-foreground">{award.unit}</p>
                        <h3 ref={titleRef} id={titleId} tabIndex={-1} className="font-heading text-[40px] leading-tight font-semibold outline-none">{award.name}</h3>
                        <p className="mt-2 max-w-prose text-[17px] text-muted-foreground text-pretty">{award.summary}</p>
                    </div>
                    <div data-award-fade className="w-full">
                        <AwardStats award={award} />
                    </div>
                </div>
                <div data-award-fade>
                    <AwardFacts award={award} wide />
                </div>
            </div>
        </div>
    );
}

function AwardStats({ award, className }: { award: AwardDetails; className?: string }) {
    return (
        <dl className={cn("grid grid-cols-3 gap-2 text-center", className)}>
            {award.stats.map((stat) => (
                <div key={stat.label} className="rounded-card bg-surface px-2 py-4">
                    <dd className="font-heading text-3xl font-semibold tabular-nums">{stat.value}</dd>
                    <dt className="mt-1 text-xs text-muted-foreground">{stat.label}</dt>
                </div>
            ))}
        </dl>
    );
}

/** certificates, the projects that use the technology and the technologies it is paired with */
function AwardFacts({ award, wide }: { award: AwardDetails; wide?: boolean }) {
    const t = useTranslations("Awards");

    return (
        <div className="flex flex-col gap-6">
            {award.certificates.length > 0 && (
                <section className="flex flex-col gap-3">
                    <h4 className="text-[17px] font-semibold">{t("certifications")}</h4>
                    <div className={cn("grid gap-3", wide ? "sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3")}>
                        {award.certificates.map((cert) => (
                            <a
                                key={cert.file}
                                href={`/certificats/${cert.file}.png`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group/cert flex flex-col overflow-hidden rounded-card bg-surface ring-1 ring-foreground/5 transition-shadow outline-none hover:ring-foreground/15 focus-visible:focus-ring"
                            >
                                <span className="relative block aspect-4/3">
                                    <Image
                                        src={`/certificats/${cert.file}.png`}
                                        alt={cert.name}
                                        fill
                                        sizes="(max-width: 768px) 50vw, 220px"
                                        className="object-contain p-3 transition-transform duration-500 group-hover/cert:scale-[1.03]"
                                    />
                                </span>
                                <span className="flex flex-1 flex-col gap-1 p-3">
                                    <span className="text-sm leading-snug font-semibold">{cert.name}</span>
                                    {cert.validUntil && <span className="text-xs text-muted-foreground">{t("validUntil", { date: cert.validUntil })}</span>}
                                    <span className="mt-auto flex items-center gap-0.5 pt-1 text-xs text-link">
                                        {cert.issuer}
                                        <ArrowUpRightIcon weight="bold" className="size-3" />
                                    </span>
                                </span>
                            </a>
                        ))}
                    </div>
                </section>
            )}

            {award.certificates.length > 0 && (award.projects.length > 0 || award.partners.length > 0) && <Separator />}

            <div className="grid gap-6 sm:grid-cols-2">
                {award.projects.length > 0 && (
                    <section className="flex flex-col gap-3">
                        <h4 className="text-[17px] font-semibold">{t("usedIn")}</h4>
                        <ul className="flex flex-col gap-2 text-[15px]">
                            {award.projects.map((project) => (
                                <li key={project.title}>
                                    {project.slug ? (
                                        <Link href={`/projects/${project.slug}`} className="text-link hover:underline">{project.title}</Link>
                                    ) : (
                                        <span className="text-foreground/85">{project.title}</span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                {award.partners.length > 0 && (
                    <section className="flex flex-col gap-3">
                        <h4 className="text-[17px] font-semibold">{t("partners")}</h4>
                        <div className="flex flex-wrap gap-1.5">
                            {award.partners.map((partner) => (
                                <Badge key={partner.icon} variant="secondary" className="h-7 gap-1.5 px-3 text-[13px]">
                                    <TechIcon name="" icon={partner.icon} size={14} />
                                    {partner.name}
                                </Badge>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

/** the brand logo in liquid metal; a CSS chrome silhouette until the shader is ready or without WebGL2 */
/** `followTheme` renders it for the page's theme (light mode means a white background) */
function MetalLogo({ icon, paused, followTheme, className }: { icon: string; paused?: boolean; followTheme?: boolean; className?: string }) {
    const [ready, setReady] = useState(false);
    const { resolvedTheme } = useTheme();
    const src = getSimpleIconsUrl(icon);

    return (
        <span aria-hidden="true" className={cn("relative block", className)}>
            <LogoMask src={src} className={cn("absolute inset-[22%] [background:var(--chrome)] transition-opacity duration-700", ready && "opacity-0")} />
            <span className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
                <MetallicPaint imageSrc={src} scale={0.62} lightMode={followTheme && resolvedTheme === "light"} paused={paused} intro={false} mouseTilt={0.4} onReady={() => setReady(true)} />
            </span>
        </span>
    );
}

/** a logo painted with any background through its SVG as mask */
function LogoMask({ src, className }: { src: string; className?: string }) {
    const mask = { maskImage: `url(${src})`, WebkitMaskImage: `url(${src})`, maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskPosition: "center", WebkitMaskPosition: "center" };
    return <span aria-hidden="true" className={cn("block", className)} style={mask} />;
}
