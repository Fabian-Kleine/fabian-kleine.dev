"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CaretRightIcon } from "@phosphor-icons/react/ssr";

/**
 * Apple's floating "Compare all models" pill: when it comes into view a blue dot grows inside a round chip into the
 * chevron button, then the chip opens to the left and the label slides in; when it leaves the window it folds back up.
 * `data-state` drives the `floating-pill` transitions in globals.css; without JS, or with reduced motion, it stays
 * without a state and shows open
 */
export function FloatingPill({ href, children }: { href: string; children: React.ReactNode }) {
    const ref = useRef<HTMLAnchorElement>(null);
    const [state, setState] = useState<"closed" | "open">();

    useEffect(() => {
        const el = ref.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        // folded only once JS can open it again
        setState("closed");
        // opens once the whole pill is in the window (while sticky it rides the bottom edge, so no root margin there)
        const observer = new IntersectionObserver(([entry]) => setState(entry.intersectionRatio >= 0.99 ? "open" : "closed"), {
            threshold: [0, 0.99],
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <Link
            ref={ref}
            href={href}
            data-state={state}
            className="floating-pill group/pill pointer-events-auto flex items-center rounded-full bg-chip py-1.5 pr-1.5 pl-6 text-[17px] font-semibold ring-1 ring-foreground/5 backdrop-blur-sm backdrop-saturate-150 outline-none focus-visible:focus-ring"
        >
            {/* the label's column grows from nothing, so the chip widens to the left around a fixed button */}
            <span className="floating-pill-label grid grid-cols-[1fr]">
                <span className="overflow-hidden pr-4 whitespace-nowrap">{children}</span>
            </span>
            <span aria-hidden="true" className="floating-pill-button flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 ease-(--ease-apple) group-hover/pill:translate-x-0.5">
                <CaretRightIcon weight="bold" className="floating-pill-chevron size-4" />
            </span>
        </Link>
    );
}
