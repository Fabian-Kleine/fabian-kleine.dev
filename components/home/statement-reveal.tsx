"use client";

import { useLayoutEffect, useRef } from "react";

import { container } from "@/components/section";
import { cn } from "@/lib/utils";

type StatementRevealProps = {
    title: string;
    /** plays inside the letters while they close in */
    video: string;
};

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/* a light ease on top of the exponential: the zoom keeps a constant feel and only settles at the end */
const easeOutQuad = (t: number) => 1 - (1 - t) ** 2;

/** how far into the letters the zoom starts (the mask text's scale at the top of the track) */
const START_SCALE = 250;
/** share of the track the zoom takes; the gradient headline fades in over the next FADE */
const ZOOM_END = 0.8;
const FADE = 0.15;

/*
 * one class string for both copies of the headline, so they wrap and line up the same. No text-balance: browsers
 * balance the plain mask text but not the gradient span (background-clip: text with box-decoration-break: clone),
 * so on phones the two broke into different lines and jumped at the handover
 */
const headline = "type-hero text-center";

/**
 * Apple's text reveal (the "M6. M5 Pro. M5 Max." film on apple.com): on a stage in the page's color, pinned for the track's length,
 * a layer of that color with the headline in the opposite one blends over a video (screen on white, multiply on black),
 * so the video only shows through the letters.
 * The letters start zoomed into the stem of the second word's first letter (the "B" of "Build") and close in, shrinking by a constant ratio per scroll step;
 * once they rest the real headline fades in over them with a gradient and the mask is switched off.
 * With reduced motion (or before the script runs) only the gradient headline shows.
 */
export function StatementReveal({ title, video }: StatementRevealProps) {
    const trackRef = useRef<HTMLElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const maskRef = useRef<HTMLDivElement>(null);
    const maskTextRef = useRef<HTMLParagraphElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);

    /* the scroll driver: styles go straight to the elements, no re-renders */
    useLayoutEffect(() => {
        const track = trackRef.current;
        const mask = maskRef.current;
        const text = maskTextRef.current;
        const heading = headingRef.current;
        const film = videoRef.current;
        const stage = stageRef.current;
        if (!track || !mask || !text || !heading || !film || !stage) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        let frame = 0;
        let onScreen = false;
        let showing = false;

        /* the film only plays while it can be seen: stage on screen, motion allowed, letters not yet handed over */
        const syncFilm = () => {
            const play = onScreen && showing && !reduced.matches;
            if (play && film.paused) film.play().catch(() => {});
            else if (!play && !film.paused) film.pause();
        };

        const update = () => {
            frame = 0;
            if (reduced.matches) {
                track.removeAttribute("data-ready");
                mask.style.visibility = "";
                film.style.visibility = "";
                text.style.scale = "";
                heading.style.opacity = "";
                showing = false;
                syncFilm();
                return;
            }
            track.setAttribute("data-ready", "");
            const rect = track.getBoundingClientRect();
            const p = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
            text.style.scale = String(START_SCALE ** (1 - easeOutQuad(clamp(p / ZOOM_END))));
            const fade = clamp((p - ZOOM_END) / FADE);
            heading.style.opacity = String(fade);
            /* the mask and the film go together: without the mask the whole film would show behind the headline */
            const done = fade >= 1 ? "hidden" : "visible";
            mask.style.visibility = done;
            film.style.visibility = done;
            showing = fade < 1;
            syncFilm();
        };

        /* zoom into the stem of the second word's first letter (the "B"), so the film starts inside a letter and never on a gap */
        const measureOrigin = () => {
            const node = text.firstChild?.firstChild;
            if (!(node instanceof Text) || node.length === 0) return;
            const scale = text.style.scale;
            text.style.scale = "1";
            const range = document.createRange();
            const at = node.data.indexOf(" ") + 1;
            range.setStart(node, at);
            range.setEnd(node, at + 1);
            const glyph = range.getBoundingClientRect();
            const box = text.getBoundingClientRect();
            text.style.transformOrigin = `${glyph.left + glyph.width * 0.18 - box.left}px ${glyph.top + glyph.height * 0.5 - box.top}px`;
            text.style.scale = scale;
        };

        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        const onResize = () => {
            measureOrigin();
            schedule();
        };

        measureOrigin();
        update();
        document.fonts.ready.then(onResize);
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", onResize);
        reduced.addEventListener("change", schedule);
        const observer = new IntersectionObserver((entries) => {
            onScreen = entries[entries.length - 1].isIntersecting;
            syncFilm();
        });
        observer.observe(stage);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", onResize);
            reduced.removeEventListener("change", schedule);
        };
    }, []);

    return (
        <section ref={trackRef} aria-labelledby="statement-title" className="group/statement relative h-[180vh] bg-background md:h-[250vh] motion-reduce:h-[70svh]">
            <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden motion-reduce:static motion-reduce:h-full">
                <video
                    ref={videoRef}
                    src={video}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                    className="absolute inset-0 hidden size-full object-cover group-data-ready/statement:block"
                />
                {/* the page's color everywhere but the letters: white with black letters screened over the video (light),
                    black with white letters multiplied over it (dark), either way the film only shows through the letters */}
                <div ref={maskRef} aria-hidden="true" className="invisible absolute inset-0 flex items-center bg-background mix-blend-screen group-data-ready/statement:visible dark:mix-blend-multiply">
                    <div className={container}>
                        <p ref={maskTextRef} className={headline}>
                            <span className="text-black dark:text-white">{title}</span>
                        </p>
                    </div>
                </div>
                <div className="absolute inset-0 flex items-center">
                    <div className={container}>
                        <h2 ref={headingRef} id="statement-title" className={cn(headline, "group-data-ready/statement:opacity-0")}>
                            <span className="text-gradient-statement">{title}</span>
                        </h2>
                    </div>
                </div>
            </div>
        </section>
    );
}
