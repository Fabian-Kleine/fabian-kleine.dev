import { useSyncExternalStore } from "react";

type IconStyle = "light" | "dark" | "automatic";

const storageKey = "kleine-os-icon-style";
const changeEvent = "kleine-os:icon-style";
const defaultStyle: IconStyle = "light";
let sessionStyle: IconStyle | undefined;

function readStyle(): IconStyle {
    if (sessionStyle) return sessionStyle;
    try {
        const stored = localStorage.getItem(storageKey);
        if (stored === "dark" || stored === "clearDark") return "dark";
        return stored === "automatic" ? stored : defaultStyle;
    } catch {
        return defaultStyle;
    }
}

function subscribe(onChange: () => void) {
    window.addEventListener(changeEvent, onChange);
    window.addEventListener("storage", onChange);
    return () => {
        window.removeEventListener(changeEvent, onChange);
        window.removeEventListener("storage", onChange);
    };
}

export function useIconStyle() {
    return useSyncExternalStore(subscribe, readStyle, () => defaultStyle);
}

export function setIconStyle(style: IconStyle) {
    try {
        localStorage.setItem(storageKey, style);
        sessionStyle = undefined;
    } catch {
        sessionStyle = style;
    }
    window.dispatchEvent(new Event(changeEvent));
}
