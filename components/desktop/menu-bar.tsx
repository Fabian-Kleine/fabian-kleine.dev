"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { cn } from "@/components/swiftcn/lib/cn";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/swiftcn/menu";
import { useDesktop, windowKinds, type AppId } from "./state";

const trigger = cn(
    "flex h-[22px] items-center rounded-[5px] px-2 text-body outline-none",
    "data-popup-open:bg-fill-secondary focus-visible:sw-focus-ring",
);

/**
 * The menu bar: the FK menu (about, settings, back to the website), then the menus of the front-most
 * app, and the date and time on the right. Its menus are swiftcn's; it only offers what works here.
 */
export function MenuBar() {
    const t = useTranslations("Desktop");
    const desktop = useDesktop();
    const router = useRouter();
    const app = desktop.active;
    const appName = app ? t(`apps.${app}`) : t("menu.desktop");

    const openSettings = (pane?: "about") => {
        if (pane) desktop.setPane(pane);
        desktop.openApp("settings");
    };

    return (
        <header className="sw-chrome absolute inset-x-0 top-0 z-[1001] flex h-7 items-center justify-between bg-glass px-2 text-label backdrop-blur-xl backdrop-saturate-150">
            <nav aria-label={t("label")} className="flex items-center">
                <Menu>
                    <MenuTrigger className={cn(trigger, "px-2.5 font-name-wide text-[12px] tracking-tight")} aria-label={t("menu.system")}>
                        FK
                    </MenuTrigger>
                    <MenuContent>
                        <MenuItem onClick={() => openSettings("about")}>{t("menu.about")}</MenuItem>
                        <MenuSeparator />
                        <MenuItem onClick={() => openSettings()}>{t("menu.settings")}</MenuItem>
                        <MenuSeparator />
                        <MenuItem onClick={() => router.push("/")}>{t("menu.exit")}</MenuItem>
                    </MenuContent>
                </Menu>

                <Menu>
                    <MenuTrigger className={cn(trigger, "font-semibold")}>{appName}</MenuTrigger>
                    <MenuContent>
                        {app ? (
                            <>
                                <MenuItem onClick={() => openSettings("about")}>{t("menu.aboutApp", { app: appName })}</MenuItem>
                                <MenuSeparator />
                                <MenuItem onClick={() => desktop.closeApp(app)}>{t("menu.quitApp", { app: appName })}</MenuItem>
                            </>
                        ) : (
                            <MenuItem onClick={() => openSettings("about")}>{t("menu.about")}</MenuItem>
                        )}
                    </MenuContent>
                </Menu>

                {app ? <AppMenus app={app} /> : null}
            </nav>
            <Clock />
        </header>
    );
}

function AppMenus({ app }: { app: AppId }) {
    const t = useTranslations("Desktop.menu");
    const desktop = useDesktop();

    return (
        <>
            <Menu>
                <MenuTrigger className={trigger}>{t("file")}</MenuTrigger>
                <MenuContent>
                    {app === "browser" ? (
                        <>
                            <MenuItem onClick={desktop.openBrowserInTab}>{t("openInTab")}</MenuItem>
                            <MenuSeparator />
                        </>
                    ) : null}
                    <MenuItem onClick={() => desktop.closeApp(app)}>{t("closeWindow")}</MenuItem>
                </MenuContent>
            </Menu>
            {app === "browser" ? (
                <Menu>
                    <MenuTrigger className={trigger}>{t("view")}</MenuTrigger>
                    <MenuContent>
                        <MenuItem onClick={desktop.reloadBrowser}>{t("reload")}</MenuItem>
                    </MenuContent>
                </Menu>
            ) : null}
            <Menu>
                <MenuTrigger className={trigger}>{t("window")}</MenuTrigger>
                <MenuContent>
                    <MenuItem onClick={() => desktop.minimize(app)}>{t("minimize")}</MenuItem>
                    <MenuItem disabled={desktop.compact || !windowKinds[app].zoomable} onClick={() => desktop.toggleMaximize(app)}>
                        {t("zoom")}
                    </MenuItem>
                </MenuContent>
            </Menu>
        </>
    );
}

/** the visitor's own date and time, in the site's language; rendered after mount, so the server's clock never shows */
function Clock() {
    const locale = useLocale();
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        const tick = () => setNow(new Date());
        tick();
        const timer = window.setInterval(tick, 10_000);
        return () => window.clearInterval(timer);
    }, []);

    if (!now) return <span className="px-2" />;
    const date = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(now);
    const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(now);

    return (
        <time dateTime={now.toISOString()} className="flex items-center gap-2 px-2 text-body tabular-nums">
            <span className="hidden sm:inline">{date}</span>
            <span>{time}</span>
        </time>
    );
}
