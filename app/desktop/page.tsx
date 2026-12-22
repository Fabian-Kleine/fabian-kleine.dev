import type { Metadata } from "next";
import { headers } from "next/headers";
import { userAgent } from "next/server";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { DesktopIcon } from "@phosphor-icons/react/ssr";

import { Desktop } from "@/components/desktop/desktop";
import { container } from "@/components/section";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Desktop");
    const tm = await getTranslations("Metadata");
    return pageMetadata({ title: tm("projectTitle", { title: t("title") }), description: t("description"), path: "/desktop" });
}

/** the portfolio on a Mac-style desktop, built from swiftcn and GlassyUI (components/desktop); phones get a notice instead */
export default async function DesktopPage() {
    const { device } = userAgent({ headers: await headers() });
    if (device.type === "mobile") return <DesktopUnavailable />;
    return <Desktop />;
}

/** windows, a menu bar and a dock need a bigger screen than a phone's */
async function DesktopUnavailable() {
    const t = await getTranslations("Desktop.mobile");
    return (
        <section className="flex min-h-[calc(100svh-3rem)] items-center py-24">
            <div className={`${container} flex flex-col items-center text-center`}>
                <DesktopIcon aria-hidden className="hero-in size-16 text-primary" />
                <h1 className="hero-in mt-6 type-headline text-balance">{t("title")}</h1>
                <p className="hero-in mt-4 max-w-md type-lead text-balance text-muted-foreground">{t("text")}</p>
                <Button asChild size="xl" className="hero-in mt-8">
                    <Link href="/">{t("back")}</Link>
                </Button>
            </div>
        </section>
    );
}
