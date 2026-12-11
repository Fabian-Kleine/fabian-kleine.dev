/*
 * The stack section's floating pill, folding and unfolding with the same physics as the Highlights gallery's
 * controls (highlights-intro.ts): every move is a damped spring, so the chip flies up past its resting place and
 * settles, the blue dot swells past its size and the chip stretches past its width before they settle back, and
 * the chip stays solid while it moves, then turns into glass. Opening:
 *   0ms    the round chip flies up from below on a soft spring and fades in, a small blue dot inside;
 *   120ms  the dot swells into the blue button, the chevron pops in at 260ms;
 *   380ms  the chip stretches to the left, squashing a little at the start of the stretch, and overshoots;
 *   520ms  the label slides in from the right, against the stretch;
 *   900ms  the solid chip turns into translucent glass.
 * Folding runs the same steps backwards on critically damped springs, so it settles quickly without bouncing.
 * Every move starts from what is on screen, so a pill leaving the window mid-entry folds from where it is.
 */

/** a damped spring: natural frequency in rad/s and damping ratio (below 1 it overshoots) */
type Spring = { frequency: number; damping: number };

/** the fly-up, the gallery controls' spring */
const FLY: Spring = { frequency: 10.38, damping: 0.41 };
/** the dot swelling into the button */
const SWELL: Spring = { frequency: 17, damping: 0.48 };
/** the chip's stretch, about 15% past its width at the peak like the gallery pill */
const STRETCH: Spring = { frequency: 12.5, damping: 0.52 };
/** the label's slide */
const SLIDE: Spring = { frequency: 14, damping: 0.7 };
/** folding: quick and without overshoot */
const FOLD: Spring = { frequency: 22, damping: 1 };
const DROP: Spring = { frequency: 16, damping: 1 };

/** how far below its resting place the closed chip waits */
const FLY_FROM = 48;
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
        glassTransform: style(glass).transform,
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
    root.style.transform = `translateY(${FLY_FROM}px)`;
    root.style.opacity = "0";
    root.style.width = `${root.offsetHeight}px`;
    glass.style.backgroundColor = "var(--chip-solid)";
    button.style.transform = `scale(${DOT})`;
    chevron.style.opacity = "0";
    chevron.style.transform = "scale(0.5)";
    label.style.opacity = "0";
    label.style.transform = "translateX(24px)";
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
    fade(root, now.rootOpacity, "1", 250);

    spring(button, "transform", now.buttonTransform, "scale(1)", SWELL, 120);
    fade(chevron, now.chevronOpacity, "1", 180, 260);
    spring(chevron, "transform", now.chevronTransform, "scale(1)", SWELL, 260);

    spring(root, "width", now.width, width, STRETCH, 380);
    // a little squash as the stretch sets off, like the gallery pill
    glass.animate(
        { transform: [now.glassTransform === "none" ? "scaleY(1)" : now.glassTransform, "scaleY(0.9)", "scaleY(1.02)", "scaleY(1)"], offset: [0, 0.3, 0.65, 1] },
        { duration: 520, delay: 380, easing: "cubic-bezier(0.28, 0.11, 0.32, 1)", ...backwards },
    );

    fade(label, now.labelOpacity, "1", 300, 560);
    spring(label, "transform", now.labelTransform, "translateX(0px)", SLIDE, 520);

    // solid while it moves, then glass
    glass.animate(
        { backgroundColor: [now.glassColor === glassColor ? solid : now.glassColor, glassColor] },
        { duration: 450, delay: 900, easing: "linear", ...backwards },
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
    fade(root, now.rootOpacity, "0", 220, 420);
}
