"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import MetallicPaint from "@/components/react-bits/metallic-paint";
import { cn } from "@/lib/utils";

type Box = { left: number; top: number; width: number; height: number; fontFamily: string; fontWeight: string; letterSpacing: number };

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
    const query = window.matchMedia(reducedMotionQuery);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
};

/**
 * One line of liquid metal lettering. The real text stays in the DOM (readable, selectable,
 * indexed) with the CSS `text-chrome` finish, and the WebGL canvas is laid exactly over it
 * once its shape is ready. Without WebGL2 the CSS finish simply stays.
 */
export function MetallicText({ text, className }: { text: string; className?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const [box, setBox] = useState<Box | null>(null);
    const [ready, setReady] = useState(false);
    const { resolvedTheme } = useTheme();
    const reducedMotion = useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(reducedMotionQuery).matches, () => false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        // the canvas draws the text at its ink bounds plus 0.12em padding, so the overlay gets the same box
        const measure = () => {
            // a hidden copy (the hero has one per screen size) gets no canvas until it is shown
            if (!el.getClientRects().length) return;
            const style = getComputedStyle(el);
            const size = parseFloat(style.fontSize);
            const tracking = parseFloat(style.letterSpacing) || 0;
            const ctx = document.createElement("canvas").getContext("2d");
            if (!ctx || !size) return;
            ctx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
            ctx.letterSpacing = `${tracking}px`;
            const m = ctx.measureText(text);
            const pad = size * 0.12;
            const fontHeight = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
            const baseline = (el.getBoundingClientRect().height - fontHeight) / 2 + m.fontBoundingBoxAscent;
            setBox({
                left: -m.actualBoundingBoxLeft - pad,
                top: baseline - m.actualBoundingBoxAscent - pad,
                width: m.actualBoundingBoxLeft + m.actualBoundingBoxRight + pad * 2,
                height: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + pad * 2,
                fontFamily: style.fontFamily,
                fontWeight: style.fontWeight,
                letterSpacing: tracking / size,
            });
        };

        measure();
        document.fonts?.ready.then(measure);
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [text]);

    return (
        <span ref={ref} className={cn("relative inline-block whitespace-nowrap", className)}>
            <span className={cn("text-chrome transition-opacity duration-700", ready && "opacity-0")}>{text}</span>
            {box && (
                <span
                    aria-hidden="true"
                    className={cn("absolute transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
                    style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
                >
                    <MetallicPaint
                        text={text}
                        fontFamily={box.fontFamily}
                        fontWeight={box.fontWeight}
                        letterSpacing={box.letterSpacing}
                        scale={1}
                        lightMode={resolvedTheme === "light"}
                        paused={reducedMotion}
                        intro={false}
                        mouseTilt={0.3}
                        onReady={() => setReady(true)}
                    />
                </span>
            )}
        </span>
    );
}
