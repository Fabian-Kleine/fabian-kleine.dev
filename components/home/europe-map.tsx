import { cn } from "@/lib/utils";
import { EUROPE, GERMANY, HOME } from "./europe-map-data";

// a portrait strip the shape of a phone screen, from the North Sea to the Alps, kept inside the data's edges (the land
// stops at them), with the marker left of the middle so more of Germany shows; `slice` crops it to the box's shape
const VIEW = `${HOME.x - 62} 10 175 380`;

/** Europe in Apple Maps colors (light and dark), with its city marker on the Niederrhein */
export function EuropeMap({ label, place, className }: { label: string; place: string; className?: string }) {
    return (
        <svg viewBox={VIEW} preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} className={cn("block bg-map-water", className)}>
            <path d={EUROPE} className="fill-map-land stroke-map-border" strokeWidth={0.6} strokeLinejoin="round" />
            <path d={GERMANY} className="fill-map-home stroke-map-border" strokeWidth={1} strokeLinejoin="round" />
            <defs>
                {/* the pin's disc, lighter at the top (one map per page, so a fixed id is safe) */}
                <linearGradient id="map-pin-shade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" className="[stop-color:var(--map-pin-light)]" />
                    <stop offset="0.6" className="[stop-color:var(--map-pin)]" />
                </linearGradient>
            </defs>
            {/* Apple Maps' dropped pin: a red disc with a needle on it, floating over a red dot on the exact spot, which
                carries the name; the disc drops in once the app is open */}
            <g transform={`translate(${HOME.x} ${HOME.y}) scale(0.8)`}>
                <g className="maps-pin">
                    <circle cy={-26} r={15} fill="url(#map-pin-shade)" strokeWidth={2} className="drop-shadow-marker stroke-map-pin-ring" />
                    <g className="fill-map-pin-needle stroke-map-pin-needle">
                        <circle cy={-30} r={4.5} strokeWidth={0} />
                        <path d="M0-28V-17" strokeWidth={2.6} strokeLinecap="round" />
                    </g>
                </g>
                <circle r={2.6} className="fill-map-pin stroke-map-pin-ring" strokeWidth={1.2} />
                <text y={12} textAnchor="middle" fontSize={9} strokeWidth={2.5} strokeLinejoin="round" className="fill-map-label stroke-map-land font-semibold [paint-order:stroke]">
                    {place}
                </text>
            </g>
        </svg>
    );
}
