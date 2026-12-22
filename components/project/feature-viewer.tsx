"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
    ArrowCounterClockwiseIcon,
    CaretDownIcon,
    CaretUpIcon,
    CircleNotchIcon,
    CursorTextIcon,
    DatabaseIcon,
    ImageIcon,
    MapPinAreaIcon,
    PlayIcon,
    PlusCircleIcon,
    XIcon,
} from "@phosphor-icons/react/ssr";
import { DeviceDuoFrame } from "@/components/home/device-duo-frame";
import { DeviceFrame } from "@/components/home/device-frame";
import { GlassPhoneDuo } from "@/components/glassyui/glass-phone-duo";
import { Button } from "@/components/ui/button";
import {
    INTRO_MS,
    morph,
    playPillsIntro,
    playSlide,
    sizeOf,
    stopMorph,
    type Size,
    type StageMotion,
} from "@/components/project/feature-motion";
import { isExternalUrl, useExternalMedia } from "@/lib/consent";
import { devices, duos, isDuo } from "@/lib/devices";
import { cn } from "@/lib/utils";
import type { FeatureIcon, FeatureShot, ProjectFeature, Themed } from "@/types";

const icons: Record<FeatureIcon, typeof MapPinAreaIcon> = {
    "map-pin-area": MapPinAreaIcon,
    "cursor-text": CursorTextIcon,
    database: DatabaseIcon,
};

/** width to height of the folding phone's box (`.lg-phone-duo-body` in its stylesheet) */
const FOLD_ASPECT = 220 / 178;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** an image in one version, or one per theme that switches with the theme class, so it never flashes the wrong one */
function ThemedImg({ src, alt, className, ...props }: { src: Themed; alt: string } & Omit<React.ComponentProps<"img">, "src" | "alt">) {
    /* eslint-disable @next/next/no-img-element */
    if (typeof src === "string") return <img src={src} alt={alt} className={className} {...props} />;
    return (
        <>
            <img src={src.light} alt={alt} className={cn(className, "dark:hidden")} {...props} />
            <img src={src.dark} alt={alt} className={cn(className, "hidden dark:block")} {...props} />
        </>
    );
    /* eslint-enable @next/next/no-img-element */
}

/** where a feature's video is: loading, playing, resting on its last frame, or waiting for a press (reduced motion) */
type VideoStatus = "loading" | "playing" | "ended" | "ready";

/** a feature's video, when there is one and it may load */
const playableVideo = (shot: FeatureShot, externalMedia: boolean) =>
    shot.video && !shot.mockup && (externalMedia || !isExternalUrl(shot.video)) ? shot.video : undefined;

/** what a feature shows on the stage: an icon, a video or a screenshot, on a device's screen or on its own */
function Slide({
    shot,
    alt,
    shown,
    motion,
    soon,
    videoRef,
    onStatus,
}: {
    shot: FeatureShot;
    alt: string;
    shown: boolean;
    /** how the stage changes when this slide comes or goes */
    motion: StageMotion;
    soon: string;
    videoRef: (el: HTMLVideoElement | null) => void;
    onStatus?: (status: VideoStatus) => void;
}) {
    const slideRef = useRef<HTMLDivElement>(null);
    const lastShown = useRef(shown);
    const externalMedia = useExternalMedia();

    // animate only a change: the first render shows the start view as it is
    useLayoutEffect(() => {
        const el = slideRef.current;
        if (!el || lastShown.current === shown) return;
        lastShown.current = shown;
        playSlide(el, shown, motion, reducedMotion());
    }, [shown, motion]);

    // a video from a third-party host waits for consent; until then its screenshot stands in
    const video = playableVideo(shot, externalMedia);
    const poster = typeof shot.img === "object" ? shot.img.light : shot.img;
    const duo = shot.device && isDuo(shot.device) ? duos[shot.device] : null;
    const device = shot.device && !isDuo(shot.device) ? devices[shot.device] : null;
    const Icon = shot.icon ? icons[shot.icon] : null;

    // on a screen the media fills it; on its own it keeps its shape and fits the stage
    const mediaClass = device || duo
        ? "block size-full object-cover object-top"
        : "block max-h-[100cqh] max-w-full rounded-card shadow-product";
    const media = video ? (
        <video
            ref={videoRef}
            src={video}
            poster={poster}
            muted
            playsInline
            preload="none"
            aria-label={alt}
            onWaiting={() => onStatus?.("loading")}
            onPlaying={() => onStatus?.("playing")}
            onEnded={() => onStatus?.("ended")}
            className={mediaClass}
        />
    ) : shot.img ? (
        <ThemedImg src={shot.img} alt={alt} loading="lazy" className={mediaClass} />
    ) : null;

    return (
        <div
            ref={slideRef}
            aria-hidden={!shown}
            className={cn(
                // a size container, so the content can fit inside it whatever its shape
                "absolute inset-[4%] flex items-center justify-center [container-type:size]",
                shown ? "visible opacity-100" : "invisible opacity-0",
            )}
        >
            {shot.fold ? (
                // closed while hidden, so it unfolds from its cover each time the slide comes in
                <GlassPhoneDuo
                    screenSrc={shot.fold.screen}
                    coverSrc={shot.fold.cover}
                    screenAlt={alt}
                    coverAlt={alt}
                    open={shown}
                    className="flex-none"
                    style={{ width: `min(100cqw, 100cqh * ${FOLD_ASPECT})` }}
                />
            ) : Icon ? (
                <div className="flex flex-col items-center gap-[4cqh] text-center">
                    <Icon aria-hidden className="size-[min(40cqw,40cqh)] text-primary" />
                    {shot.caption && <p className="type-title text-primary">{shot.caption}</p>}
                </div>
            ) : shot.mockup ? (
                // a device picture with the screenshot already edited onto its screen
                <ThemedImg src={shot.mockup} alt={alt} loading="lazy" className="block max-h-[100cqh] max-w-full" />
            ) : media && duo ? (
                <DeviceDuoFrame
                    duo={duo}
                    sizes="(min-width: 768px) 720px, 92vw"
                    phoneSizes="(min-width: 768px) 140px, 18vw"
                    style={{ width: `min(100cqw, 100cqh * ${duo.width / duo.height})` }}
                    className="flex-none"
                    laptop={media}
                    phone={
                        (shot.imgMobile ?? shot.img) && (
                            <ThemedImg src={(shot.imgMobile ?? shot.img)!} alt="" loading="lazy" className="block size-full object-cover object-top" />
                        )
                    }
                />
            ) : media && device ? (
                <DeviceFrame
                    device={device}
                    sizes="(min-width: 768px) 720px, 92vw"
                    style={{ width: `min(100cqw, 100cqh * ${device.width / device.height})` }}
                    className="flex-none"
                >
                    {media}
                </DeviceFrame>
            ) : media ? (
                media
            ) : (
                <div className="flex aspect-[4/3] w-[min(100cqw,100cqh*4/3)] flex-col items-center justify-center gap-3 rounded-tile bg-chip text-muted-foreground">
                    <ImageIcon className="size-8" />
                    <span className="text-sm font-semibold">{soon}</span>
                </div>
            )}
        </div>
    );
}

type FeatureViewerProps = {
    /** what the stage shows before a feature is picked */
    start: FeatureShot;
    title: string;
    features: ProjectFeature[];
    labels: { group: string; close: string; previous: string; next: string; soon: string; play: string; replay: string; loading: string };
};

/**
 * Apple product-viewer style features: a stack of pills beside a stage. Opening a pill springs it into a card
 * with the feature's text while the stage changes to its slide: between features the slides pass by from right to
 * left, opening from the start view zooms in and closing back to it zooms out. A slide shows an icon with a caption, a
 * video or a screenshot; video and screenshot can sit on a device's screen or stand on their own. A video plays
 * once from the start whenever its slide is shown and rests on its last frame; its card then offers a replay.
 * A feature with none of these shows a placeholder.
 */
export function FeatureViewer({ start, title, features, labels }: FeatureViewerProps) {
    const id = useId();
    const [open, setOpen] = useState<number | null>(null);
    const [videoStatus, setVideoStatus] = useState<VideoStatus>("loading");
    const [motion, setMotion] = useState<StageMotion>("slide");
    const externalMedia = useExternalMedia();
    const [intro, setIntro] = useState<"idle" | "running" | "done">("idle");

    const rootRef = useRef<HTMLDivElement>(null);
    const controlsRef = useRef<HTMLDivElement>(null);
    const circleRef = useRef<HTMLSpanElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const pillRefs = useRef<(HTMLLIElement | null)[]>([]);
    const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
    // pill sizes before a change, to spring from
    const before = useRef<Size[] | null>(null);
    const moveFocus = useRef(false);
    const lastOpen = useRef<number | null>(null);
    // one per slide: 0 is the start view, then one per feature
    const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

    const shown = open === null ? 0 : open + 1;

    const select = (next: number | null, focus = false) => {
        if (next === open) return;
        before.current = pillRefs.current.map((pill) => (pill ? sizeOf(pill) : { width: 0, height: 0 }));
        pillRefs.current.forEach((pill) => pill && stopMorph(pill));
        moveFocus.current = focus;
        lastOpen.current = open;
        setVideoStatus(reducedMotion() ? "ready" : "loading");
        setMotion(open === null ? "zoom-in" : next === null ? "zoom-out" : "slide");
        setOpen(next);
    };

    const playVideo = (video: HTMLVideoElement) => {
        video.currentTime = 0;
        // a refused autoplay leaves it to a press
        video.play().catch(() => setVideoStatus("ready"));
    };

    // the shown slide's video plays from the start, the others stop; reduced motion waits for a press
    useEffect(() => {
        videoRefs.current.forEach((video, i) => {
            if (!video) return;
            if (i === shown && !reducedMotion()) playVideo(video);
            else video.pause();
        });
    }, [shown, externalMedia]);

    // spring every pill whose size changed; it is layout, so the pills below move along
    useLayoutEffect(() => {
        const from = before.current;
        before.current = null;
        if (!from || reducedMotion()) return;
        pillRefs.current.forEach((pill, i) => pill && morph(pill, from[i], sizeOf(pill)));
    }, [open]);

    // keyboard users land on the close button, and back on their pill once it closes
    useEffect(() => {
        if (!moveFocus.current) return;
        moveFocus.current = false;
        if (open !== null) closeRef.current?.focus({ preventScroll: true });
        else if (lastOpen.current !== null) buttonRefs.current[lastOpen.current]?.focus({ preventScroll: true });
    }, [open]);

    // the pills make their entry once, when the viewer is well in view
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.intersectionRatio < 0.4) return;
                observer.disconnect();
                setIntro("running");
            },
            { threshold: 0.4 },
        );
        observer.observe(root);
        return () => observer.disconnect();
    }, []);

    // once it is out of view it goes back to the start view at once, so a reader coming back finds it as it began
    const openRef = useRef(open);
    // where the viewer's bottom edge was before a reset above the window
    const bottomBefore = useRef<number | null>(null);
    useEffect(() => {
        openRef.current = open;
    }, [open]);
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting || openRef.current === null) return;
            pillRefs.current.forEach((pill) => pill && stopMorph(pill));
            before.current = null;
            // a keyboard user inside goes back to their pill
            moveFocus.current = root.contains(document.activeElement);
            lastOpen.current = openRef.current;
            // closing the card can change the viewer's height; above the window that would move the page
            const bottom = root.getBoundingClientRect().bottom;
            if (bottom <= 0) bottomBefore.current = bottom;
            setVideoStatus(reducedMotion() ? "ready" : "loading");
            setMotion("none");
            setOpen(null);
        });
        observer.observe(root);
        return () => observer.disconnect();
    }, []);
    // so the page is scrolled back by as far as it moved: scroll anchoring may have done that already (then
    // nothing moved), or not at all (Safari has none, and the reveals in view can suppress it in Chrome)
    useLayoutEffect(() => {
        const bottom = bottomBefore.current;
        bottomBefore.current = null;
        if (bottom === null || !rootRef.current) return;
        const moved = rootRef.current.getBoundingClientRect().bottom - bottom;
        if (moved) scrollBy({ top: moved, behavior: "instant" });
    }, [open]);

    useLayoutEffect(() => {
        if (intro !== "running") return;
        const reduce = reducedMotion();
        const pills = pillRefs.current.filter((pill) => !!pill);
        const buttons = buttonRefs.current.filter((button) => !!button);
        if (reduce) controlsRef.current?.animate({ opacity: [0, 1] }, { duration: 250, easing: "linear" });
        else if (circleRef.current) playPillsIntro(circleRef.current, pills, buttons);
        const timer = setTimeout(() => setIntro("done"), reduce ? 250 : INTRO_MS);
        return () => clearTimeout(timer);
    }, [intro]);

    const onKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === "Escape" && open !== null) select(null, true);
    };

    const slides = [
        { key: "start", shot: start, alt: title },
        ...features.map((feature) => ({ key: feature.title, shot: feature as FeatureShot, alt: feature.title })),
    ];

    return (
        <div ref={rootRef} onKeyDown={onKeyDown} className="grid items-center gap-8 md:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] md:gap-12">
            {/* the stage; it keeps its shape while the screenshots on it change */}
            <div className="relative aspect-4/3 overflow-hidden md:col-start-2 md:row-start-1">
                {slides.map((slide, i) => (
                    <Slide
                        key={slide.key}
                        shot={slide.shot}
                        alt={slide.alt}
                        shown={i === shown}
                        motion={motion}
                        soon={labels.soon}
                        videoRef={(el) => {
                            videoRefs.current[i] = el;
                        }}
                        onStatus={i === shown ? setVideoStatus : undefined}
                    />
                ))}
            </div>

            <div ref={controlsRef} className={cn("flex items-start gap-3 md:col-start-1 md:row-start-1", intro === "idle" && "invisible")}>
                {/* close and step through while a feature is open; inert, not hidden, so focus can land on it at once */}
                <div
                    inert={open === null}
                    className={cn(
                        "flex flex-none flex-col items-center gap-3 transition-[scale,opacity] duration-250 ease-out",
                        open === null ? "scale-0 opacity-0" : "scale-100 opacity-100",
                    )}
                >
                    <Button ref={closeRef} variant="chip" size="icon-xl" aria-label={labels.close} onClick={() => select(null, true)}>
                        <XIcon weight="bold" />
                    </Button>
                    <div className="flex flex-col rounded-full bg-chip backdrop-blur-md">
                        <Button
                            variant="ghost"
                            size="icon-xl"
                            aria-label={labels.previous}
                            disabled={!open}
                            onClick={() => open && select(open - 1)}
                            className="hover:bg-chip-hover"
                        >
                            <CaretUpIcon weight="bold" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon-xl"
                            aria-label={labels.next}
                            disabled={open === null || open === features.length - 1}
                            onClick={() => open !== null && select(open + 1)}
                            className="hover:bg-chip-hover"
                        >
                            <CaretDownIcon weight="bold" />
                        </Button>
                    </div>
                </div>

                {/* a size container, so a pill's label is limited by the column and not by the pill's springing width */}
                <ul aria-label={labels.group} className="relative flex min-w-0 flex-1 flex-col items-start gap-3 [container-type:inline-size]">
                    {/* the intro's circle, where the first pill will be */}
                    <span ref={circleRef} aria-hidden className="absolute top-0 left-0 size-14 rounded-full bg-chip-solid opacity-0" />
                    {features.map((feature, i) => {
                        const expanded = open === i;
                        const hasVideo = !!playableVideo(feature, externalMedia);
                        // hidden while the clip plays; it fades in once the clip ends, or shows the load
                        const controlShown = expanded && videoStatus !== "playing";
                        return (
                            <li
                                key={feature.title}
                                ref={(el) => {
                                    pillRefs.current[i] = el;
                                }}
                                className={cn(
                                    "relative overflow-hidden rounded-tile bg-chip backdrop-blur-md",
                                    expanded ? "w-full max-w-100" : "w-fit max-w-full",
                                )}
                            >
                                <button
                                    ref={(el) => {
                                        buttonRefs.current[i] = el;
                                    }}
                                    type="button"
                                    aria-expanded={expanded}
                                    aria-controls={`${id}-${i}`}
                                    inert={expanded}
                                    // the pill turns inert once open, so focus moves on to the close button
                                    onClick={() => select(i, true)}
                                    className={cn(
                                        "flex h-14 max-w-[100cqw] items-center gap-2 rounded-tile pr-8 pl-3.5 text-left text-[17px] leading-5.25 font-semibold outline-none focus-visible:focus-ring focus-visible:-outline-offset-4",
                                        // the open card shows its text only; the pill steps out of its layout
                                        expanded
                                            ? "absolute top-0 left-0 opacity-0 [transition:opacity_200ms_ease-out]"
                                            : "[transition:opacity_300ms_ease-out_200ms]",
                                    )}
                                >
                                    <PlusCircleIcon weight="fill" className="size-6 flex-none" />
                                    <span
                                        className={cn(
                                            "truncate",
                                            expanded ? "scale-80 [transition:scale_300ms_ease-out]" : "[transition:scale_300ms_ease-out_200ms]",
                                        )}
                                    >
                                        {feature.title}
                                    </span>
                                </button>
                                <div
                                    id={`${id}-${i}`}
                                    inert={!expanded}
                                    // closed, the text keeps the card's width, so it does not reflow while the shape springs
                                    className={cn(!expanded && "absolute top-0 left-0 w-100 max-w-[calc(100vw-6.5rem)]")}
                                >
                                    <div
                                        className={cn(
                                            "px-7 py-6 motion-reduce:transition-none",
                                            expanded
                                                ? "translate-y-0 opacity-100 [transition:translate_420ms_ease-out,opacity_420ms_ease-out_250ms]"
                                                : "translate-y-6 opacity-0 [transition:translate_300ms_ease-out,opacity_200ms_ease-out]",
                                        )}
                                    >
                                        <p className="text-[17px] leading-[1.47] font-semibold text-muted-foreground">
                                            <strong className="font-semibold text-foreground">{feature.title}.</strong> {feature.text}
                                        </p>
                                        {hasVideo && (
                                            <Button
                                                size="icon"
                                                aria-label={
                                                    videoStatus === "loading" ? labels.loading : videoStatus === "ended" ? labels.replay : labels.play
                                                }
                                                aria-busy={videoStatus === "loading"}
                                                inert={!controlShown}
                                                onClick={() => {
                                                    const video = videoRefs.current[i + 1];
                                                    if (!video || videoStatus === "loading") return;
                                                    setVideoStatus("loading");
                                                    playVideo(video);
                                                }}
                                                className={cn(
                                                    "mt-4 bg-foreground text-background hover:bg-foreground/85 [transition:opacity_400ms_ease-in-out,scale_200ms]",
                                                    controlShown ? "opacity-100" : "opacity-0",
                                                )}
                                            >
                                                {videoStatus === "loading" ? (
                                                    <CircleNotchIcon weight="bold" className="animate-[spin_850ms_steps(8)_infinite]" />
                                                ) : videoStatus === "ended" ? (
                                                    <ArrowCounterClockwiseIcon weight="bold" />
                                                ) : (
                                                    <PlayIcon weight="fill" />
                                                )}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}
