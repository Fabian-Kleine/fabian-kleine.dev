"use client";

import { useId, useSyncExternalStore, useTransition } from "react";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { AppWindowIcon, CircleHalfIcon, GlobeIcon, ImageIcon, InfoIcon } from "@phosphor-icons/react/ssr";

import { GlassSlider } from "@/components/glassyui/glass-slider";
import { GlassSwitch } from "@/components/glassyui/glass-switch";
import { buttonVariants } from "@/components/swiftcn/button";
import { FormRow, FormSection } from "@/components/swiftcn/form-section";
import { cn } from "@/components/swiftcn/lib/cn";
import { PopupButton, PopupButtonContent, PopupButtonItem, PopupButtonTrigger, PopupButtonValue } from "@/components/swiftcn/popup-button";
import { SourceList, SourceListItem, SourceListSection } from "@/components/swiftcn/source-list";
import { setLocale } from "@/i18n/actions";
import { locales, type Locale } from "@/i18n/config";
import { setIconStyle, useIconStyle } from "./icon-style";
import { accents, panes, useDesktop, wallpapers, type PaneId } from "./state";

const paneIcons: Record<PaneId, React.ComponentType> = {
    appearance: CircleHalfIcon,
    wallpaper: ImageIcon,
    dock: AppWindowIcon,
    language: GlobeIcon,
    about: InfoIcon,
};

const subscribeNothing = () => () => {};

/** System Settings: a sidebar of panes beside grouped forms, as in macOS */
export function Settings() {
    const t = useTranslations("Desktop.settings");
    const desktop = useDesktop();

    return (
        <div className="flex min-h-0 flex-1">
            <aside data-drag-region className="flex w-[200px] shrink-0 flex-col border-r border-separator bg-fill pt-12 max-sm:w-14">
                <SourceList focused aria-label={t("sidebar")} className="min-h-0 overflow-y-auto">
                    <SourceListSection>
                        {panes.map((pane) => {
                            const Icon = paneIcons[pane];
                            return (
                                <SourceListItem key={pane} icon={<Icon />} selected={desktop.pane === pane} onClick={() => desktop.setPane(pane)} aria-label={t(`panes.${pane}`)}>
                                    <span className="max-sm:sr-only">{t(`panes.${pane}`)}</span>
                                </SourceListItem>
                            );
                        })}
                    </SourceListSection>
                </SourceList>
            </aside>
            <div className="flex min-w-0 flex-1 flex-col">
                <div data-drag-region className="flex h-12 shrink-0 items-center px-5">
                    <h2 className="text-headline">{t(`panes.${desktop.pane}`)}</h2>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-6">
                    <div className="mx-auto flex max-w-[520px] flex-col gap-5">
                        {desktop.pane === "appearance" ? <AppearancePane /> : null}
                        {desktop.pane === "wallpaper" ? <WallpaperPane /> : null}
                        {desktop.pane === "dock" ? <DockPane /> : null}
                        {desktop.pane === "language" ? <LanguagePane /> : null}
                        {desktop.pane === "about" ? <AboutPane /> : null}
                    </div>
                </div>
            </div>
        </div>
    );
}

function AppearancePane() {
    const t = useTranslations("Desktop.settings.appearance");
    const desktop = useDesktop();
    const { theme, setTheme } = useTheme();
    // next-themes knows the stored theme only in the browser
    const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);
    const mode = mounted ? (theme === "light" || theme === "dark" ? theme : "system") : "system";

    return (
        <>
            <FormSection footer={t("modeHint")}>
                <FormRow label={t("mode")} className="py-3">
                    <div role="radiogroup" aria-label={t("mode")} className="flex gap-3 sm:gap-4">
                        {(["light", "dark", "system"] as const).map((option) => {
                            const checked = mode === option;
                            return (
                                <button
                                    key={option}
                                    type="button"
                                    role="radio"
                                    aria-checked={checked}
                                    onClick={() => setTheme(option)}
                                    className="group/mode flex flex-col items-center gap-1.5 outline-none"
                                >
                                    <span
                                        className={cn(
                                            "relative h-12 w-[70px] overflow-hidden rounded-[7px] shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.15)] sm:h-[52px] sm:w-[76px]",
                                            "outline-offset-2 group-focus-visible/mode:sw-focus-ring",
                                            checked && "outline-[3px] outline-tint outline-solid",
                                        )}
                                    >
                                        {option === "system" ? (
                                            <>
                                                <ModePreview tone="light" wallpaper={desktop.settings.wallpaper} />
                                                {/* Auto: light in the upper left, dark in the lower right */}
                                                <ModePreview tone="dark" wallpaper={desktop.settings.wallpaper} className="[clip-path:polygon(100%_0,100%_100%,0_100%)]" />
                                            </>
                                        ) : (
                                            <ModePreview tone={option} wallpaper={desktop.settings.wallpaper} />
                                        )}
                                    </span>
                                    <span className={cn("text-callout", checked ? "font-medium text-label" : "text-secondary-label")}>
                                        {t(option === "system" ? "auto" : option)}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </FormRow>
                <FormRow label={t("accent")}>
                    <div role="radiogroup" aria-label={t("accent")} className="flex items-center gap-2">
                        {accents.map((accent) => {
                            const checked = desktop.settings.accent === accent.id;
                            return (
                                <button
                                    key={accent.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={checked}
                                    aria-label={t(`accents.${accent.id}`)}
                                    onClick={() => desktop.updateSettings({ accent: accent.id })}
                                    style={{ backgroundColor: accent.color }}
                                    className={cn(
                                        "flex size-4 items-center justify-center rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.15)] outline-none focus-visible:sw-focus-ring",
                                        "after:size-1.5 after:rounded-full after:bg-white after:opacity-0 aria-checked:after:opacity-100",
                                    )}
                                />
                            );
                        })}
                    </div>
                </FormRow>
            </FormSection>
            <IconStylePicker />
        </>
    );
}

function IconStylePicker() {
    const t = useTranslations("Desktop.settings.appearance");
    const iconStyle = useIconStyle();
    const labelId = useId();
    const darkSelected = iconStyle !== "light";

    return (
        <FormSection>
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-2.5 py-3 text-body">
                <span id={labelId} className="text-label">{t("iconStyle")}</span>
                <div className="ml-auto flex flex-col items-end gap-3">
                    <div role="radiogroup" aria-labelledby={labelId} className="flex gap-4">
                        {(["light", "dark"] as const).map((style) => (
                            <label key={style} className="flex min-w-14 cursor-pointer flex-col items-center gap-1.5">
                                <input
                                    type="radio"
                                    name={`${labelId}-style`}
                                    checked={style === (darkSelected ? "dark" : "light")}
                                    onChange={() => setIconStyle(style)}
                                    className="peer sr-only"
                                />
                                <Image
                                    src={`/icons/desktop/browser-${style}.webp`}
                                    alt=""
                                    width={320}
                                    height={320}
                                    unoptimized
                                    className="size-9 rounded-[22.5%] outline-offset-2 peer-checked:outline-[3px] peer-checked:outline-solid peer-checked:outline-tint peer-focus-visible:sw-focus-ring"
                                />
                                <span className="text-callout text-secondary-label peer-checked:font-semibold peer-checked:text-label">
                                    {t(`iconStyles.${style}`)}
                                </span>
                            </label>
                        ))}
                    </div>
                    {darkSelected && (
                        <div role="radiogroup" aria-label={t("darkIconTiming")} className="flex flex-wrap justify-end gap-x-3 gap-y-2">
                            {(["dark", "automatic"] as const).map((style) => (
                                <label key={style} className="flex cursor-pointer items-center gap-1.5 text-label">
                                    <input
                                        type="radio"
                                        name={`${labelId}-timing`}
                                        checked={iconStyle === style}
                                        onChange={() => setIconStyle(style)}
                                        className="size-4 accent-tint"
                                    />
                                    {t(style === "dark" ? "iconAlways" : "iconAutomatic")}
                                </label>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </FormSection>
    );
}

/** a thumbnail of the desktop in one appearance: the wallpaper, a menu bar and a window with a sidebar */
function ModePreview({ tone, wallpaper, className }: { tone: "light" | "dark"; wallpaper: string; className?: string }) {
    const dark = tone === "dark";
    return (
        <span aria-hidden data-wallpaper={wallpaper} className={cn("absolute inset-0", className)}>
            {dark ? <span className="absolute inset-0 bg-black/35" /> : null}
            <span className={cn("absolute inset-x-0 top-0 h-1.5", dark ? "bg-black/50" : "bg-white/60")} />
            <span className={cn("absolute top-3 right-2.5 bottom-0 left-2.5 flex overflow-hidden rounded-t-[4px] shadow-[0_1px_3px_rgb(0_0_0/0.25)]", dark ? "bg-neutral-800" : "bg-white")}>
                <span className={cn("flex h-full w-4 flex-col gap-0.5 p-1", dark ? "bg-neutral-700" : "bg-neutral-200")}>
                    <span className="flex gap-px">
                        <span className="size-[3px] rounded-full bg-system-red" />
                        <span className="size-[3px] rounded-full bg-system-yellow" />
                        <span className="size-[3px] rounded-full bg-system-green" />
                    </span>
                    <span className="mt-0.5 h-[3px] rounded-full bg-tint" />
                    <span className={cn("h-[3px] rounded-full", dark ? "bg-neutral-500" : "bg-neutral-300")} />
                </span>
                <span className="flex flex-1 flex-col gap-1 p-1.5">
                    <span className={cn("h-[3px] w-3/4 rounded-full", dark ? "bg-neutral-500" : "bg-neutral-300")} />
                    <span className={cn("h-[3px] w-1/2 rounded-full", dark ? "bg-neutral-600" : "bg-neutral-200")} />
                </span>
            </span>
        </span>
    );
}

function WallpaperPane() {
    const t = useTranslations("Desktop.settings.wallpaper");
    const desktop = useDesktop();

    return (
        <div role="radiogroup" aria-label={t("title")} className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {wallpapers.map((wallpaper) => {
                const checked = desktop.settings.wallpaper === wallpaper;
                return (
                    <button
                        key={wallpaper}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => desktop.updateSettings({ wallpaper })}
                        className="group/wallpaper flex flex-col items-center gap-1.5 rounded-sw-card outline-none"
                    >
                        <span
                            data-wallpaper={wallpaper}
                            className={cn(
                                "aspect-[16/10] w-full rounded-[9px] shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.15)]",
                                "outline-offset-2 group-focus-visible/wallpaper:sw-focus-ring",
                                checked && "outline-[3px] outline-tint outline-solid",
                            )}
                        />
                        <span className={cn("text-callout", checked ? "text-label" : "text-secondary-label")}>{t(`names.${wallpaper}`)}</span>
                    </button>
                );
            })}
        </div>
    );
}

function DockPane() {
    const t = useTranslations("Desktop.settings.dock");
    const desktop = useDesktop();
    const { dockSize, magnification, magnificationScale, indicators } = desktop.settings;

    return (
        <>
            <FormSection>
                <FormRow label={t("size")}>
                    <SliderRow
                        label={t("size")}
                        min={32}
                        max={72}
                        value={dockSize}
                        onChange={(value) => desktop.updateSettings({ dockSize: value })}
                        start={t("small")}
                        end={t("large")}
                    />
                </FormRow>
                <FormRow label={t("magnification")} description={t("magnificationHint")}>
                    <GlassSwitch size="sm" aria-label={t("magnification")} checked={magnification} onCheckedChange={(checked) => desktop.updateSettings({ magnification: checked })} />
                </FormRow>
                <FormRow label={t("magnificationSize")} className={magnification ? undefined : "opacity-45"}>
                    <SliderRow
                        label={t("magnificationSize")}
                        min={1.2}
                        max={2.2}
                        step={0.05}
                        disabled={!magnification}
                        value={magnificationScale}
                        onChange={(value) => desktop.updateSettings({ magnificationScale: value })}
                        start={t("small")}
                        end={t("large")}
                    />
                </FormRow>
            </FormSection>
            <FormSection>
                <FormRow label={t("indicators")}>
                    <GlassSwitch size="sm" aria-label={t("indicators")} checked={indicators} onCheckedChange={(checked) => desktop.updateSettings({ indicators: checked })} />
                </FormRow>
            </FormSection>
        </>
    );
}

/** GlassyUI's slider, with the ends of its scale named below it */
function SliderRow({ label, start, end, value, onChange, ...props }: { label: string; start: string; end: string; min: number; max: number; step?: number; value: number; disabled?: boolean; onChange: (value: number) => void }) {
    return (
        <div className="flex w-56 flex-col gap-1">
            <GlassSlider aria-label={label} value={[value]} onValueChange={([next]) => onChange(next)} {...props} />
            <div aria-hidden className="flex justify-between text-footnote text-secondary-label">
                <span>{start}</span>
                <span>{end}</span>
            </div>
        </div>
    );
}

function LanguagePane() {
    const t = useTranslations("Desktop.settings.language");
    const tLocale = useTranslations("LocaleSwitcher");
    const desktop = useDesktop();
    const active = useLocale();
    const [pending, startTransition] = useTransition();

    const select = (locale: Locale) => {
        if (locale === active) return;
        // setting the cookie in a server action refreshes this page; the page in the browser reloads itself
        startTransition(async () => {
            await setLocale(locale);
            desktop.reloadBrowser();
        });
    };

    return (
        <FormSection footer={t("hint")}>
            <FormRow label={t("label")}>
                <PopupButton value={active} onValueChange={(value) => select(value as Locale)} disabled={pending}>
                    <PopupButtonTrigger aria-label={t("label")}>
                        <PopupButtonValue>{(value: Locale) => tLocale(value)}</PopupButtonValue>
                    </PopupButtonTrigger>
                    <PopupButtonContent>
                        {locales.map((locale) => (
                            <PopupButtonItem key={locale} value={locale}>
                                {tLocale(locale)}
                            </PopupButtonItem>
                        ))}
                    </PopupButtonContent>
                </PopupButton>
            </FormRow>
        </FormSection>
    );
}

function AboutPane() {
    const t = useTranslations("Desktop.settings.about");
    const desktop = useDesktop();

    return (
        <div className="flex flex-col items-center gap-3 pt-4 text-center">
            <span aria-hidden className="flex size-20 items-center justify-center rounded-[22.5%] bg-linear-to-b from-system-gray/40 to-system-gray/80 font-name-wide text-[30px] text-white shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.12),0_2px_8px_rgb(0_0_0/0.18)]">
                FK
            </span>
            <div>
                <h3 className="text-title2 font-bold">{t("name")}</h3>
                <p className="text-callout text-secondary-label">{t("kind")}</p>
            </div>
            <p className="max-w-96 text-body text-secondary-label">{t("text")}</p>
            <div className="mt-1 flex gap-2">
                <button type="button" onClick={() => desktop.openInBrowser("/projects/swiftcn")} className={buttonVariants({ variant: "bordered" })}>
                    {t("swiftcn")}
                </button>
                <a href="https://glassyui.com" target="_blank" rel="noreferrer" className={buttonVariants({ variant: "bordered" })}>
                    {t("glassyui")}
                </a>
            </div>
        </div>
    );
}
