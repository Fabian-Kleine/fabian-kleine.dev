"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { config } from "@/config";
import { setConsent, useConsent } from "@/lib/consent";
import { cn } from "@/lib/utils";

/** asks once whether externally hosted project videos may be loaded */
export function ConsentBanner() {
    const t = useTranslations("Consent");
    const consent = useConsent();

    if (!config.cookies.cookieConsent || consent !== null) return null;

    return (
        <section
            role="region"
            aria-labelledby="consentTitle"
            className="glass fixed inset-x-3 bottom-3 z-50 flex flex-col gap-4 rounded-3xl p-5 shadow-[0_8px_40px_rgb(0_0_0/0.16)] ring-1 ring-foreground/10 duration-500 animate-in fade-in-0 slide-in-from-bottom-4 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-sm"
        >
            <div className="flex flex-col gap-1.5">
                <p className="text-xs font-semibold text-muted-foreground">{t("eyebrow")}</p>
                <h2 id="consentTitle" className="text-[17px] font-semibold">{t("title")}</h2>
                <p className="text-sm text-muted-foreground">{t("description")}</p>
                <p className="text-sm text-muted-foreground">
                    {t.rich("details", {
                        link: (chunks) => <Link href="/legal/privacy-policy#external-media" className="text-link hover:underline">{chunks}</Link>,
                    })}
                </p>
            </div>
            <div className="flex flex-wrap gap-2">
                <Button onClick={() => setConsent("granted")}>{t("allow")}</Button>
                <Button variant="secondary" onClick={() => setConsent("denied")}>{t("deny")}</Button>
            </div>
        </section>
    );
}

/** reopens the banner so the visitor can change or withdraw their decision */
export function ConsentSettingsButton({ className }: { className?: string }) {
    const t = useTranslations("Consent");

    if (!config.cookies.cookieConsent) return null;

    return (
        <button type="button" className={cn("hover:text-foreground hover:underline", className)} onClick={() => setConsent(null)}>
            {t("settings")}
        </button>
    );
}
