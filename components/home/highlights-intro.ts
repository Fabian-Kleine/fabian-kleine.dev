/*
 * The Highlights gallery controls' entry, measured frame by frame on apple.com (a 192 x 56 pill and a
 * 56 x 56 circle, 16px apart) and scaled here to the site's controls. Four things happen at once:
 *   A. the whole control flies up from below on a damped spring and overshoots its resting place;
 *   B. a tall solid capsule lands like a ball (squash and stretch) and vanishes at about 520ms;
 *   C. the pill stretches out of it, and the circle buds off the pill's right end and slides into place;
 *   D. the shapes stay solid until 1050ms, then turn into translucent glass by 1420ms.
 * Dots fade in at 740ms, the current dot widens at 800ms, the play button grows in at 940ms.
 */

/** length of the shape keyframes below */
const SHAPES_MS = 1700;
/** the gallery starts playing this long after the trigger, like Apple's "intro complete" */
export const INTRO_COMPLETE_MS = 2800;

/** how far below its resting place the control starts */
const FLY_FROM = 180;
const FLY_MS = 1500;
/**
 * the fly-up as progress samples at even steps: a mass-spring-damper (natural frequency 10.38 rad/s,
 * damping ratio 0.41) that overshoots by about 43px of the 180 and settles by about 1.2s
 */
const FLY = [
    0, 0.0019, 0.0223, 0.0625, 0.1191, 0.1889, 0.2688, 0.3556, 0.4466, 0.5392, 0.6311, 0.7204, 0.8052, 0.8842, 0.9564, 1.0208, 1.077,
    1.1247, 1.1638, 1.1945, 1.217, 1.2319, 1.2398, 1.2412, 1.237, 1.2279, 1.2148, 1.1983, 1.1793, 1.1585, 1.1367, 1.1143, 1.0921, 1.0704,
    1.0498, 1.0305, 1.0128, 0.997, 0.9832, 0.9714, 0.9616, 0.954, 0.9482, 0.9444, 0.9423, 0.9417, 0.9426, 0.9446, 0.9477, 0.9515, 0.956,
    0.961, 0.9663, 0.9716, 0.977, 0.9823, 0.9873, 0.992, 0.9963, 1.0002, 1.0036, 1.0065, 1.009, 1.0109, 1.0123, 1.0133, 1.0139, 1.0141,
    1.0139, 1.0135, 1.0128, 1.0118, 1.0108, 1.0096, 1.0083, 1.007, 1.0057, 1.0044, 1.0032, 1.0021, 1.001, 1.0001, 0.9992, 0.9985, 0.9979,
    0.9974, 0.9971, 0.9968, 0.9967, 0.9966, 0.9966, 0.9967, 0.9969, 0.9971, 0.9974, 0.9976, 0.9979, 0.9983, 0.9986, 0.9989, 1,
];

/*
 * Shape samples on Apple's geometry: [percent of SHAPES_MS, width, height, offset from the control's center].
 * The offset is vertical for the blob and horizontal for the pill and circle; the pill ends at -36, the circle at +104.
 */
type Sample = [number, number, number, number];

/** the landing capsule; it disappears right after its last sample */
const BLOB: Sample[] = [
    [0, 37.9, 101.2, 12],
    [2.765, 34.9, 93, 12],
    [5.647, 33.8, 84.3, 12],
    [8.529, 37.2, 77.9, 12],
    [11.353, 42, 70.3, 10.4],
    [14.235, 46.5, 61.7, 7.2],
    [17.176, 49.6, 53.9, 3.6],
    [19.941, 51.1, 47.6, 0.6],
    [23.412, 51, 42.7, -2],
    [26.059, 49.9, 41.1, -2.8],
    [28.941, 48.3, 40.7, -2.8],
    [30.529, 47.5, 40.6, -2.8],
];
const BLOB_GONE = 30.588;

const PILL: Sample[] = [
    [0, 52, 46.8, 0],
    [17.176, 52, 46.8, 0],
    [19.941, 49.6, 44.6, 0],
    [23.412, 44.5, 40.1, 0],
    [26.059, 42.6, 38.3, 0],
    [28.941, 41.4, 37.2, 0],
    [31.765, 49.9, 36.7, -2],
    [34.647, 82.4, 36.4, -8.1],
    [37.529, 123.1, 36.2, -14.6],
    [40.353, 160.7, 36.1, -20.1],
    [43.235, 188.9, 38, -24.4],
    [46.118, 206.1, 42.7, -27.7],
    [48.941, 213.5, 48.1, -30],
    [51.824, 213.6, 52.8, -31.8],
    [54.647, 209.4, 56.2, -33],
    [57.529, 203.5, 58.2, -33.8],
    [60.412, 197.8, 58.9, -34.5],
    [63.235, 193.3, 58.8, -34.9],
    [66.118, 190.4, 58.1, -35.2],
    [68.941, 189, 57.3, -35.5],
    [71.824, 188.8, 56.6, -35.6],
    [74.706, 189.3, 56.1, -35.7],
    [77.529, 190.1, 55.7, -35.8],
    [80.412, 191, 55.6, -35.9],
    [83.235, 191.7, 55.6, -35.9],
    [86.118, 192.1, 55.7, -35.9],
    [89, 192.4, 55.8, -36],
    [91.824, 192.5, 55.9, -36],
    [94.706, 192.4, 56, -36],
    [100, 192, 56, -36],
];

const CIRCLE: Sample[] = [
    [0, 0, 0, -20],
    [31.765, 0, 0, -20],
    [34.647, 7.8, 3.5, -9.2],
    [37.529, 21.7, 9.8, 9.6],
    [40.353, 35.3, 15.9, 27.7],
    [43.235, 45.2, 22.1, 42.5],
    [46.118, 49.9, 29.6, 53.9],
    [48.941, 50.9, 37.4, 68.5],
    [51.824, 50.2, 44.3, 82.6],
    [54.647, 49.3, 49.7, 90.9],
    [57.529, 48.9, 53.3, 95.9],
    [60.412, 49.4, 55.4, 98.8],
    [63.235, 50.4, 56.2, 100.5],
    [66.118, 51.8, 56.3, 101.5],
    [68.941, 53.2, 56.1, 102.2],
    [71.824, 54.4, 55.7, 102.7],
    [74.706, 55.3, 55.4, 103],
    [77.529, 55.9, 55.3, 103.3],
    [80.412, 56.2, 55.3, 103.5],
    [83.235, 56.2, 55.3, 103.6],
    [86.118, 56.2, 55.5, 103.7],
    [89, 56.1, 55.6, 103.8],
    [91.824, 56, 55.8, 103.9],
    [94.706, 56, 55.9, 103.9],
    [100, 56, 56, 104],
];

/** Apple's control: shape height, pill width and the pill's and circle's resting centers */
const APPLE = { size: 56, pill: 192, pillX: -36, circleX: 104 };
/** the glass turns from solid to translucent between these points (percent of SHAPES_MS) */
const GLASS_FROM = 61.765;
const GLASS_TO = 83.529;

const px = (n: number) => `${n}px`;
const backwards = { fill: "backwards" } as const;

export type IntroElements = {
    /** the sticky control; it flies in as a whole */
    controls: HTMLElement;
    /** the solid landing capsule, centered on the control */
    blob: HTMLElement;
    /** the dot nav and its glass, centered on it */
    pill: HTMLElement;
    pillBg: HTMLElement;
    /** the play control's wrapper and its glass, centered on it */
    play: HTMLElement;
    playBg: HTMLElement;
};

/** plays the entry; every element must be laid out at its resting size and place */
export function playControlsIntro({ controls, blob, pill, pillBg, play, playBg }: IntroElements) {
    // the site's geometry: Apple's sizes scale with the shape height, the pill's stretch with its own width
    const height = pill.offsetHeight;
    const width = pill.offsetWidth;
    const k = height / APPLE.size;
    const pillBox = pill.getBoundingClientRect();
    const playBox = play.getBoundingClientRect();
    const controlsBox = controls.getBoundingClientRect();
    const center = controlsBox.left + controlsBox.width / 2;
    const pillX = pillBox.left + pillBox.width / 2 - center;
    const circleX = playBox.left + playBox.width / 2 - center;
    // up to the round start the pill scales like the rest, beyond it the stretch maps Apple's 192 onto this pill's width
    const pillWidth = (w: number) => (w <= APPLE.size ? w * k : height + ((w - APPLE.size) * (width - height)) / (APPLE.pill - APPLE.size));

    controls.animate(
        FLY.map((p) => ({ transform: `translateY(${px(FLY_FROM * (1 - p))})` })),
        { duration: FLY_MS, ...backwards },
    );

    blob.animate(
        [
            ...BLOB.map(([t, w, h, y]) => ({ offset: t / 100, width: px(w * k), height: px(h * k), transform: `translateY(${px(y * k)})`, opacity: 1 })),
            { offset: BLOB_GONE / 100, opacity: 0 },
            { offset: 1, opacity: 0 },
        ],
        { duration: SHAPES_MS },
    );

    // each glass sits centered on its own control, so the offsets from the control's center are taken relative to that
    pillBg.animate(
        PILL.map(([t, w, h, x]) => ({
            offset: t / 100,
            width: px(pillWidth(w)),
            height: px(h * k),
            transform: `translateX(${px((x / APPLE.pillX) * pillX - pillX)})`,
        })),
        { duration: SHAPES_MS },
    );
    playBg.animate(
        CIRCLE.map(([t, w, h, x]) => ({
            offset: t / 100,
            width: px(w * k),
            height: px(h * k),
            transform: `translateX(${px((x / APPLE.circleX) * circleX - circleX)})`,
        })),
        { duration: SHAPES_MS },
    );

    // solid while the shapes overlap, so they read as one body, then the glass
    const solid = getComputedStyle(blob).backgroundColor;
    const glass = getComputedStyle(pillBg).backgroundColor;
    const fade = [
        { offset: 0, backgroundColor: solid },
        { offset: GLASS_FROM / 100, backgroundColor: solid },
        { offset: GLASS_TO / 100, backgroundColor: glass },
        { offset: 1, backgroundColor: glass },
    ];
    pillBg.animate(fade, { duration: SHAPES_MS });
    playBg.animate(fade, { duration: SHAPES_MS });

    pill.querySelectorAll("button").forEach((dot) => dot.animate({ opacity: [0, 1] }, { duration: 100, delay: 740, easing: "ease-in", ...backwards }));
    // the current dot widens from a dot to its capsule; its margin shrinks along so the row keeps its width
    const bar = pill.querySelector<HTMLElement>("[aria-current] > span");
    if (bar) {
        const grow = (bar.offsetWidth - bar.offsetHeight) / 2;
        bar.animate(
            { width: [px(bar.offsetHeight), px(bar.offsetWidth)], marginInline: [px(grow), "0px"] },
            { duration: 250, delay: 800, easing: "linear", ...backwards },
        );
    }

    const button = play.querySelector("button");
    button?.animate({ opacity: [0, 1] }, { duration: 100, delay: 940, easing: "ease-in", ...backwards });
    button?.animate({ transform: ["scale(0.5)", "scale(1)"] }, { duration: 200, delay: 940, easing: "ease-out", ...backwards });
}
