"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { CaretRightIcon } from "@phosphor-icons/react/ssr";
import { foldPill, openPill, type PillElements } from "@/components/home/floating-pill-motion";

/**
 * Apple's floating "Compare all models" pill: the first time it is fully in the window it unfolds (a blue dot in a round
 * chip swells into the chevron button, then the chip stretches open and the label slides in) and stays open. The springs live in floating-pill-motion.ts, the same physics as the Highlights gallery's controls.
 * Without JS, or with reduced motion, it is simply open
 */
// on phones the label is a size smaller, so the pill stays clear of the scroll-to-top button in the bottom right corner
export function FloatingPill({ href, children }: { href: string; children: React.ReactNode }) {
    const rootRef = useRef<HTMLAnchorElement>(null);
    const glassRef = useRef<HTMLSpanElement>(null);
    const buttonRef = useRef<HTMLSpanElement>(null);
    const labelRef = useRef<HTMLSpanElement>(null);

    // before paint, so a pill already in view never shows open first
    useLayoutEffect(() => {
        const root = rootRef.current;
        const glass = glassRef.current;
        const button = buttonRef.current;
        const label = labelRef.current;
        const chevron = button?.querySelector("svg");
        if (!root || !glass || !button || !label || !chevron) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const elements: PillElements = { root, glass, button, chevron, label };

        foldPill(elements);
        // the intro plays once: the first time the pill is fully in the window it unfolds and then stays open
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.intersectionRatio < 0.99) return;
                observer.disconnect();
                openPill(elements);
            },
            { threshold: [0, 0.99] },
        );
        // the row the pill sits in keeps its height whatever the pill does, so its motion never retriggers this
        observer.observe(root.parentElement ?? root);
        return () => observer.disconnect();
    }, []);

    return (
        <Link
            ref={rootRef}
            href={href}
            // the content hugs the right edge, so while the chip is narrow the button stays put and the label waits clipped
            className="group/pill pointer-events-auto relative flex items-center justify-end overflow-hidden rounded-full py-1.5 pr-1.5 pl-5 text-[15px] font-semibold sm:pl-6 sm:text-[17px] transition-[scale] duration-200 outline-none focus-visible:focus-ring active:scale-95"
        >
            <span ref={glassRef} aria-hidden="true" className="absolute inset-0 rounded-full bg-chip ring-1 ring-foreground/5 ring-inset backdrop-blur-sm backdrop-saturate-150" />
            <span ref={labelRef} className="relative flex-none pr-4 whitespace-nowrap">
                {children}
            </span>
            <span ref={buttonRef} aria-hidden="true" className="relative flex-none">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-[translate] duration-300 ease-(--ease-apple) group-hover/pill:translate-x-0.5">
                    <CaretRightIcon weight="bold" className="size-4" />
                </span>
            </span>
        </Link>
    );
}
