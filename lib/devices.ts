/**
 * Device mockups in public/devices for the homepage gallery. `screen` is the transparent display
 * area in image pixels; the content sits underneath it. Where the bezel does not cover the corners
 * (the iPhones, whose screen corners reach past the body's outline), `radius` rounds the content off.
 */
export type Device = {
    src: string;
    width: number;
    height: number;
    screen: { x: number; y: number; width: number; height: number; radius?: number };
};

export const devices = {
    "ipad-pro": {
        src: "/devices/ipad-pro-13-space-black.png",
        width: 3000,
        height: 2300,
        screen: { x: 124, y: 116, width: 2752, height: 2066 },
    },
    "macbook-pro": {
        src: "/devices/macbook-pro-14-space-black.png",
        width: 3860,
        height: 2540,
        screen: { x: 416, y: 276, width: 3026, height: 1988 },
    },
    // a second laptop for the feature viewers, so not every project shows the same MacBook
    "macbook-air": {
        src: "/devices/macbook-air-15-sky-blue.png",
        width: 3540,
        height: 2300,
        screen: { x: 329, y: 218, width: 2880, height: 1864 },
    },
    "ipad-mini": {
        src: "/devices/ipad-mini-starlight.png",
        width: 2576,
        height: 1772,
        screen: { x: 131, y: 131, width: 2314, height: 1510 },
    },
    // the same iPad mini in midnight, for black tiles
    "ipad-mini-midnight": {
        src: "/devices/ipad-mini-midnight.png",
        width: 2576,
        height: 1772,
        screen: { x: 131, y: 131, width: 2314, height: 1510 },
    },
    // Galaxy Tab S12 Ultra, front on, with the S Pen on its top edge; the screen was cut out of the original render, the notch stays
    "tab-s12-ultra": {
        src: "/devices/galaxy-tab-s12-ultra-gray.png",
        width: 3000,
        height: 2005,
        screen: { x: 87, y: 151, width: 2827, height: 1766 },
    },
    // portrait phone for the specialty cards and feature viewers; the screen was cut out of the original render, the punch-hole camera stays
    galaxy: {
        src: "/devices/galaxy-s25-plus-navy.png",
        width: 1326,
        height: 2664,
        screen: { x: 83, y: 85, width: 1152, height: 2489, radius: 120 },
    },
    // the mist blue iPhone turned upright (rotated losslessly), for the certificates specialty card
    "iphone-portrait": {
        src: "/devices/iphone-17-mist-blue-portrait.png",
        width: 1350,
        height: 2760,
        screen: { x: 72, y: 68, width: 1206, height: 2622, radius: 190 },
    },
    // the burgundy iPhone 18 Pro upright, so the feature viewers' phones vary
    "iphone-18-pro-portrait": {
        src: "/devices/iphone-18-pro-burgundy-portrait.png",
        width: 1350,
        height: 2760,
        screen: { x: 72, y: 68, width: 1206, height: 2622, radius: 190 },
    },
    // landscape phones for the gallery's closing slide
    "iphone-pro": {
        src: "/devices/iphone-17-pro-cosmic-orange.png",
        width: 2760,
        height: 1350,
        screen: { x: 68, y: 72, width: 2622, height: 1206, radius: 190 },
    },
    iphone: {
        src: "/devices/iphone-17-mist-blue.png",
        width: 2760,
        height: 1350,
        screen: { x: 68, y: 72, width: 2622, height: 1206, radius: 190 },
    },
} satisfies Record<string, Device>;

export type DeviceName = keyof typeof devices;

/** a device placed in a duo's box, in the box's own units */
type DuoPart = { device: Device; x: number; y: number; width: number };

/**
 * Two devices shown together: a laptop with the screenshot and a phone standing in front of it with the
 * mobile version. `width` and `height` are the whole box's, the parts' positions are measured in it.
 */
export type DeviceDuo = { width: number; height: number; laptop: DuoPart; phone: DuoPart };

export const duos = {
    // the MacBook Pro at its own size, with the iPhone 18 Pro upright in front of its right corner, standing a little lower,
    // at about its real size beside the laptop (1500 units tall against the MacBook's 2540)
    "macbook-iphone": {
        width: 4034,
        height: 2580,
        laptop: { device: devices["macbook-pro"], x: 0, y: 0, width: 3860 },
        phone: { device: devices["iphone-18-pro-portrait"], x: 3300, y: 1080, width: 734 },
    },
} satisfies Record<string, DeviceDuo>;

export type DuoName = keyof typeof duos;

/** a single device or a duo, for the gallery's showcases and the feature viewers */
export type ShowcaseDevice = DeviceName | DuoName;

export const isDuo = (name: ShowcaseDevice): name is DuoName => name in duos;

/** where the caption sits: above the device, beside it (md and up, above on phones) or below it */
export type ShowcaseLayout = "top" | "side" | "bottom";

export type Showcase = { device: ShowcaseDevice; layout: ShowcaseLayout };

/** used in turn for featured projects without an entry in `config.projects.showcase` */
export const defaultShowcases: Showcase[] = [
    { device: "ipad-pro", layout: "top" },
    { device: "macbook-pro", layout: "side" },
    { device: "ipad-mini", layout: "bottom" },
];
