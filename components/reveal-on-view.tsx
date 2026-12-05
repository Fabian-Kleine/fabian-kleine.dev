"use client";

import { useEffect } from "react";

/**
 * Fades `[data-reveal]` elements in as they scroll into view. They are only hidden
 * while `html[data-reveal]` is set (by the inline script in the root layout), so the
 * page stays readable without JS. `data-reveal-delay` (ms) staggers siblings.
 * Elements added later (route changes, streamed content) are picked up as well.
 */
export function RevealOnView() {
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const io = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.setAttribute("data-revealed", "");
                io.unobserve(entry.target);
            }
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

        const watched = new WeakSet<Element>();
        const scan = () => {
            document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])").forEach((el) => {
                if (watched.has(el)) return;
                watched.add(el);
                const delay = el.dataset.revealDelay;
                if (delay) el.style.setProperty("--reveal-delay", delay);
                io.observe(el);
            });
        };

        scan();
        document.documentElement.setAttribute("data-reveal", "");

        let queued = false;
        const mo = new MutationObserver(() => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => {
                queued = false;
                scan();
            });
        });
        mo.observe(document.body, { childList: true, subtree: true });

        return () => {
            io.disconnect();
            mo.disconnect();
        };
    }, []);

    return null;
}
