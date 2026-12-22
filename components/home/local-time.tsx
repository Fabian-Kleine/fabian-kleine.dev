"use client";

import { useSyncExternalStore } from "react";
import { useLocale } from "next-intl";

// ticks right when the minute changes (rescheduled each time, so it never drifts), and when the tab comes back into
// view, since background tabs hold their timers back
const subscribe = (onChange: () => void) => {
    let id: number;
    const tick = () => {
        onChange();
        id = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    const onVisible = () => {
        if (document.visibilityState !== "visible") return;
        window.clearTimeout(id);
        tick();
    };
    id = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
        window.clearTimeout(id);
        document.removeEventListener("visibilitychange", onVisible);
    };
};

/** a phone's clock: no leading zero and no AM/PM, as in the iOS status bar (3:36, 15:36) */
function clock(locale: string) {
    return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "Europe/Berlin" })
        .formatToParts(new Date())
        .filter((part) => part.type !== "dayPeriod")
        .map((part) => part.value)
        .join("")
        .trim();
}

/**
 * current time in Germany, rendered on the client only so it never mismatches the server; `clock` writes it as a
 * phone's status bar does and shows Apple's 9:41 until then
 */
export function LocalTime({ clock: asClock }: { clock?: boolean }) {
    const locale = useLocale();
    const time = useSyncExternalStore(
        subscribe,
        () => (asClock ? clock(locale) : new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(new Date())),
        () => null,
    );

    return <span className="tabular-nums">{time ?? (asClock ? "9:41" : "--:--")}</span>;
}
