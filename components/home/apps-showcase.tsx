"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { DownloadSimpleIcon, ImageIcon } from "@phosphor-icons/react";

import { VibeCoded } from "@/components/app/vibe-coded";
import { Button } from "@/components/ui/button";
import { ChevronLink } from "@/components/chevron-link";
import { DeviceFrame } from "@/components/home/device-frame";
import { ThemedImg } from "@/components/themed-img";
import { devices } from "@/lib/devices";
import { cn } from "@/lib/utils";
import type { App } from "@/lib/apps";

export type ShowcaseApp = Pick<App, "route" | "title" | "description" | "icon" | "img" | "download" | "platform" | "language" | "version" | "vibeCoded"> & {
    /** the app's color as a CSS color (`appColors`), for its specs */
    accent: string;
};

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** 0 before `from`, 1 after `to`, linear in between */
const ramp = (t: number, from: number, to: number) => clamp((t - from) / (to - from));

/** the global nav's height (DESIGN.md: 44px), the least the pinned stage keeps from the window's top */
const NAV = 44;
/** scroll length per handover, in window heights */
const STEP = 1;
/*
 * One handover, in app units around its midpoint: the text fades out, then the screens cross-fade, then the new text
 * fades in, one thing at a time (blended screenshots look fine, blended text does not). Outside it the app holds.
 */
const TEXT_OUT = [-0.3, -0.1] as const;
const SCREEN = [-0.1, 0.1] as const;
const TEXT_IN = [0.1, 0.3] as const;

/**
 * The apps band's stage, after the chip section of Apple's MacBook Pro page: a MacBook on the left (running off the
 * window's edge on large screens) with the app's screenshot on its desktop; on the right a row of every app's icon
 * (the one in focus in color, the others gray), then the app's name, description, links and specs in its color.
 * With more than one app the stage is pinned in the middle of the window and the scroll position plays the handovers
 * directly (scrubbed, so scrolling back plays them in reverse); the icons jump to an app.
 */
export function AppsShowcase({ apps }: { apps: ShowcaseApp[] }) {
    const tPage = useTranslations("AppPage");
    const tApps = useTranslations("Apps");
    const tHome = useTranslations("Home");
    const trackRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const screens = useRef<(HTMLDivElement | null)[]>([]);
    const texts = useRef<(HTMLDivElement | null)[]>([]);
    const icons = useRef<(HTMLButtonElement | null)[]>([]);
    const [active, setActive] = useState(0);
    const many = apps.length > 1;

    useEffect(() => {
        const track = trackRef.current;
        const stage = stageRef.current;
        if (!many || !track || !stage) return;
        const n = apps.length;
        let frame = 0;

        const update = () => {
            frame = 0;
            /* pinned in the middle of the window (but under the nav), at its own height, so no gap opens before it pins */
            const top = Math.max(NAV, (window.innerHeight - stage.offsetHeight) / 2);
            stage.style.top = `${top}px`;
            const rect = track.getBoundingClientRect();
            const p = clamp((top - rect.top) / Math.max(1, rect.height - stage.offsetHeight));
            /* the playhead in app units: 0 is the first app, n - 1 the last, the handovers at the halves */
            const t = p * (n - 1);

            /* the screens are stacked in order, so each fades in over the one before, which stays opaque underneath */
            const shown = apps.map((_, i) => (i === 0 ? 1 : ramp(t, i - 0.5 + SCREEN[0], i - 0.5 + SCREEN[1])));
            apps.forEach((_, i) => {
                const textIn = i === 0 ? 1 : ramp(t, i - 0.5 + TEXT_IN[0], i - 0.5 + TEXT_IN[1]);
                const textOut = i === n - 1 ? 1 : 1 - ramp(t, i + 0.5 + TEXT_OUT[0], i + 0.5 + TEXT_OUT[1]);
                /* how much of this app's screen is in view: its own, minus what the next one covers */
                const focus = clamp(shown[i] - (shown[i + 1] ?? 0));
                screens.current[i]?.style.setProperty("opacity", String(shown[i]));
                texts.current[i]?.style.setProperty("opacity", String(Math.min(textIn, textOut)));
                icons.current[i]?.style.setProperty("--focus", String(focus));
            });
            setActive(Math.min(n - 1, Math.max(0, Math.round(t))));
        };

        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
        };
    }, [many, apps]);

    /* scrolls to where an app holds */
    const show = (index: number) => {
        const track = trackRef.current;
        const stage = stageRef.current;
        if (!track || !stage) return;
        const pinned = parseFloat(stage.style.top) || NAV;
        const start = track.getBoundingClientRect().top + window.scrollY - pinned;
        const span = track.offsetHeight - stage.offsetHeight;
        window.scrollTo({ top: start + span * (index / (apps.length - 1)) });
    };

    return (
        <div ref={trackRef}>
            <div ref={stageRef} className={cn(many && "sticky top-11")}>
                <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16">
                    {/* on large screens the laptop grows past its column by the window's left gutter (outside the 1260px container
                        and its 1.5rem padding) plus a fifth of the column, so it always runs off the window's left edge */}
                    <DeviceFrame
                        device={devices["macbook-pro"]}
                        sizes="(min-width: 1024px) 1100px, 100vw"
                        className="w-full lg:-ml-[calc(max(0px,(100vw-1260px)/2)+1.5rem+22%)] lg:w-[calc(100%+max(0px,(100vw-1260px)/2)+1.5rem+22%)]"
                    >
                        {/* each app on a desktop: the wallpaper, its screenshot as a window in the middle */}
                        {apps.map((app, i) => (
                            <div
                                key={app.route}
                                ref={(el) => { screens.current[i] = el; }}
                                aria-hidden={i !== active}
                                className="absolute inset-0 flex items-center justify-center bg-(image:--wallpaper) p-[7%]"
                                style={{ opacity: i === 0 ? 1 : 0 }}
                            >
                                {app.img ? (
                                    <ThemedImg src={app.img} alt={app.title} className="block h-auto max-h-full w-auto max-w-full rounded-control shadow-product" />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-white/80">
                                        <ImageIcon aria-hidden className="size-8" />
                                        <span className="text-sm">{tPage("screenshotSoon")}</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </DeviceFrame>

                    <div className="flex flex-col items-center gap-8 text-center lg:items-start lg:text-left">
                        {/* every app's icon; the one in focus in color, the others gray (--focus follows the scroll) */}
                        <div className="flex flex-wrap justify-center gap-4 lg:justify-start">
                            {apps.map((app, i) => (
                                <button
                                    key={app.route}
                                    ref={(el) => { icons.current[i] = el; }}
                                    type="button"
                                    disabled={!many}
                                    onClick={() => show(i)}
                                    aria-label={tHome("projects.show", { title: app.title })}
                                    aria-current={i === active}
                                    className="rounded-[22%] transition-transform duration-300 ease-(--ease-apple) focus-visible:focus-ring enabled:hover:scale-105 disabled:cursor-default"
                                    style={{ "--focus": i === 0 ? 1 : 0 } as React.CSSProperties}
                                >
                                    <Image
                                        src={app.icon}
                                        alt=""
                                        width={256}
                                        height={256}
                                        className="size-14 grayscale-[calc(1-var(--focus))] drop-shadow-app-icon opacity-[calc(0.45+0.55*var(--focus))] lg:size-16"
                                    />
                                </button>
                            ))}
                        </div>

                        {/* every app's details in one grid cell, so the column keeps the tallest one's height */}
                        <div className="grid w-full">
                            {apps.map((app, i) => (
                                <div
                                    key={app.route}
                                    ref={(el) => { texts.current[i] = el; }}
                                    aria-hidden={i !== active}
                                    inert={i !== active}
                                    className="flex flex-col items-center gap-5 [grid-area:1/1] lg:items-start"
                                    style={{ opacity: i === 0 ? 1 : 0 }}
                                >
                                    <h3 className="type-title">{app.title}</h3>
                                    <p className="max-w-md text-[17px] text-muted-foreground text-pretty">{app.description}</p>
                                    <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4 lg:justify-start">
                                        <Button asChild size="xl">
                                            <a href={app.download} target="_blank" rel="noopener noreferrer">
                                                <DownloadSimpleIcon data-icon="inline-start" />
                                                {tPage("download")}
                                            </a>
                                        </Button>
                                        <ChevronLink href={`/apps/${app.route}`} className="text-[17px]">{tApps("learnMore")}</ChevronLink>
                                    </div>
                                    {/* the specs, in the app's color */}
                                    <dl className="mt-3 grid w-full max-w-md grid-cols-3 gap-4 border-t border-foreground/10 pt-5 text-left">
                                        {[
                                            { term: tApps("platform"), value: app.platform },
                                            { term: tApps("language"), value: app.language.name },
                                            ...(app.version ? [{ term: tHome("apps.version"), value: app.version }] : []),
                                        ].map(({ term, value }) => (
                                            <div key={term} className="flex flex-col gap-1">
                                                <dt className="text-xs text-muted-foreground">{term}</dt>
                                                <dd className="text-[15px] font-semibold text-balance" style={{ color: app.accent }}>{value}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                    {app.vibeCoded && <p className="text-xs"><VibeCoded /></p>}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            {/* the scroll the stage stays pinned for (a sticky element cannot move into its parent's padding, so a spacer) */}
            {many && <div aria-hidden="true" style={{ height: `${(apps.length - 1) * STEP * 100}svh` }} />}
        </div>
    );
}
