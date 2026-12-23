"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

/** the "Vibe coded" mark of an app with `vibeCoded` in its MDX: small print with a dotted underline and a tooltip saying what it means */
export function VibeCoded({ side = "bottom" }: { side?: "top" | "bottom" }) {
    const t = useTranslations("AppPage");
    const [open, setOpen] = useState(false);

    return (
        <TooltipProvider delayDuration={150}>
            <Tooltip open={open} onOpenChange={setOpen}>
                {/* Radix tooltips only open on hover and focus and close on a click; here a click opens it, so a tap works on touch.
                    The ::after enlarges the target around the small text */}
                <TooltipTrigger
                    type="button"
                    onClick={(event) => {
                        event.preventDefault();
                        setOpen(true);
                    }}
                    className="relative cursor-help rounded-xs text-xs text-muted-foreground underline decoration-dotted underline-offset-4 outline-none after:absolute after:-inset-x-2 after:-inset-y-3 focus-visible:focus-ring"
                >
                    {t("vibeCoded")}
                </TooltipTrigger>
                <TooltipContent side={side} sideOffset={6} collisionPadding={16} className="max-w-54 rounded-card px-4 py-2.5 text-center text-balance">{t("vibeCodedTooltip")}</TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}
