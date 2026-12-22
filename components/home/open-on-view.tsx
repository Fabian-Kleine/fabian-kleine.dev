"use client";

import { useEffect, useRef, useState } from "react";

/**
 * marks its box `data-state="closed"` once JS runs, then `"open"` the first time at least half of it is in view, so CSS
 * can play an opening animation once (the contact phone's `maps-*` animations in globals.css). Without JS, or with
 * reduced motion, it stays without a state and the CSS shows the end state
 */
export function OpenOnView({ className, children }: { className?: string; children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const [state, setState] = useState<"closed" | "open">();

    useEffect(() => {
        const el = ref.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        // hidden only once JS can open it again
        setState("closed");
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setState("open");
                observer.disconnect();
            },
            { threshold: 0.5 },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={ref} data-state={state} className={className}>
            {children}
        </div>
    );
}
