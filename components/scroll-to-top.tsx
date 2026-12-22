"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpIcon } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { config } from "@/config";
import { useConsent } from "@/lib/consent";
import { cn } from "@/lib/utils";

/** round chip in the bottom right corner that appears once the visitor has scrolled past the first screen */
export function ScrollToTop() {
    const t = useTranslations("Nav");
    const consent = useConsent();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const update = () => setScrolled(window.scrollY > window.innerHeight);
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    // the consent banner takes the same corner while it asks
    const bannerOpen = config.cookies.cookieConsent && consent === null;
    const visible = scrolled && !bannerOpen;

    const toTop = () => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    };

    return (
        <Button
            variant="chip"
            size="icon-xl"
            onClick={toTop}
            aria-label={t("toTop")}
            aria-hidden={!visible}
            tabIndex={visible ? undefined : -1}
            className={cn(
                "fixed right-3 bottom-3 z-40 ring-1 ring-foreground/10 motion-reduce:transition-none sm:right-5 sm:bottom-5",
                // springs in past its size and settles; leaves with a plain, quicker shrink
                visible
                    ? "duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                    : "pointer-events-none invisible scale-50 opacity-0 duration-200 ease-apple",
            )}
        >
            <ArrowUpIcon weight="bold" />
        </Button>
    );
}
