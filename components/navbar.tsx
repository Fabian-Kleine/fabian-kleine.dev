import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ListIcon } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import ContactDialog from "@/components/contact-dialog";
import { CommandMenuTrigger } from "@/components/command-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { NavFlyout } from "@/components/nav-flyout";
import { getApps } from "@/lib/apps";
import { GITHUB_URL, NAV_ITEMS } from "@/lib/nav";

/** Apple style global nav: thin frosted bar, centered links, search and theme on the right */
export default async function Navbar() {
    const t = await getTranslations("Nav");
    const apps = await getApps();
    // Apple's measured link hover: only the color, over .32s
    const link = "text-xs text-foreground/80 transition-colors duration-320 ease-[cubic-bezier(0.4,0,0.6,1)] hover:text-foreground";

    // the bar turns solid while the Apps flyout is open, so it reads as one panel with it
    return (
        <header className="glass sticky top-0 z-40 border-b border-foreground/8 has-data-flyout-open:bg-background">
            <nav aria-label={t("main")} className="mx-auto flex h-11 max-w-[1024px] items-center justify-between gap-6 px-3 sm:px-4">
                <Link href="/" className="px-2 text-[15px] font-semibold tracking-[-0.01em]">
                    Fabian Kleine
                </Link>

                <ul className="hidden flex-1 items-center justify-center gap-9 md:flex">
                    {NAV_ITEMS.map((item) => item.key === "apps" ? (
                        <NavFlyout
                            key={item.href}
                            href={item.href}
                            label={t(item.key)}
                            linkClassName={link}
                            apps={apps.map(({ title, route, icon }) => ({ title, route, icon, download: t("flyout.downloadApp", { title }) }))}
                            labels={{ toggle: t("flyout.toggle"), explore: t("flyout.explore"), download: t("flyout.download"), more: t("flyout.more"), all: t("flyout.all") }}
                            githubUrl={GITHUB_URL}
                        />
                    ) : (
                        <li key={item.href}>
                            <Link href={item.href} className={link}>{t(item.key)}</Link>
                        </li>
                    ))}
                    <li>
                        <ContactDialog>
                            <button type="button" className={link}>{t("contact")}</button>
                        </ContactDialog>
                    </li>
                </ul>

                <div className="flex items-center">
                    <CommandMenuTrigger />
                    <ThemeToggle />
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon-sm" className="text-foreground/80 md:hidden">
                                <ListIcon />
                                <span className="sr-only">{t("toggle")}</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="top" className="glass border-none px-8 pt-14 pb-10 shadow-none">
                            <SheetHeader className="sr-only">
                                <SheetTitle>{t("main")}</SheetTitle>
                            </SheetHeader>
                            <ul className="flex flex-col gap-3">
                                {NAV_ITEMS.map((item) => (
                                    <li key={item.href}>
                                        <SheetClose asChild>
                                            <Link href={item.href} className="type-title block py-1">{t(item.key)}</Link>
                                        </SheetClose>
                                    </li>
                                ))}
                                <li>
                                    <ContactDialog>
                                        <button type="button" className="type-title block py-1 text-left">{t("contact")}</button>
                                    </ContactDialog>
                                </li>
                            </ul>
                        </SheetContent>
                    </Sheet>
                </div>
            </nav>
        </header>
    );
}
