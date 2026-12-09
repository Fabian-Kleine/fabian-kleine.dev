"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type Line = { key: number; text: string };
type State = { current: Line; leaving: Line | null; dir: 1 | -1 };

/**
 * The write-up's heading on project pages. On large screens it sits sticky beside the text and
 * names the section being read (the article's top-level headings), sliding to the next one as
 * the reader scrolls past it. Screen readers always get `title`, the section's real name.
 */
export function StoryHeading({ id, title, article, className }: { id: string; title: string; article: string; className?: string }) {
    const [state, setState] = useState<State>({ current: { key: 0, text: title }, leaving: null, dir: 1 });

    useEffect(() => {
        const root = document.getElementById(article);
        if (!root) return;
        // lg, where the heading is sticky beside the text
        const wide = matchMedia("(min-width: 64rem)");
        const still = matchMedia("(prefers-reduced-motion: reduce)");
        let index = -1;
        let frame = 0;

        const update = () => {
            frame = 0;
            const headings = root.querySelectorAll<HTMLElement>(":scope > h2");
            // the last section whose heading has passed 40% of the viewport, the share a reader is in
            let next = -1;
            if (wide.matches) {
                const line = innerHeight * 0.4;
                headings.forEach((heading, i) => {
                    if (heading.getBoundingClientRect().top <= line) next = i;
                });
            }
            if (next === index) return;
            const dir = next > index ? 1 : -1;
            index = next;
            const text = next < 0 ? title : (headings[next].textContent ?? title);
            setState((s) => ({ current: { key: s.current.key + 1, text }, leaving: still.matches ? null : s.current, dir }));
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        addEventListener("scroll", schedule, { passive: true });
        addEventListener("resize", schedule);
        wide.addEventListener("change", schedule);
        return () => {
            cancelAnimationFrame(frame);
            removeEventListener("scroll", schedule);
            removeEventListener("resize", schedule);
            wide.removeEventListener("change", schedule);
        };
    }, [article, title]);

    const { current, leaving, dir } = state;
    return (
        <h2 id={id} className={cn("type-headline text-balance", className)}>
            <span className="sr-only">{title}</span>
            <span aria-hidden className="grid" style={{ "--dir": dir } as React.CSSProperties}>
                {leaving && (
                    <span
                        key={leaving.key}
                        className="story-heading-out [grid-area:1/1]"
                        onAnimationEnd={() => setState((s) => (s.leaving?.key === leaving.key ? { ...s, leaving: null } : s))}
                    >
                        {leaving.text}
                    </span>
                )}
                <span key={current.key} className={cn("[grid-area:1/1]", current.key > 0 && "story-heading-in")}>
                    {current.text}
                </span>
            </span>
        </h2>
    );
}
