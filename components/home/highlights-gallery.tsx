"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowCounterClockwiseIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { DeviceDuoFrame } from "@/components/home/device-duo-frame";
import { DeviceFrame } from "@/components/home/device-frame";
import { INTRO_COMPLETE_MS, playControlsIntro } from "@/components/home/highlights-intro";
import { isExternalUrl, useExternalMedia } from "@/lib/consent";
import type { Device, DeviceDuo, ShowcaseLayout } from "@/lib/devices";
import { cn } from "@/lib/utils";

/** how long a slide without a playing video (still image) stays before the gallery moves on */
const STILL_MS = 6000;
/** the caption is gone once its card is this fraction of a slide away from the active position */
const CAPTION_FADE = 2.5;

type Status = "playing" | "paused" | "ended";
/** the controls' entry: hidden until the gallery is half in view, then played once */
type Intro = "idle" | "running" | "done";

/** the controls' glass, centered so it grows from the middle */
const glass = "absolute top-1/2 left-1/2 size-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-chip";
/**
 * the glass's blur, only once the intro is over: iOS WebKit stops repainting backdrop-filter layers whose size
 * is animated inside the sticky, flying control, and leaves the shapes frozen mid-morph
 */
const blur = "backdrop-blur-sm backdrop-saturate-150";

export type HighlightSlide = {
    id: string;
    /** accessible name of the slide's dot, e.g. "Show Favorlist" */
    dotLabel: string;
    caption: React.ReactNode;
    /** project preview, shown on the screen of `device`; slides without media show `panel` and end the autoplay */
    media?: { title: string; img: string; video?: string; imgMobile?: string };
    /** a single device, or a duo whose phone shows `media.imgMobile` (else `img`) */
    device?: Device | DeviceDuo;
    layout: ShowcaseLayout;
    panel?: React.ReactNode;
};

type HighlightsGalleryProps = {
    slides: HighlightSlide[];
    label: string;
    labels: { nav: string; play: string; pause: string; replay: string };
};

/**
 * Apple "Highlights" gallery: big rounded cards with the media in a device mockup and the caption above,
 * beside or below it, the next card peeking in from the right, and a dot nav whose active dot fills while
 * the slide plays. Captions fade and fly in with the carousel's motion, so only the active card shows one.
 * Only the active slide's video plays; when it ends the gallery moves on. Clicking the media pauses or
 * resumes, clicking a peeking card brings it in. Slides stay visible outside the content width, so the parent has to clip overflow.
 */
export function HighlightsGallery({ slides, label, labels }: HighlightsGalleryProps) {
    const [api, setApi] = useState<CarouselApi>();
    const [index, setIndex] = useState(0);
    const [status, setStatus] = useState<Status>("playing");
    const [progress, setProgress] = useState(0);
    const [inView, setInView] = useState(false);
    const [intro, setIntro] = useState<Intro>("idle");
    const [failed, setFailed] = useState<Record<number, boolean>>({});
    const externalMedia = useExternalMedia();
    const rootRef = useRef<HTMLDivElement>(null);
    const videos = useRef<(HTMLVideoElement | null)[]>([]);
    const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
    const controlsRef = useRef<HTMLDivElement>(null);
    const blobRef = useRef<HTMLSpanElement>(null);
    const pillRef = useRef<HTMLDivElement>(null);
    const pillBgRef = useRef<HTMLSpanElement>(null);
    const playRef = useRef<HTMLDivElement>(null);
    const playBgRef = useRef<HTMLSpanElement>(null);
    // time spent on a still slide, kept across pauses
    const elapsed = useRef(0);
    const last = slides.length - 1;

    const playable = useCallback(
        (i: number) => {
            const video = slides[i]?.media?.video;
            return !!video && !failed[i] && (externalMedia || !isExternalUrl(video));
        },
        [slides, failed, externalMedia],
    );

    // follow the carousel: a new slide starts from the beginning, the closing panel ends the autoplay
    useEffect(() => {
        if (!api) return;
        const onSelect = () => {
            const i = api.selectedScrollSnap();
            elapsed.current = 0;
            setIndex(i);
            setProgress(0);
            setStatus((s) => (slides[i]?.media ? (s === "ended" ? "playing" : s) : s === "playing" ? "ended" : s));
        };
        api.on("select", onSelect);
        return () => {
            api.off("select", onSelect);
        };
    }, [api, slides]);

    // captions follow the carousel: they fade and fly with their distance from the active position, so only the active card shows one
    useEffect(() => {
        if (!api) return;
        const fade = () => {
            const position = api.scrollProgress();
            const snaps = api.scrollSnapList();
            const span = Math.max(snaps.length - 1, 1);
            snaps.forEach((snap, i) => {
                const el = slideRefs.current[i];
                if (!el) return;
                // in slides: positive while the card is right of the active position, negative once it has passed to the left
                const offset = Math.max(-1, Math.min((snap - position) * span, 1));
                const distance = Math.abs(offset);
                el.style.setProperty("--caption", String(Math.max(0, 1 - distance * CAPTION_FADE)));
                // the caption drifts against its card's motion: while the cards move right it leaves to the left and the
                // next one comes in from the right, and the other way round
                el.style.setProperty("--caption-x", String(-offset));
            });
        };
        fade();
        // `scroll` stops a frame short of the target, `settle` lands every card on its exact resting values
        api.on("scroll", fade).on("settle", fade).on("reInit", fade);
        return () => {
            api.off("scroll", fade).off("settle", fade).off("reInit", fade);
        };
    }, [api]);

    // play only while the gallery is on screen; reduced motion starts paused
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        let first = true;
        const observer = new IntersectionObserver(
            ([entry]) => {
                setInView(entry.isIntersecting);
                if (first && entry.isIntersecting) {
                    first = false;
                    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStatus((s) => (s === "playing" ? "paused" : s));
                }
            },
            { threshold: 0.3 },
        );
        observer.observe(root);
        return () => observer.disconnect();
    }, []);

    // the controls make their entry once, when half the gallery is in view
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.intersectionRatio < 0.5) return;
                observer.disconnect();
                setIntro("running");
            },
            { threshold: 0.5 },
        );
        observer.observe(root);
        return () => observer.disconnect();
    }, []);

    // before paint, so the controls never show at full size first; reduced motion only fades them in
    useLayoutEffect(() => {
        if (intro !== "running") return;
        const elements = {
            controls: controlsRef.current,
            blob: blobRef.current,
            pill: pillRef.current,
            pillBg: pillBgRef.current,
            play: playRef.current,
            playBg: playBgRef.current,
        };
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) elements.controls?.animate({ opacity: [0, 1] }, { duration: 250, easing: "linear" });
        else if (Object.values(elements).every(Boolean)) playControlsIntro(elements as { [K in keyof typeof elements]: HTMLElement });
        const timer = setTimeout(() => setIntro("done"), reduce ? 250 : INTRO_COMPLETE_MS);
        return () => clearTimeout(timer);
    }, [intro]);

    // drive the active slide: play its video (or time the still) and move on when it is done
    useEffect(() => {
        videos.current.forEach((video, i) => {
            if (!video || i === index) return;
            video.pause();
            if (video.currentTime > 0) video.currentTime = 0;
        });

        const video = playable(index) ? videos.current[index] : null;
        // the first slide starts once the controls have made their entry
        if (status !== "playing" || !inView || intro !== "done" || !slides[index]?.media) {
            video?.pause();
            return;
        }

        const advance = () => {
            if (index >= last) setStatus("ended");
            else api?.scrollTo(index + 1);
        };

        if (video) {
            video.addEventListener("ended", advance);
            video.play().catch((error: DOMException) => {
                // autoplay refused (power saving, data saver): wait for the visitor to press play
                if (error.name === "NotAllowedError") setStatus("paused");
            });
        }

        let frame = 0;
        const start = performance.now() - elapsed.current;
        const tick = (now: number) => {
            if (video) {
                setProgress(video.duration ? video.currentTime / video.duration : 0);
            } else {
                elapsed.current = now - start;
                if (elapsed.current >= STILL_MS) {
                    setProgress(1);
                    advance();
                    return;
                }
                setProgress(elapsed.current / STILL_MS);
            }
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(frame);
            video?.removeEventListener("ended", advance);
        };
    }, [api, index, last, status, inView, intro, slides, playable]);

    const replay = () => {
        elapsed.current = 0;
        setProgress(0);
        const first = videos.current[0];
        if (first) first.currentTime = 0;
        setStatus("playing");
        api?.scrollTo(0);
    };

    const toggle = () => {
        if (status === "playing") setStatus("paused");
        else if (status === "ended" || !slides[index]?.media) replay();
        else setStatus("playing");
    };

    const onMediaClick = (i: number) => {
        // Embla swallows the click that ends a drag, so this only runs for real clicks
        if (i === index) toggle();
        else api?.scrollTo(i);
    };

    const hasMedia = !!slides[index]?.media;
    const finished = status === "ended" || !hasMedia;
    // the closing panel has nothing to play, so its dot stays empty
    const fill = !hasMedia ? 0 : status === "ended" ? 1 : progress;
    const control = finished
        ? { icon: ArrowCounterClockwiseIcon, weight: "bold" as const, label: labels.replay }
        : status === "playing"
          ? { icon: PauseIcon, weight: "fill" as const, label: labels.pause }
          : { icon: PlayIcon, weight: "fill" as const, label: labels.play };

    return (
        <Carousel
            ref={rootRef}
            setApi={setApi}
            opts={{ align: "start", containScroll: false }}
            aria-label={label}
            // the bottom padding keeps the controls' resting place under the cards
            className="pb-21 **:data-[slot=carousel-content]:overflow-visible"
        >
            <CarouselContent className="-ml-5">
                {slides.map((slide, i) => {
                    const media = slide.media && (
                        playable(i) ? (
                            <video
                                ref={(el) => {
                                    videos.current[i] = el;
                                }}
                                src={slide.media.video}
                                muted
                                playsInline
                                poster={slide.media.img}
                                preload={i === index ? "auto" : "none"}
                                aria-label={slide.media.title}
                                onError={() => setFailed((f) => ({ ...f, [i]: true }))}
                                className="block size-full object-cover object-center"
                            />
                        ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={slide.media.img} alt={slide.media.title} loading="lazy" className="block size-full object-cover object-center" />
                        )
                    );

                    return (
                        <CarouselItem
                            key={slide.id}
                            ref={(el) => {
                                slideRefs.current[i] = el;
                            }}
                            aria-label={slide.dotLabel}
                            // tabbing into a peeking card's links brings that card in
                            onFocusCapture={() => i !== index && api?.scrollTo(i)}
                            style={{ "--caption": i === 0 ? 1 : 0, "--caption-x": i === 0 ? 0 : -1 } as React.CSSProperties}
                            className="basis-[88%] pl-5 sm:basis-[92%] xl:basis-full"
                        >
                            <article
                                className={cn(
                                    "flex aspect-[3/4] flex-col overflow-hidden rounded-tile bg-surface sm:aspect-[4/3] md:aspect-[16/10]",
                                    slide.layout === "side" && "md:flex-row",
                                    slide.layout === "bottom" && "flex-col-reverse",
                                )}
                            >
                                <div
                                    className={cn(
                                        "relative z-10 translate-x-[calc(var(--caption-x)*var(--caption-travel))] px-6 opacity-(--caption) [--caption-travel:6rem] motion-reduce:translate-x-0 sm:px-12 md:[--caption-travel:12rem]",
                                        slide.layout === "bottom" ? "pb-8 sm:pb-12" : "pt-8 sm:pt-12",
                                        slide.layout === "side" && "md:w-[38%] md:flex-none md:self-center md:pt-0 md:pr-0",
                                    )}
                                >
                                    {slide.caption}
                                </div>
                                <div className="relative min-h-0 flex-1">
                                    {slide.device && media ? (
                                        // the play/pause button below does the same for keyboard and screen readers
                                        <div
                                            onClick={() => onMediaClick(i)}
                                            className={cn(
                                                "absolute left-1/2 w-[88%] -translate-x-1/2 cursor-pointer md:w-[76%]",
                                                slide.layout === "bottom" ? "bottom-6 sm:bottom-10" : "top-6 sm:top-10",
                                                slide.layout === "side" && "md:top-1/2 md:left-[6%] md:w-[112%] md:translate-x-0 md:-translate-y-1/2",
                                                // a duo's phone stands at its right edge, so it stays inside the card instead of running off it
                                                slide.layout === "side" && "laptop" in slide.device && "md:left-0 md:w-[92%]",
                                                // and is taller than a lone laptop, so above or below the caption it gets a little narrower to fit the card
                                                slide.layout !== "side" && "laptop" in slide.device && "md:w-[66%]",
                                            )}
                                        >
                                            {"laptop" in slide.device ? (
                                                <DeviceDuoFrame
                                                    duo={slide.device}
                                                    sizes="(min-width: 1024px) 800px, 90vw"
                                                    phoneSizes="(min-width: 1024px) 160px, 18vw"
                                                    laptop={media}
                                                    phone={
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img src={slide.media?.imgMobile ?? slide.media?.img} alt="" loading="lazy" className="block size-full object-cover object-top" />
                                                    }
                                                />
                                            ) : (
                                                <DeviceFrame device={slide.device} sizes="(min-width: 1024px) 800px, 90vw">{media}</DeviceFrame>
                                            )}
                                        </div>
                                    ) : (
                                        // the panel lays itself out over the whole area under the caption and may run off the card's edges
                                        <div className="absolute inset-0">{slide.panel}</div>
                                    )}
                                </div>
                            </article>
                        </CarouselItem>
                    );
                })}
            </CarouselContent>

            {/* the controls stick to the bottom of the viewport from 120px below the cards' top edge down to their resting place */}
            <div className="pointer-events-none absolute inset-x-0 top-30 bottom-0 z-20 flex flex-col justify-end">
                <div
                    ref={controlsRef}
                    className={cn("pointer-events-auto sticky bottom-8 flex items-center justify-center gap-3.5 self-center", intro === "idle" && "invisible opacity-0")}
                >
                    {/* the intro's solid landing capsule, over the glass and under the content */}
                    <span
                        ref={blobRef}
                        aria-hidden
                        className="absolute top-1/2 left-1/2 z-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-chip-solid opacity-0"
                    />
                    {/* each control's glass sits on its own layer, so the shapes can morph while the content fades in on top */}
                    <div ref={pillRef} role="group" aria-label={labels.nav} className="relative flex h-11 items-center px-3">
                        <span ref={pillBgRef} aria-hidden className={cn(glass, intro === "done" && blur)} />
                        {slides.map((slide, i) => {
                            const active = i === index;
                            return (
                                <button
                                    key={slide.id}
                                    type="button"
                                    aria-label={slide.dotLabel}
                                    aria-current={active ? "true" : undefined}
                                    onClick={() => api?.scrollTo(i)}
                                    className="group/dot relative z-10 flex h-11 items-center rounded-full px-1.5 outline-none focus-visible:focus-ring"
                                >
                                    <span
                                        className={cn(
                                            "relative block h-2 overflow-hidden rounded-full bg-foreground/40 transition-[width,background-color] duration-500 ease-apple",
                                            active ? "w-12" : "w-2 group-hover/dot:bg-foreground/60",
                                        )}
                                    >
                                        {active && <span className="absolute inset-y-0 left-0 rounded-full bg-foreground/80" style={{ width: `${fill * 100}%` }} />}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    {/* the whole circle gives when pressed, not just the icon */}
                    <div ref={playRef} className="group/play relative size-11 transition-transform duration-200 has-[button:active]:scale-95">
                        <span ref={playBgRef} aria-hidden className={cn(glass, intro === "done" && blur, "transition-colors group-hover/play:bg-chip-hover")} />
                        <Button
                            variant="chip"
                            size="icon-xl"
                            onClick={toggle}
                            aria-label={control.label}
                            className="relative z-10 bg-transparent backdrop-blur-none hover:bg-transparent active:scale-100"
                        >
                            <control.icon weight={control.weight} />
                        </Button>
                    </div>
                </div>
            </div>
        </Carousel>
    );
}
