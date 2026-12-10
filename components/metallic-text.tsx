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
            // measured at the size MetallicPaint draws its shape (320px) and scaled down: the bounds
            // come rounded, so measuring at the display size gives a box of slightly different proportions
            const scale = size / 320;
            ctx.font = `${style.fontWeight} 320px ${style.fontFamily}`;
            ctx.letterSpacing = `${tracking / scale}px`;
            const m = ctx.measureText(text);
            const left = m.actualBoundingBoxLeft * scale;
            const ascent = m.actualBoundingBoxAscent * scale;
            const pad = size * 0.12;
            const fontHeight = (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) * scale;
            const baseline = (el.getBoundingClientRect().height - fontHeight) / 2 + m.fontBoundingBoxAscent * scale;
            setBox({
                left: -left - pad,
                top: baseline - ascent - pad,
                width: left + m.actualBoundingBoxRight * scale + pad * 2,
                height: ascent + m.actualBoundingBoxDescent * scale + pad * 2,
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
                        palette="pro"
                        angle={325}
                        speed={0.55}
                        density={1.5}
                        softness={0.6}
                        dispersion={0.32}
                        fontFamily={box.fontFamily}
                        fontWeight={box.fontWeight}
                        letterSpacing={box.letterSpacing}
                        scale={1}
                        lightMode={resolvedTheme === "light"}
                        paused={reducedMotion}
                        intro={false}
                        mouseTilt={0}
                        onReady={() => setReady(true)}
                    />
                </span>
            )}
        </span>
    );
}
