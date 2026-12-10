import type { Locale } from "@/i18n/config";
import type messages from "@/i18n/messages/en.json";

declare module "next-intl" {
    interface AppConfig {
        Locale: Locale;
        Messages: typeof messages;
    }
}

declare global {
    /** scroll-driven animations (Chromium); GlassyUI's refraction (components/glassyui) checks for and uses it, and TypeScript's DOM lib doesn't declare it yet */
    class ViewTimeline extends AnimationTimeline {
        constructor(options?: { subject?: Element; axis?: "block" | "inline" | "x" | "y"; inset?: string });
        readonly source: Element | null;
        readonly subject: Element | null;
        readonly startOffset: CSSNumericValue;
        readonly endOffset: CSSNumericValue;
    }
}
