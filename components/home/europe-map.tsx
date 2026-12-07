import { cn } from "@/lib/utils";
import { EUROPE, GERMANY, HOME } from "./europe-map-data";

// framed on Germany; the rest of Europe spills past the viewBox and fades out through the mask
const VIEW = "150 50 340 300";

/** quiet Europe map with an Apple Maps style pin on the Niederrhein */
export function EuropeMap({ label, className }: { label: string; className?: string }) {
    return (
        <svg viewBox={VIEW} role="img" aria-label={label} className={cn("block mask-[radial-gradient(ellipse_at_center,#000_40%,transparent_75%)]", className)}>
            <path d={EUROPE} className="fill-foreground/6 stroke-foreground/15" strokeWidth={0.6} strokeLinejoin="round" />
            <path d={GERMANY} className="fill-foreground/8 stroke-foreground/35" strokeWidth={1} strokeLinejoin="round" />
            <g transform={`translate(${HOME.x} ${HOME.y})`}>
                <circle r={9} className="origin-center fill-foreground/20 [transform-box:fill-box] motion-safe:animate-ping" />
                <circle r={6} className="fill-white" />
                <circle r={4.2} className="fill-foreground" />
            </g>
        </svg>
    );
}
