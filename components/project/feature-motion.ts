/*
 * Motion of the feature pills, measured frame by frame on apple.com's product viewer (56px pills).
 * Pills and cards are springs: they overshoot a few percent and settle. Every table is [ms, value].
 */

/** a pill opening into its card or closing back, as a share of the way (both measured, they match) */
const MORPH: [number, number][] = [
    [0, 0],
    [75, 0.22],
    [150, 0.66],
    [225, 0.93],
    [300, 1.035],
    [375, 1.042],
    [450, 1.026],
    [520, 1.009],
    [600, 1],
];
const MORPH_MS = 600;

/** the intro: one solid circle pops in where the first pill will be (diameter in px) ... */
const INTRO_CIRCLE: [number, number][] = [
    [0, 0],
    [60, 0],
    [66, 3],
    [129, 17],
    [191, 36],
    [254, 51],
    [316, 60],
    [379, 63],
    [441, 62],
    [504, 60],
    [566, 58],
    [637, 56],
];
/** ... and hands off to the pills, which all grow at once from small circles */
const HANDOFF_MS = 650;
const PILL_FROM = 28;
const PILL_GROW: [number, number][] = [
    [0, 0],
    [65, 0.12],
    [130, 0.58],
    [195, 0.93],
    [260, 1.05],
    [325, 1.045],
    [390, 1.025],
    [455, 1.007],
    [520, 1],
];
const PILL_GROW_MS = 520;
/** the pills' labels and icons follow the shapes */
const LABEL_DELAY = 200;

/** when the intro has settled */
export const INTRO_MS = HANDOFF_MS + PILL_GROW_MS + 100;

export type Size = { width: number; height: number };

const px = (n: number) => `${n}px`;
const morphs = new WeakMap<Element, Animation>();

/** the size an element shows right now, mid-animation included */
export function sizeOf(el: Element): Size {
    const { width, height } = el.getBoundingClientRect();
    return { width, height };
}

/** stops a running open or close, so the element can be measured at its new layout */
export function stopMorph(el: Element) {
    morphs.get(el)?.cancel();
    morphs.delete(el);
}

/** springs an element's layout box from one size to its current one; neighbours move along, since it is layout */
export function morph(el: HTMLElement, from: Size, to: Size) {
    if (Math.abs(from.width - to.width) < 0.5 && Math.abs(from.height - to.height) < 0.5) return;
    stopMorph(el);
    const animation = el.animate(
        MORPH.map(([t, p]) => ({
            offset: t / MORPH_MS,
            width: px(from.width + (to.width - from.width) * p),
            height: px(from.height + (to.height - from.height) * p),
        })),
        { duration: MORPH_MS },
    );
    morphs.set(el, animation);
    animation.onfinish = () => morphs.delete(el);
}

/** the pills' entry: a circle pops in, then every pill grows out of a small circle, labels last */
export function playPillsIntro(circle: HTMLElement, pills: HTMLElement[], labels: HTMLElement[]) {
    const backwards = { fill: "backwards" } as const;
    const last = INTRO_CIRCLE[INTRO_CIRCLE.length - 1][0];
    circle.animate(
        [
            ...INTRO_CIRCLE.map(([t, d]) => ({ offset: t / HANDOFF_MS, width: px(d), height: px(d), opacity: 1 })),
            { offset: last / HANDOFF_MS, opacity: 1 },
            { offset: 1, opacity: 0 },
        ],
        { duration: HANDOFF_MS },
    );

    for (const pill of pills) {
        const to = sizeOf(pill);
        pill.animate(
            PILL_GROW.map(([t, p]) => ({
                offset: t / PILL_GROW_MS,
                width: px(PILL_FROM + (to.width - PILL_FROM) * p),
                // the height overshoots less than the width
                height: px(PILL_FROM + (to.height - PILL_FROM) * (p > 1 ? 1 + (p - 1) * 0.4 : p)),
            })),
            { duration: PILL_GROW_MS, delay: HANDOFF_MS, ...backwards },
        );
        pill.animate({ opacity: [0, 1] }, { duration: 180, delay: HANDOFF_MS, easing: "ease-in", ...backwards });
    }
    for (const label of labels) {
        label.animate({ opacity: [0, 1] }, { duration: 300, delay: HANDOFF_MS + LABEL_DELAY, easing: "ease-in", ...backwards });
    }
}

/*
 * The stage. Between two features the slides pass by: the old one moves off to the left, fading and shrinking a
 * little, and the new one comes in from the right a beat later. Opening a feature from the start view, or closing
 * back to it, zooms instead (timings measured on apple.com's iPhone 17 viewer). Opening, both grow: the old one
 * fades out as it grows, the new one grows in from 5/6 of its size, overshoots a little and settles. Closing,
 * both shrink: the new one comes down from 6/5 of its size, a little too far, and settles.
 */
export type StageMotion = "slide" | "zoom-in" | "zoom-out" | "none";

/** the theme's --ease-apple; Web Animations cannot read custom properties */
const EASE_APPLE = "cubic-bezier(0.28, 0.11, 0.32, 1)";
const SLIDE_SHIFT = "8%";
const SLIDE_SCALE = 0.94;

/** the zoom's incoming slide, as a share of the way: from 0.833 it overshoots to 1.010 and settles at 1 */
const ZOOM_ENTER: [number, number][] = [
    [0, 0],
    [51, 0.25],
    [99, 0.8],
    [148, 1.048],
    [196, 1.06],
    [245, 1.024],
    [294, 1],
];
const ZOOM_ENTER_MS = 294;
const ZOOM_FROM = 1 / 1.2;
/** the zoom's outgoing slide: [ms, scale on closing, opacity]; it is still shrinking when it is gone */
const ZOOM_LEAVE: [number, number, number][] = [
    [0, 1, 1],
    [47, 0.98, 0.96],
    [96, 0.89, 0.71],
    [145, 0.7, 0.26],
    [191, 0.6, 0],
];
const ZOOM_LEAVE_MS = 191;
/** the new slide waits this long, so it fades in over the end of the old one */
const ENTER_DELAY = 100;

/** plays a slide's change on the stage: in when it is shown, out when it is not */
export function playSlide(el: HTMLElement, shown: boolean, motion: StageMotion, reduce: boolean) {
    // a change while the slide is still moving carries on from where it is, so it never jumps
    const moving = el.getAnimations().length > 0;
    const style = getComputedStyle(el);
    const now = moving ? { matrix: new DOMMatrix(style.transform), opacity: Number(style.opacity) } : null;
    for (const animation of el.getAnimations()) animation.cancel();
    // a change nobody sees (the viewer resetting out of view) just takes the class's end state
    if (motion === "none") return;

    // a leaving slide stays visible until its animation ends, its class has hidden it already. Both ends are
    // given: with one, the start would be the class's hidden, and the slide would blink out for a frame
    const keep = shown ? {} : { visibility: ["visible", "visible"] };
    const backwards = { fill: "backwards" } as const;

    if (reduce) {
        el.animate({ opacity: shown ? [now?.opacity ?? 0, 1] : [now?.opacity ?? 1, 0], ...keep }, { duration: 250, easing: "linear" });
        return;
    }

    if (motion === "slide") {
        const away = `translateX(${shown ? SLIDE_SHIFT : `-${SLIDE_SHIFT}`}) scale(${SLIDE_SCALE})`;
        const from = now?.matrix.toString();
        if (shown) {
            el.animate({ transform: [from ?? away, "none"] }, { duration: 700, delay: 120, easing: EASE_APPLE, ...backwards });
            el.animate({ opacity: [now?.opacity ?? 0, 1] }, { duration: 500, delay: 120, easing: "ease-out", ...backwards });
        } else {
            el.animate({ transform: [from ?? "none", away], ...keep }, { duration: 600, easing: EASE_APPLE });
            el.animate({ opacity: [now?.opacity ?? 1, 0], ...keep }, { duration: 400, easing: "ease-out" });
        }
        return;
    }

    // opening a feature grows the stage, closing shrinks it; an interrupted slide zooms from its scale and drifts
    // back from where it was
    const grow = motion === "zoom-in";
    const shift = now?.matrix.e ?? 0;
    const at = (p: number, scale: number) => `translateX(${shift * (1 - Math.min(p, 1))}px) scale(${scale})`;
    if (shown) {
        const from = now?.matrix.a ?? (grow ? ZOOM_FROM : 1 / ZOOM_FROM);
        el.animate(
            ZOOM_ENTER.map(([t, p]) => ({ offset: t / ZOOM_ENTER_MS, transform: at(p, from + (1 - from) * p) })),
            { duration: ZOOM_ENTER_MS, delay: ENTER_DELAY, ...backwards },
        );
        el.animate({ opacity: [now?.opacity ?? 0, 1] }, { duration: 150, delay: ENTER_DELAY, easing: "ease-out", ...backwards });
    } else {
        const scale = now?.matrix.a ?? 1;
        const opacity = now?.opacity ?? 1;
        el.animate(
            ZOOM_LEAVE.map(([t, s, o]) => ({
                offset: t / ZOOM_LEAVE_MS,
                transform: `translateX(${shift}px) scale(${scale * (grow ? 1 / s : s)})`,
                opacity: opacity * o,
                visibility: "visible",
            })),
            { duration: ZOOM_LEAVE_MS },
        );
    }
}
