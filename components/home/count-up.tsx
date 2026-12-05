"use client";

import { useEffect, useRef } from "react";

/** counts from 0 to `to` with an ease-out once it scrolls into view */
export function CountUp({ to, delay = 0 }: { to: number; delay?: number }) {
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let raf = 0;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            const start = performance.now() + delay;
            const duration = 1400;
            const step = (now: number) => {
                const p = Math.max(0, Math.min(1, (now - start) / duration));
                el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 4))));
                if (p < 1) raf = requestAnimationFrame(step);
            };
            el.textContent = "0";
            raf = requestAnimationFrame(step);
        }, { threshold: 0.6 });
        observer.observe(el);

        return () => {
            observer.disconnect();
            cancelAnimationFrame(raf);
            el.textContent = String(to);
        };
    }, [to, delay]);

    return <span ref={ref} className="tabular-nums">{to}</span>;
}
