"use client";

import { useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { MediaFrame } from "@/components/blog/media-frame";

interface ImageComparisonProps {
    before: string;
    after: string;
    beforeLabel?: string;
    afterLabel?: string;
    caption?: string;
    /** CSS aspect-ratio, both images are cropped to it */
    aspectRatio?: string;
    /** starting divider position in percent */
    initial?: number;
    width?: number;
    className?: string;
}

/** before/after slider with a round handle */
export default function ImageComparison({
    before,
    after,
    beforeLabel,
    afterLabel,
    caption,
    aspectRatio = "16 / 9",
    initial = 50,
    width = 800,
    className,
}: ImageComparisonProps) {
    const [position, setPosition] = useState(initial);
    const [dragging, setDragging] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const moveTo = (clientX: number) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        setPosition(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
    };

    const label = [beforeLabel, afterLabel].filter(Boolean).join(" / ") || "Image comparison";

    return (
        <MediaFrame caption={caption} width={width} className={className}>
            <span
                ref={containerRef}
                style={{ aspectRatio }}
                className={cn("group relative block touch-pan-y select-none", dragging ? "cursor-grabbing" : "cursor-ew-resize")}
                onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragging(true);
                    moveTo(e.clientX);
                }}
                onPointerMove={(e) => dragging && moveTo(e.clientX)}
                onPointerUp={() => setDragging(false)}
                onPointerCancel={() => setDragging(false)}
            >
                <img src={after} alt={afterLabel ?? ""} loading="lazy" draggable={false} className="absolute inset-0 size-full object-cover" />
                <img
                    src={before}
                    alt={beforeLabel ?? ""}
                    loading="lazy"
                    draggable={false}
                    className="absolute inset-0 size-full object-cover"
                    style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
                />

                {beforeLabel && <ComparisonLabel className="left-3" hidden={position < 20}>{beforeLabel}</ComparisonLabel>}
                {afterLabel && <ComparisonLabel className="right-3" hidden={position > 80}>{afterLabel}</ComparisonLabel>}

                <span className="pointer-events-none absolute inset-y-0 block w-0.5 -translate-x-1/2 bg-white/90 shadow-[0_0_8px_rgb(0_0_0/0.3)]" style={{ left: `${position}%` }}>
                    <span className="absolute top-1/2 left-1/2 flex size-10 -translate-1/2 items-center justify-center rounded-full bg-white text-black shadow-lg transition-[scale,box-shadow] group-active:scale-95 group-has-focus-visible:ring-3 group-has-focus-visible:ring-ring/50">
                        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="-mr-1 size-4" />
                        <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="-ml-1 size-4" />
                    </span>
                </span>

                {/* keyboard and screen reader control */}
                <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={Math.round(position)}
                    onChange={(e) => setPosition(Number(e.target.value))}
                    aria-label={label}
                    className="sr-only"
                />
            </span>
        </MediaFrame>
    );
}

function ComparisonLabel({ children, className, hidden }: { children: React.ReactNode; className?: string; hidden: boolean }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "pointer-events-none absolute bottom-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur-md transition-opacity",
                hidden && "opacity-0",
                className,
            )}
        >
            {children}
        </span>
    );
}
