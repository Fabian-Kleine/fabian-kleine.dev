"use client";

import { useSyncExternalStore } from "react";
import { useLocale } from "next-intl";

const subscribe = (onChange: () => void) => {
    const id = window.setInterval(onChange, 15_000);
    return () => window.clearInterval(id);
};

/** current time in Germany, rendered on the client only so it never mismatches the server */
export function LocalTime() {
    const locale = useLocale();
    const time = useSyncExternalStore(
        subscribe,
        () => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(new Date()),
        () => null,
    );

    return <span className="tabular-nums">{time ?? "--:--"}</span>;
}
