import { Fragment } from "react";

import { AppTile } from "@/components/app-tile";
import { container } from "@/components/section";
import type { AppIcon } from "@/lib/expertise";
import { cn } from "@/lib/utils";

/** one icon of the wall: a tech drawn as an app icon, or one of the real apps with its own icon */
export type Chiclet = { tech: AppIcon } | { app: { icon: string } };

/** how many icons each of the 19 columns holds (57 in all), mirrored around the middle one, which reaches furthest down */
const COUNTS = [2, 2, 2, 3, 3, 3, 3, 4, 4, 5, 4, 4, 3, 3, 3, 3, 2, 2, 2];
/** how far each column is pulled up (px at the full 96px size), so the columns hang at uneven heights */
const OFFSETS = [-40, -63, -12, -78, -30, -55, 0, -45, -20, -60, -24, -48, 0, -58, -32, -74, -8, -63, -40];
/** the wall's slots in the order it fills them: column by column, top to bottom */
export const CHICLET_SLOTS = COUNTS.flatMap((count, c) => Array.from({ length: count }, (_, i) => ({ col: c + 1, row: i + 1 })));
/** the slot the real apps take first: the middle column's lowest, right above the big icon, then the ones beside it */
export const APP_SLOTS = [
    CHICLET_SLOTS.findIndex((s) => s.col === 10 && s.row === 5),
    CHICLET_SLOTS.findIndex((s) => s.col === 9 && s.row === 4),
    CHICLET_SLOTS.findIndex((s) => s.col === 11 && s.row === 4),
];

/** a "\n" breaks the line on wider screens; phones wrap it as one sentence */
function Lines({ text }: { text: string }) {
    return text.split("\n").map((line, i) => (
        <Fragment key={i}>
            {i > 0 && <><span className="sm:hidden"> </span><br className="max-sm:hidden" /></>}
            {line}
        </Fragment>
    ));
}

/**
 * The apps overview's intro, built like the App Store page's (apple.com/app-store): a wall of app icons that fades in
 * as a wave from left to right, then the big icon and the name; the headline and the text under them are there from
 * the start. The motion is all CSS (apps-* in globals.css).
 */
export function AppsHero({ chiclets, title, headline, intro }: { chiclets: Chiclet[]; title: string; headline: string; intro: string }) {
    return (
        <section aria-labelledby="apps-title" className="overflow-clip pb-[clamp(4.5rem,11vw,8rem)]">
            <div aria-hidden className="apps-chiclets">
                {chiclets.map((chiclet, i) => {
                    const { col, row } = CHICLET_SLOTS[i];
                    const style = {
                        "--row": row,
                        "--col": col,
                        "--offset": OFFSETS[col - 1],
                        // a wave from left to right, each column top to bottom
                        "--delay": `${250 + 70 * (col - 1) + 150 * (row - 1)}ms`,
                    } as React.CSSProperties;
                    return "tech" in chiclet ? (
                        <span key={i} className="apps-chiclet" style={style}>
                            <AppTile app={chiclet.tech} large className="size-full" />
                        </span>
                    ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={i} src={chiclet.app.icon} alt="" className="apps-chiclet" style={style} />
                    );
                })}
            </div>

            <div className={cn(container, "flex flex-col items-center text-center")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/apple-icon.png" alt="" className="apps-hero-icon mt-10 rounded-[22.5%] shadow-product" />
                <h1 id="apps-title" className="apps-hero-name pt-2 type-title">{title}</h1>
                <p className="mt-8 max-w-4xl type-hero text-balance">
                    <Lines text={headline} />
                </p>
                <p className="mt-6 max-w-3xl type-title font-normal text-muted-foreground text-pretty">{intro}</p>
            </div>
        </section>
    );
}
