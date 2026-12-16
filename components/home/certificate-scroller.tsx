"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { ArrowUpRightIcon, CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import type { Certificate } from "@/config";
import { cn } from "@/lib/utils";

/** a certificate's `validUntil` (YYYY-MM or YYYY-MM-DD) as month and year, read in UTC so the 1st never slips into the month before */
export function useValidUntil() {
    const format = useFormatter();
    return (date: string) => format.dateTime(new Date(date), { month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * The certificates as one row of cards that scrolls sideways, each snapping to the row's start, with round arrow buttons
 * under it, on the right (hidden when everything fits). Two cards show at a time, three on sm and up.
 */
export function CertificateScroller({ certificates }: { certificates: Certificate[] }) {
    const t = useTranslations("Expertise");
    const validUntil = useValidUntil();
    const row = useRef<HTMLUListElement>(null);
    const [edges, setEdges] = useState({ start: true, end: true });

    const update = useCallback(() => {
        const el = row.current;
        if (!el) return;
        // a pixel of slack, since scrollLeft can land on a fraction
        setEdges({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
    }, []);

    useEffect(() => {
        const el = row.current;
        if (!el) return;
        update();
        const observer = new ResizeObserver(update);
        observer.observe(el);
        el.addEventListener("scroll", update, { passive: true });
        return () => {
            observer.disconnect();
            el.removeEventListener("scroll", update);
        };
    }, [update]);

    /** a page at a time; the snap points round it to a card's start */
    const scroll = (direction: -1 | 1) => {
        const el = row.current;
        if (el) el.scrollBy({ left: direction * el.clientWidth });
    };

    const scrollable = !(edges.start && edges.end);

    return (
        <section className="flex flex-col gap-3">
            <h4 className="text-[17px] font-semibold">{t("certifications")}</h4>
            {/* the padding (taken back by the margin) keeps the cards' focus rings inside the clipped row */}
            <ul
                ref={row}
                className="-m-1 flex snap-x snap-mandatory scroll-px-1 gap-3 overflow-x-auto scroll-smooth p-1 [scrollbar-width:none] motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
            >
                {/* config.ts lists them oldest first (the Wallet card puts the last in front); here the newest leads */}
                {[...certificates].reverse().map((cert) => (
                    <li key={cert.file} className={cn("flex shrink-0 snap-start", "w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-1.5rem)/3)]")}>
                        <a
                            href={`/certificats/${cert.file}.png`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/cert flex w-full flex-col overflow-hidden rounded-card bg-surface ring-1 ring-foreground/5 transition-shadow outline-none hover:ring-foreground/15 focus-visible:focus-ring"
                        >
                            <span className="relative block aspect-4/3">
                                <Image
                                    src={`/certificats/${cert.file}.png`}
                                    alt={cert.name}
                                    fill
                                    sizes="(max-width: 768px) 50vw, 220px"
                                    className="object-contain p-3 transition-transform duration-500 group-hover/cert:scale-[1.03]"
                                />
                            </span>
                            <span className="flex flex-1 flex-col gap-1 p-3">
                                <span className="text-sm leading-snug font-semibold">{cert.name}</span>
                                {cert.validUntil && <span className="text-xs text-muted-foreground">{t("validUntil", { date: validUntil(cert.validUntil) })}</span>}
                                <span className="mt-auto flex items-center gap-0.5 pt-1 text-xs text-link">
                                    {cert.issuer}
                                    <ArrowUpRightIcon weight="bold" className="size-3" />
                                </span>
                            </span>
                        </a>
                    </li>
                ))}
            </ul>
            {scrollable && (
                <div className="flex justify-end gap-2">
                    <Button variant="chip" size="icon-sm" aria-label={t("previous")} disabled={edges.start} onClick={() => scroll(-1)}>
                        <CaretLeftIcon weight="bold" />
                    </Button>
                    <Button variant="chip" size="icon-sm" aria-label={t("next")} disabled={edges.end} onClick={() => scroll(1)}>
                        <CaretRightIcon weight="bold" />
                    </Button>
                </div>
            )}
        </section>
    );
}
