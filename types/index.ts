import type { ShowcaseDevice } from "@/lib/devices";

/** a file in one version, or in one for the light and one for the dark theme */
export type Themed = string | { light: string; dark: string };

/** icons the feature viewer can show in place of a screenshot, by Phosphor name */
export type FeatureIcon = "map-pin-area" | "cursor-text" | "database";

/**
 * What the feature viewer shows for a feature: an icon with a caption, a looping video, or a screenshot,
 * on a device's screen or on its own. With none of them it shows a placeholder.
 */
export interface FeatureShot {
    /** a big icon in the primary color, with `caption` below it; for features without anything to show */
    icon?: FeatureIcon;
    caption?: string;
    /** a muted looping video; from a third-party host it plays only after consent and shows `img` until then */
    video?: string;
    /** the screenshot, or the video's poster; take it at the device's screen size */
    img?: Themed;
    /**
     * the device whose screen shows the video or screenshot (see lib/devices.ts); without one it stands on its own.
     * A duo (`macbook-iphone`) shows them on the laptop and `imgMobile` on the phone.
     */
    device?: ShowcaseDevice;
    /** a duo's phone screen: the mobile version, taken at the upright iPhone's screen size (1206×2622); defaults to `img` */
    imgMobile?: Themed;
    /**
     * a folding phone (GlassyUI's GlassPhoneDuo) in place of the other media: it opens from its cover to the
     * inner display whenever the slide is shown. `screen` is landscape at 2670×1878, `cover` portrait at 1398×2034.
     */
    fold?: { screen: string; cover: string };
    /**
     * a pre-edited picture of a device with the screenshot already on its screen, in place of `img` on a `device`:
     * for mockups whose screen cannot be cut out, like the tilted Galaxy Tab shots with hands and a pen over the
     * screen (templates in assets/devices/galaxy-tab-s12-ultra/). A PNG or WebP with a transparent background, shown as it is, without
     * rounding or shadow; a feature with a mockup shows no video.
     */
    mockup?: Themed;
}

/** a feature of the project page's feature viewer */
export interface ProjectFeature extends FeatureShot {
    title: string;
    /** the card's text, after the title in bold */
    text: string;
}

/** icons an app's feature tiles can show, by Phosphor name (registered in components/app/app-feature-icon.tsx) */
export type AppFeatureIcon = "game-controller" | "eye" | "timer" | "shield-check" | "list-checks" | "lifebuoy" | "devices" | "arrows-vertical" | "plugs-connected" | "moon" | "terminal-window" | "git-branch" | "stop-circle" | "cube";

/** a tile of an app page's features section */
export interface AppFeature {
    title: string;
    text: string;
    /** shown large above the title when there is no `img` */
    icon?: AppFeatureIcon;
    /** a screenshot under the text, running off the tile's bottom edge */
    img?: Themed;
}

/** an app's own color, one of the site's accent tokens (see `appColors` in lib/apps.ts): its feature tiles' icons and titles */
export type AppColor = "green" | "pink" | "indigo" | "orange" | "turquoise";

/** a file on the app's download section, e.g. one release asset */
export interface AppDownload {
    /** what the visitor picks, e.g. "Self-contained" */
    name: string;
    /** one line on who it is for */
    text: string;
    /** e.g. "46 MB" */
    size?: string;
    href: string;
}

export interface AppMetaData {
    title: string;
    /** one sentence, for the nav flyout, the share card and search engines */
    description: string;
    /** the app icon, square, with its own rounded shape and transparency */
    icon: string;
    /** the hero's big headline; a "\n" breaks it into two lines on wider screens */
    headline: string;
    /** the paragraph under the headline */
    intro: string;
    /** a screenshot of the app under the hero's text; a Mac app's is taken at the MacBook Pro's screen size (3026×1988),
        a Windows app's shows at its own size (up to the content width), so take it at 1x or halve it */
    img?: Themed;
    /** where it runs: a Windows app shows its screenshot on its own, a Mac app's sits on a MacBook's screen */
    os: "windows" | "macos";
    /** the programming language it is written in, shown with its logo on /apps; `icon` is a key of `brandLogos` (lib/brand-logos.ts) or a SimpleIcons slug */
    language: { name: string; icon: string };
    /** e.g. "Windows 10 and 11, x64" */
    platform: string;
    color: AppColor;
    version?: string;
    /** written by AI without a code review: marked as "Vibe coded" in small print wherever the app is shown (set it in every language) */
    vibeCoded?: boolean;
    /** where the hero's download button leads: the latest release, a store page */
    download: string;
    github?: string;
    /** the features section's headline */
    featuresTitle: string;
    features: AppFeature[];
    /** the files offered in the download section */
    downloads?: AppDownload[];
    /** numbered steps under the downloads */
    install?: string[];
}

export interface ProjectMetaData {
    img: string;
    /** the mobile version, for the phone of a `macbook-iphone` showcase in the homepage gallery (1206×2622); defaults to `img` */
    imgMobile?: string;
    video?: string;
    title: string;
    description: string;
    bullets: string[];
    /** shown in the Highlights section instead of `bullets`, as pills beside a stage of screenshots */
    features?: ProjectFeature[];
    /** what the feature viewer shows before a feature is picked; defaults to `img` on its own */
    featuresStart?: FeatureShot;
    demo?: string;
    github?: string;
    techs?: {
        name: string;
        icon: string;
    }[];
    slug?: string;
}