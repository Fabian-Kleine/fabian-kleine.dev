import type { DeviceName } from "@/lib/devices";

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
    /** the device whose screen shows the video or screenshot (see lib/devices.ts); without one it stands on its own */
    device?: DeviceName;
    /**
     * a folding phone (GlassyUI's GlassPhoneDuo) in place of the other media: it opens from its cover to the
     * inner display whenever the slide is shown. `screen` is landscape at 2670×1878, `cover` portrait at 1398×2034.
     */
    fold?: { screen: string; cover: string };
}

/** a feature of the project page's feature viewer */
export interface ProjectFeature extends FeatureShot {
    title: string;
    /** the card's text, after the title in bold */
    text: string;
}

export interface ProjectMetaData {
    img: string;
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