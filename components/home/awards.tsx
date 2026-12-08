"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowUpRightIcon, BatteryFullIcon, CellSignalFullIcon, DotsThreeIcon, MagnifyingGlassIcon, PlusIcon, WifiHighIcon, XIcon } from "@phosphor-icons/react/ssr";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Separator } from "@/components/ui/separator";
import { DeviceFrame } from "@/components/home/device-frame";
import { TechIcon } from "@/components/tech-icon";
import type { AppIcon, AwardDetails } from "@/lib/awards";
import { brandColor, brandLogos } from "@/lib/brand-logos";
import { devices } from "@/lib/devices";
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
/** how long the card takes to grow into the panel and back (ms); the card fade delays in `AwardCard` are timed against it */
const MORPH_DURATION = 500;

/** the clip-path that shows only the `card` part of the `panel`, with the panel's rounded corners */
function clipTo(card: DOMRect, panel: DOMRect, radius: string) {
    return `inset(${card.top - panel.top}px ${panel.right - card.right}px ${panel.bottom - card.bottom}px ${card.left - panel.left}px round ${radius})`;
}

/**
 * Grows the panel out of the card (or shrinks it back): the panel is clipped to the card's box and the clip opens up,
 * so its content never stretches; the section's height follows. The panel is opaque and sits above every other card,
 * so nothing shows through or overlaps it. Resolves when done.
 */
function morph({ stage, panel, card, collapsedHeight, opening }: { stage: HTMLElement; panel: HTMLElement; card: HTMLElement; collapsedHeight: number; opening: boolean }) {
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

    // the content arrives once the panel has room for it, and leaves before it shrinks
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
            morph({ stage, panel, card, collapsedHeight, opening: true }).then(() => (busy.current = false));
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
            // the closing frames hold their end state until the panel is gone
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
        morph({ stage, panel, card, collapsedHeight: gridRef.current.offsetHeight, opening: false }).then(done);
    }

    // five cards fill a three column grid (and a two column one on phones) when the first one spans two columns
    const wideOnPhone = awards.length % 2 === 1;
    const wideOnDesktop = awards.length % 3 === 2;

    return (
        <>
            {/* the panel and the grid share one cell, so the panel covers the grid exactly and the stage grows with whichever is taller */}
            <div ref={stageRef} className="grid">
                {panelOpen && <AwardPanel award={open} ref={panelRef} titleRef={titleRef} onClose={hide} />}
                {/* stays mounted under the panel: the cards keep their reveal state, and the panel closes onto them */}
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
                                    // the opened card stays above the panel and fades, so its content hands over to the panel's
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
                            <DrawerHeader className="items-center gap-0 pt-4 text-center">
                                <TechIcon name="" icon={inDrawer.tech} size={56} className="mb-4 size-14" />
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

/**
 * `covered`: the panel is open over the grid, so the card is hidden; `lifted`: it is the opened card, which stays above
 * the panel while it fades; `closing`: the panel is shrinking back, the card reappears as it lands.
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

    return (
        <button
            ref={ref}
            type="button"
            aria-label={t("open", { name: award.name })}
            onClick={onOpen}
            className={cn(
                "group/award @container relative flex h-full min-h-72 w-full flex-col items-center overflow-hidden rounded-tile bg-card text-center outline-none focus-visible:focus-ring md:min-h-80",
                "transition-opacity duration-300 ease-(--ease-apple) motion-reduce:transition-none",
                covered && "opacity-0",
                // on the way back the neighbors appear as the panel uncovers them, the opened card as the panel lands on it
                closing && (lifted ? "delay-250 duration-250" : "delay-100"),
            )}
        >
            <CardFace award={award} />
            <span aria-hidden="true" className="absolute right-4 bottom-4 flex size-9 items-center justify-center rounded-full bg-chip backdrop-blur-md transition-colors group-hover/award:bg-chip-hover md:right-5 md:bottom-5">
                <PlusIcon weight="bold" className="size-4" />
            </span>
        </button>
    );
}

/** gray semibold copy at the top of a picture card, like Apple's */
const headline = "relative px-6 pt-8 text-[17px] leading-snug font-semibold text-balance text-muted-foreground md:px-10 md:pt-10 md:text-[21px]";
/** pictures lean in a little on hover */
const lean = "transition-transform duration-700 ease-(--ease-apple) group-hover/award:scale-[1.03] motion-reduce:transition-none";
const gradients = { indigo: "text-gradient-indigo", meadow: "text-gradient-meadow" } as const;

/** what a card shows, by its style in config.ts: a picture with a headline, a big gradient figure, a feature line or an icon wall */
function CardFace({ award }: { award: AwardDetails }) {
    const t = useTranslations("Awards.cards");
    const { card } = award;

    switch (card.kind) {
        case "certificates":
            return (
                <span className="flex w-full flex-1" style={{ "--brand": award.color } as React.CSSProperties}>
                    {/* a big headline on the left, like Apple's Wallet card, its second sentence in the brand color (darkened on white to stay legible) */}
                    <span className="flex min-w-0 flex-1 items-center py-10 pr-2 pl-6 text-left md:pl-10">
                        <span className="font-heading text-[clamp(1.375rem,5cqi,2.5rem)] leading-[1.08] font-semibold tracking-[-0.015em] text-balance">
                            {t.rich("certificates", {
                                count: award.certificates.length,
                                issuer: award.certificateIssuer ?? "",
                                accent: (chunks) => <span className="text-[color-mix(in_oklch,var(--brand)_78%,black)] dark:text-(--brand)">{chunks}</span>,
                            })}
                        </span>
                    </span>
                    {/* on the right a phone with the Wallet app open, running off the card's bottom edge */}
                    <span aria-hidden="true" className="relative w-[42%] shrink-0">
                        <DeviceFrame device={devices[card.device]} sizes="(max-width: 768px) 40vw, 260px" className={cn("absolute top-8 left-[2%] w-[80%] max-w-64 origin-top md:top-10", lean)}>
                            <WalletScreen award={award} />
                        </DeviceFrame>
                    </span>
                </span>
            );

        case "device":
            return (
                <>
                    <p className={headline}>
                        {t.rich("device", {
                            // the logo stands in for the name; its own box keeps it inline, since Logoforge shows the dark copy with `dark:block`
                            logo: () => (
                                <span className="inline-block size-[1.2em] align-[-0.25em]">
                                    <TechIcon name={award.name} icon={award.tech} size={24} className="size-full" />
                                </span>
                            ),
                            count: award.projectCount,
                            project: award.screenshot?.title ?? "",
                        })}
                    </p>
                    {/* the device runs off the card's right and bottom edges, like Apple's product shots */}
                    <span aria-hidden="true" className="relative mt-6 w-full flex-1">
                        {award.screenshot && (
                            <DeviceFrame device={devices[card.device]} sizes="(max-width: 768px) 70vw, 460px" className={cn("absolute top-0 left-[16%] w-[125%] origin-top-left", lean)}>
                                <Image src={award.screenshot.src} alt="" fill sizes="(max-width: 768px) 70vw, 460px" className="object-cover object-top" />
                            </DeviceFrame>
                        )}
                    </span>
                </>
            );

        case "phone":
            return (
                <>
                    <p className={headline}>{award.tagline}</p>
                    {/* the phone stands in the middle and runs off the card's bottom edge */}
                    <span aria-hidden="true" className="relative mt-6 w-full flex-1">
                        <DeviceFrame device={devices[card.device]} sizes="(max-width: 768px) 40vw, 200px" className={cn("absolute top-0 left-1/2 w-[52%] max-w-60 -translate-x-1/2 origin-top", lean)}>
                            <PhoneScreen tech={award.tech} />
                        </DeviceFrame>
                    </span>
                </>
            );

        case "stat":
            return (
                <span className="flex w-full flex-1 flex-col items-center justify-center gap-1 px-6 py-10">
                    {card.icon && <TechIcon name="" icon={award.tech} size={56} className="mb-3 size-12 md:size-14" />}
                    <span className="text-[17px] font-semibold text-muted-foreground md:text-[21px]">{award.name}</span>
                    {/* sized by the card's width, so long words fit narrow cards */}
                    <span className="font-heading text-[clamp(2rem,16cqi,3.25rem)] leading-[1.08] font-semibold tracking-[-0.015em] text-balance hyphens-auto">
                        <span className={gradients[card.gradient]}>{award.caption}</span>
                    </span>
                    <span className="mt-1 text-[15px] font-semibold text-muted-foreground md:text-[17px]">{award.unit}</span>
                </span>
            );

        case "feature":
            return (
                <span className="flex w-full flex-1 flex-col items-center justify-center gap-6 px-8 pt-10 pb-14">
                    <TechIcon name="" icon={award.tech} size={80} className={cn("size-16 md:size-20", lean)} />
                    <p className="text-[17px] leading-snug font-semibold text-balance text-muted-foreground md:text-[21px]">{award.tagline}</p>
                </span>
            );

        case "apps":
            return (
                <>
                    {/* columns of app icons hang from the card's top, longest in the middle, pointing at the award's own icon; */}
                    {/* size containment keeps the columns from making the card taller, so they run off its top edge instead */}
                    <span aria-hidden="true" className="flex w-full flex-1 items-end justify-center gap-3 pb-4 [contain:size]">
                        {wallColumns(award.wall ?? []).map((column, c) => (
                            <span
                                key={c}
                                className="flex shrink-0 flex-col gap-3 transition-transform duration-700 ease-(--ease-apple) group-hover/award:translate-x-(--drift-x) group-hover/award:translate-y-(--drift-y) motion-reduce:transition-none"
                                style={
                                    {
                                        marginBottom: `${Math.abs(c - WALL_MIDDLE) * 0.8 + (c % 2) * 0.4}rem`,
                                        // on hover the columns make room for the growing icon: out from the middle, up by uneven amounts
                                        "--drift-x": `${(c - WALL_MIDDLE) * 0.15}rem`,
                                        "--drift-y": `${-(0.3 + ((c * 3) % 4) * 0.15)}rem`,
                                    } as React.CSSProperties
                                }
                            >
                                {column.map((app, i) => (
                                    <AppTile key={i} app={app} className="size-10" />
                                ))}
                            </span>
                        ))}
                    </span>
                    {award.app && (
                        <span className="mb-8 flex flex-col items-center gap-2 md:mb-9">
                            <AppTile app={award.app} large className={cn("size-16 md:size-18", lean)} />
                            <span className="text-[17px] font-semibold md:text-[19px]">{award.name}</span>
                        </span>
                    )}
                </>
            );
    }
}

/** how far each pass in the stack sits below the one behind it, in the screen's width: enough to show its top row */
const PASS_STEP = 13;

/** the Wallet app: its title and buttons, then the certificates as a stack of passes, the front one whole */
function WalletScreen({ award }: { award: AwardDetails }) {
    return (
        // the container is the bare screen, so the units inside are its width (padding on it would be in the card's units)
        <span className="@container absolute inset-0 bg-neutral-100 text-black">
            <span className="flex h-full flex-col px-[4cqi]">
                {/* the status bar, either side of the Dynamic Island, across the screen's full width */}
                <StatusBar island className="-mx-[4cqi] h-[16cqi]" />
                <span className="mt-[2cqi] flex items-center justify-between pl-[1cqi]">
                    <span className="text-[8.5cqi] font-bold tracking-tight">Wallet</span>
                    <span className="flex items-center gap-[2cqi]">
                        <span className="flex size-[10cqi] items-center justify-center rounded-full bg-white">
                            <PlusIcon weight="bold" className="size-[5cqi]" />
                        </span>
                        <span className="flex h-[10cqi] items-center gap-[4cqi] rounded-full bg-white px-[3cqi]">
                            <MagnifyingGlassIcon weight="bold" className="size-[5cqi]" />
                            <DotsThreeIcon weight="bold" className="size-[5cqi]" />
                        </span>
                    </span>
                </span>
                <span className="relative mt-[4cqi]">
                    {award.certificates.map((cert, i) => (
                        <CertificatePass key={cert.file} cert={cert} tech={award.tech} color={award.color} index={i} count={award.certificates.length} />
                    ))}
                </span>
            </span>
        </span>
    );
}

/**
 * A certificate as an Apple Wallet pass in the brand's color, drawn rather than a picture so it stays sharp at any size.
 * The passes behind show their top row (the brand mark and the certificate's title), the front one also its fields. They
 * get lighter towards the front and spread out on hover.
 */
function CertificatePass({ cert, tech, color, index, count }: { cert: AwardDetails["certificates"][number]; tech: string; color: string; index: number; count: number }) {
    const t = useTranslations("Awards.cards.pass");
    const depth = count - 1 - index;
    // "Shopware 6 Certified Backend Developer" → "Backend Developer"
    const title = cert.name.includes(" Certified ") ? cert.name.split(" Certified ")[1] : cert.name;
    const base = `color-mix(in oklch, ${color} ${100 - depth * 14}%, black)`;

    return (
        <span
            className="absolute inset-x-0 flex aspect-[1.586] flex-col rounded-[4.5cqi] px-[4cqi] pb-[4cqi] text-white transition-transform duration-700 ease-(--ease-apple) group-hover/award:translate-y-[calc(var(--index)*2.5cqi)] motion-reduce:transition-none"
            style={
                {
                    top: `${index * PASS_STEP}cqi`,
                    "--index": index,
                    background: `linear-gradient(160deg, color-mix(in oklch, ${base} 78%, white), ${base} 60%, color-mix(in oklch, ${base} 82%, black))`,
                    boxShadow: "0 -1.5cqi 4cqi -2.5cqi rgb(0 0 0 / 0.4), inset 0 1px 0 rgb(255 255 255 / 0.25)",
                } as React.CSSProperties
            }
        >
            {/* exactly the strip that shows behind the next pass (PASS_STEP) */}
            <span className="flex h-[13cqi] shrink-0 items-center gap-[2.5cqi]">
                <span className="size-[5.5cqi] shrink-0 bg-white" style={maskStyle(getSimpleIconsUrl(tech))} />
                <span className="truncate text-[4.2cqi] font-semibold">{title}</span>
            </span>
            <span className="mt-auto flex gap-[7cqi] text-left">
                {cert.validUntil && <PassField label={t("validUntil")} value={cert.validUntil} />}
                <PassField label={t("issuer")} value={cert.issuer} />
            </span>
        </span>
    );
}

function PassField({ label, value }: { label: string; value: string }) {
    return (
        <span className="flex flex-col">
            <span className="text-[2.8cqi] font-semibold tracking-wide text-white/70 uppercase">{label}</span>
            <span className="text-[4.4cqi] font-semibold">{value}</span>
        </span>
    );
}

/**
 * a phone's status bar in screen-width units, for the drawn app screens: the time and icons at its ends, or with `island`
 * each centered beside the iPhone's Dynamic Island (which spans the middle 31% of the screen), like iOS
 */
function StatusBar({ island, className }: { island?: boolean; className?: string }) {
    const icons = (
        <span className="flex items-center gap-[1.5cqi]">
            <CellSignalFullIcon weight="fill" className="size-[5.5cqi]" />
            <WifiHighIcon weight="bold" className="size-[5.5cqi]" />
            <BatteryFullIcon weight="fill" className="size-[7cqi]" />
        </span>
    );

    return (
        <span className={cn("flex shrink-0 items-center text-[5.5cqi] font-semibold", !island && "justify-between", className)}>
            {island ? (
                <>
                    <span className="flex flex-1 justify-center">9:41</span>
                    <span className="w-[31cqi] shrink-0" />
                    <span className="flex flex-1 justify-center">{icons}</span>
                </>
            ) : (
                <>
                    9:41
                    {icons}
                </>
            )}
        </span>
    );
}

const WALL_COLUMNS = 9;
const WALL_MIDDLE = (WALL_COLUMNS - 1) / 2;
/** icons per column, enough to reach past the card's top edge */
const WALL_DEPTH = 5;

/** where the white tiles go, as [column, row from the bottom]: apart from each other, all in view */
const WHITE_SPOTS = [
    [2, 1],
    [6, 0],
    [4, 2],
    [7, 2],
    [1, 3],
] as const;

/**
 * the wall's columns, from the left: the colored tiles fill it from the bottom row up and from the middle out, so the first
 * ones are in view; the white tiles take the WHITE_SPOTS, once each
 */
function wallColumns(wall: AppIcon[]) {
    const columns: AppIcon[][] = Array.from({ length: WALL_COLUMNS }, () => []);
    const colored = wall.filter((app) => app.finish !== "white");
    const white = wall.filter((app) => app.finish === "white");
    if (colored.length === 0) return columns;
    const middleOut = [...columns.keys()].sort((a, b) => Math.abs(a - WALL_MIDDLE) - Math.abs(b - WALL_MIDDLE) || a - b);
    let next = 0;
    for (let row = 0; row < WALL_DEPTH; row++) {
        for (const c of middleOut) {
            const spot = WHITE_SPOTS.findIndex(([column, r]) => column === c && r === row);
            columns[c].unshift(white[spot] ?? colored[next++ % colored.length]);
        }
    }
    return columns;
}

/** the phone's screen: the top of an app built with the tech, its logo as the header and its brand color on the controls */
function PhoneScreen({ tech }: { tech: string }) {
    const accent = brandColor(tech) ?? "black";

    return (
        <span className="@container absolute inset-0 flex flex-col bg-white px-[8cqi] text-black">
            {/* the status bar, either side of the camera */}
            <StatusBar className="h-[13cqi] px-[4cqi]" />
            <TechIcon name="" icon={tech} size={96} className="mx-auto mt-[6cqi] h-auto w-[30%]" />
            {/* a heading and a line of text */}
            <span className="mx-auto mt-[7cqi] h-[4.5cqi] w-[56%] shrink-0 rounded-full bg-black/85" />
            <span className="mx-auto mt-[3cqi] h-[3cqi] w-[74%] shrink-0 rounded-full bg-black/10" />
            {/* settings rows with switches */}
            <span className="mt-[7cqi] flex flex-col gap-[3cqi]">
                {[true, false, true, false].map((on, i) => (
                    <span key={i} className="flex items-center gap-[4cqi] rounded-[5cqi] bg-black/[0.04] p-[3.5cqi]">
                        <span className="size-[8cqi] shrink-0 rounded-[2.5cqi]" style={{ backgroundColor: i % 2 ? "rgb(0 0 0 / 0.1)" : accent }} />
                        <span className="h-[3cqi] flex-1 rounded-full bg-black/15" />
                        <span className="relative h-[7cqi] w-[12cqi] shrink-0 rounded-full" style={{ backgroundColor: on ? accent : "rgb(0 0 0 / 0.12)" }}>
                            <span className={cn("absolute top-[0.8cqi] size-[5.4cqi] rounded-full bg-white ring-1 ring-black/5", on ? "left-[5.8cqi]" : "left-[0.8cqi]")} />
                        </span>
                    </span>
                ))}
            </span>
        </span>
    );
}

/**
 * A tech as an app icon. Colored tiles are a gradient of its brand color (or one flat color) with a glow of the same color
 * under them, and the logo on top in its Logoforge one-color variant, white (black on light brand colors). White tiles have
 * a hairline border, a neutral shadow and the logo in its own colors (its light version, also in dark mode). Logos without a
 * one-color variant keep their own colors; brands missing on Logoforge use their SimpleIcons shape. The logo itself is never
 * recolored beyond that, nor shaded.
 */
function AppTile({ app, large, className }: { app: AppIcon; large?: boolean; className?: string }) {
    const logo = brandLogos[app.icon.toLowerCase()];
    const white = app.finish === "white";
    const ink = app.light ? "text-black/85" : "text-white";
    const glow = white ? "rgb(0 0 0 / 0.16)" : `color-mix(in oklch, ${app.color} ${large ? 75 : 70}%, transparent)`;
    const tile: React.CSSProperties = {
        background:
            app.finish === "gradient"
                ? `linear-gradient(160deg, color-mix(in oklch, ${app.color} 60%, white) 0%, ${app.color} 55%, color-mix(in oklch, ${app.color} 75%, black) 100%)`
                : white
                  ? "white"
                  : app.color,
        boxShadow: [large ? `0 14px 30px -10px ${glow}` : `0 6px 14px -5px ${glow}`, app.finish === "gradient" && "inset 0 1px 0 rgb(255 255 255 / 0.3)"]
            .filter(Boolean)
            .join(", "),
    };

    return (
        <span className={cn("relative block shrink-0 rounded-[22.5%]", white && "border border-black/10", className)} style={tile}>
            {white && logo ? (
                <logo.Logo title="" {...(logo.themed && { mode: "light" as const })} className="absolute top-[20%] left-[20%] size-[60%]" />
            ) : white ? (
                <span className="absolute inset-[22%]" style={{ backgroundColor: app.color, ...maskStyle(getSimpleIconsUrl(app.icon)) }} />
            ) : logo?.mono ? (
                <logo.Logo variant="mono" title="" className={cn("absolute top-[22%] left-[22%] size-[56%]", ink)} />
            ) : logo ? (
                <logo.Logo title="" className="absolute top-[20%] left-[20%] size-[60%]" />
            ) : (
                <span className={cn("absolute inset-[22%]", app.light ? "bg-black/85" : "bg-white")} style={maskStyle(getSimpleIconsUrl(app.icon))} />
            )}
        </span>
    );
}

/** paints an element in the shape of a SimpleIcons SVG (the fallback for brands missing on Logoforge) */
function maskStyle(src: string): React.CSSProperties {
    return {
        maskImage: `url(${src})`,
        WebkitMaskImage: `url(${src})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
    };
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
                    <div data-award-fade className="flex flex-col gap-1">
                        <TechIcon name="" icon={award.tech} size={56} className="mb-5 size-14" />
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
