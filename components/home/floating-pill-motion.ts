/*
 * The stack section's floating pill, unfolding and folding like apple.com's floating "Compare all models" pill
 * (the MacBook Neo page). Every move is a damped spring: the chip flies up from below on the Highlights gallery
 * controls' spring (highlights-intro.ts), overshooting its place and settling, and the dot and the stretch overshoot a
 * little once before they settle; the chip stays solid while it moves, then turns into glass. Opening:
 *   0ms    the round chip flies up from below the window and fades in, a small blue dot inside;
 *   220ms  the dot swells into the blue button, the chevron comes in at 360ms;
 *   460ms  the chip stretches open to the left, a little past its width, and settles;
 *   580ms  the label slides in from the right, against the stretch;
 *   1000ms the solid chip turns into translucent glass.
 * Folding runs the same steps backwards on critically damped springs and drops the chip out of the window. Every
 * move starts from what is on screen, so a pill leaving the window mid-entry folds from where it is.
 */

/** a damped spring: natural frequency in rad/s and damping ratio (below 1 it overshoots) */
type Spring = { frequency: number; damping: number };

/** the fly-up from below, the gallery controls' spring: about 24% past its place, settled by about 1.2s */
const FLY: Spring = { frequency: 10.38, damping: 0.41 };
/** the dot swelling into the button: about 7% past its size */
const SWELL: Spring = { frequency: 16, damping: 0.65 };
/** the chip's stretch: about 5% past its width */
const STRETCH: Spring = { frequency: 11.5, damping: 0.7 };
/** the label's slide and the chevron's pop */
const SLIDE: Spring = { frequency: 13, damping: 0.85 };
/** folding: quick and without overshoot */
const FOLD: Spring = { frequency: 22, damping: 1 };
const DROP: Spring = { frequency: 14, damping: 1 };

/** where the closed chip waits: below the window's edge, like the gallery controls */
const CLOSED = "translateY(120px)";
/** the closed button's size, a dot */
const DOT = 0.28;

const cache = new Map<Spring, { easing: string; duration: number }>();

/** a spring's progress from 0 to 1 as a CSS `linear()` easing, sampled until it has settled */
function curve(spring: Spring) {
    const hit = cache.get(spring);
    if (hit) return hit;
    const { frequency: w, damping: z } = spring;
    // settled once the envelope is under a thousandth of the travel
    const duration = Math.log(1000) / (z * w);
    const steps = 64;
    const points: string[] = [];
    for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * duration;
        let x: number;
        if (z < 1) {
            const wd = w * Math.sqrt(1 - z * z);
            x = 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
        } else {
            x = 1 - Math.exp(-w * t) * (1 + w * t);
        }
        points.push(i === steps ? "1" : x.toFixed(4));
    }
    const result = { easing: `linear(${points.join(", ")})`, duration: duration * 1000 };
    cache.set(spring, result);
    return result;
}

export type PillElements = {
    /** the link; it flies and stretches as a whole */
    root: HTMLElement;
    /** the chip's glass behind the content */
    glass: HTMLElement;
    /** the blue button's wrapper; it swells from a dot */
    button: HTMLElement;
    chevron: SVGElement | HTMLElement;
    label: HTMLElement;
};

const backwards = { fill: "backwards" } as const;

function spring(el: Element, property: string, from: string, to: string, motion: Spring, delay = 0) {
    const { easing, duration } = curve(motion);
    el.animate({ [property]: [from, to] }, { duration, easing, delay, ...backwards });
}

function fade(el: Element, from: string, to: string, duration: number, delay = 0) {
    el.animate({ opacity: [from, to] }, { duration, delay, easing: "cubic-bezier(0.28, 0.11, 0.32, 1)", ...backwards });
}

/** what each element shows right now, mid-animation included */
function snapshot({ root, glass, button, chevron, label }: PillElements) {
    const style = (el: Element) => getComputedStyle(el);
    const r = style(root);
    return {
        rootTransform: r.transform,
        rootOpacity: r.opacity,
        width: r.width,
        glassColor: style(glass).backgroundColor,
        buttonTransform: style(button).transform,
        chevronOpacity: style(chevron).opacity,
        chevronTransform: style(chevron).transform,
        labelOpacity: style(label).opacity,
        labelTransform: style(label).transform,
    };
}

function stop(elements: PillElements) {
    Object.values(elements).forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
}

/** the folded look, as inline styles, so it holds once the animations are done */
function setClosed({ root, glass, button, chevron, label }: PillElements) {
    root.style.transform = CLOSED;
    root.style.opacity = "0";
    root.style.width = `${root.offsetHeight}px`;
    glass.style.backgroundColor = "var(--chip-solid)";
    button.style.transform = `scale(${DOT})`;
    chevron.style.opacity = "0";
    chevron.style.transform = "scale(0.6)";
    label.style.opacity = "0";
    label.style.transform = "translateX(16px)";
}

function clearStyles(elements: PillElements) {
    for (const el of Object.values(elements)) {
        for (const property of ["transform", "opacity", "width", "background-color"]) el.style.removeProperty(property);
    }
}

/** folds the pill at once, before it is ever seen */
export function foldPill(elements: PillElements) {
    stop(elements);
    setClosed(elements);
}

export function openPill(elements: PillElements) {
    const { root, glass, button, chevron, label } = elements;
    const now = snapshot(elements);
    stop(elements);
    clearStyles(elements);
    // the resting width, measured with nothing applied
    const width = `${root.offsetWidth}px`;
    const glassColor = getComputedStyle(glass).backgroundColor;
    const solid = getComputedStyle(root).getPropertyValue("--chip-solid").trim() || glassColor;

    spring(root, "transform", now.rootTransform, "translateY(0px)", FLY);
    fade(root, now.rootOpacity, "1", 200);

    spring(button, "transform", now.buttonTransform, "scale(1)", SWELL, 220);
    fade(chevron, now.chevronOpacity, "1", 200, 360);
    spring(chevron, "transform", now.chevronTransform, "scale(1)", SLIDE, 360);

    spring(root, "width", now.width, width, STRETCH, 460);

    fade(label, now.labelOpacity, "1", 350, 620);
    spring(label, "transform", now.labelTransform, "translateX(0px)", SLIDE, 580);

    // solid while it moves, then glass
    glass.animate(
        { backgroundColor: [now.glassColor === glassColor ? solid : now.glassColor, glassColor] },
        { duration: 450, delay: 1000, easing: "linear", ...backwards },
    );
}

export function closePill(elements: PillElements) {
    const { root, glass, button, chevron, label } = elements;
    const now = snapshot(elements);
    stop(elements);
    setClosed(elements);
    const closed = snapshot(elements);

    fade(label, now.labelOpacity, "0", 150);
    spring(label, "transform", now.labelTransform, closed.labelTransform, FOLD);

    glass.animate({ backgroundColor: [now.glassColor, closed.glassColor] }, { duration: 200, easing: "linear", ...backwards });
    spring(root, "width", now.width, closed.width, FOLD, 60);

    fade(chevron, now.chevronOpacity, "0", 120, 180);
    spring(chevron, "transform", now.chevronTransform, closed.chevronTransform, FOLD, 180);
    spring(button, "transform", now.buttonTransform, closed.buttonTransform, FOLD, 220);

    spring(root, "transform", now.rootTransform, closed.rootTransform, DROP, 360);
    fade(root, now.rootOpacity, "0", 200, 500);
}
