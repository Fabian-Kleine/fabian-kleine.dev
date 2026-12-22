"use client";

import { useSyncExternalStore } from "react";

/*
 * Shared by the expandable card grids (specialties, the stack's notes): on md and up a card grows into a panel over its grid,
 * on phones it opens a bottom drawer instead. Elements marked `data-morph-fade` in the panel fade in once it has room.
 */

const desktopQuery = "(min-width: 48rem)";

function subscribeDesktop(onChange: () => void) {
    const query = window.matchMedia(desktopQuery);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

/** md and up: the card expands over the grid; below: a bottom drawer */
export function useDesktop() {
    return useSyncExternalStore(subscribeDesktop, () => window.matchMedia(desktopQuery).matches, () => false);
}

/** room for the fixed nav when scrolling the panel into view */
export const NAV_OFFSET = 60;
/** how long the card takes to grow into the panel and back (ms); card fade delays are timed against it */
export const MORPH_DURATION = 500;

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** the clip-path that shows only the `card` part of the `panel`, with the panel's rounded corners */
function clipTo(card: DOMRect, panel: DOMRect, radius: string) {
    return `inset(${card.top - panel.top}px ${panel.right - card.right}px ${panel.bottom - card.bottom}px ${card.left - panel.left}px round ${radius})`;
}

/**
 * Grows the panel out of the card (or shrinks it back): the panel is clipped to the card's box and the clip opens up,
 * so its content never stretches; the stage's height follows. The panel is opaque and sits above every other card,
 * so nothing shows through or overlaps it. Resolves when done.
 */
export function morph({ stage, panel, card, collapsedHeight, opening }: { stage: HTMLElement; panel: HTMLElement; card: HTMLElement; collapsedHeight: number; opening: boolean }) {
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
    for (const el of panel.querySelectorAll("[data-morph-fade]")) {
        animations.push(
            el.animate([{ opacity: opening ? 0 : 1 }, { opacity: opening ? 1 : 0 }], opening ? { duration: 300, delay: 180, easing, fill: "backwards" } : { duration: 150, easing, fill: "forwards" }),
        );
    }

    return Promise.allSettled(animations.map((animation) => animation.finished)).then(() => animations);
}
