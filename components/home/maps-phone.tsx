import { useTranslations } from "next-intl";
import {
    AppStoreLogoIcon,
    CalendarBlankIcon,
    CameraIcon,
    ChatCircleIcon,
    ClockIcon,
    CloudSunIcon,
    CompassIcon,
    EnvelopeSimpleIcon,
    GearSixIcon,
    ImagesSquareIcon,
    ListChecksIcon,
    MagnifyingGlassIcon,
    MapPinIcon,
    MapTrifoldIcon,
    MusicNotesIcon,
    NavigationArrowIcon,
    NotePencilIcon,
    PhoneIcon,
    WalletIcon,
} from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import { DeviceFrame } from "@/components/home/device-frame";
import { EuropeMap } from "@/components/home/europe-map";
import { OpenOnView } from "@/components/home/open-on-view";
import { StatusBar } from "@/components/home/status-bar";
import { devices } from "@/lib/devices";
import { cn } from "@/lib/utils";

const device = devices["iphone-18-pro-portrait"];

type AppId = "calendar" | "photos" | "camera" | "mail" | "clock" | "weather" | "notes" | "reminders" | "wallet" | "appStore" | "settings" | "phone" | "safari" | "messages" | "music";

type App = { id: AppId; icon: Icon; tile: string; glyph?: string };

/** the home screen's apps, four to a row; `null` is the slot the Maps app opens from */
const grid: (App | null)[] = [
    { id: "calendar", icon: CalendarBlankIcon, tile: "bg-white", glyph: "text-red-500" },
    { id: "photos", icon: ImagesSquareIcon, tile: "bg-white", glyph: "text-orange-400" },
    { id: "camera", icon: CameraIcon, tile: "bg-linear-to-b from-neutral-200 to-neutral-400", glyph: "text-neutral-800" },
    { id: "mail", icon: EnvelopeSimpleIcon, tile: "bg-linear-to-b from-sky-400 to-blue-600" },
    { id: "clock", icon: ClockIcon, tile: "bg-black" },
    { id: "weather", icon: CloudSunIcon, tile: "bg-linear-to-b from-sky-400 to-blue-500" },
    null,
    { id: "notes", icon: NotePencilIcon, tile: "bg-white", glyph: "text-amber-400" },
    { id: "reminders", icon: ListChecksIcon, tile: "bg-white", glyph: "text-blue-500" },
    { id: "wallet", icon: WalletIcon, tile: "bg-black" },
    { id: "appStore", icon: AppStoreLogoIcon, tile: "bg-linear-to-b from-sky-400 to-blue-600" },
    { id: "settings", icon: GearSixIcon, tile: "bg-linear-to-b from-neutral-400 to-neutral-600" },
];

const dock: App[] = [
    { id: "phone", icon: PhoneIcon, tile: "bg-linear-to-b from-green-400 to-green-600" },
    { id: "safari", icon: CompassIcon, tile: "bg-white", glyph: "text-blue-500" },
    { id: "messages", icon: ChatCircleIcon, tile: "bg-linear-to-b from-green-400 to-green-600" },
    { id: "music", icon: MusicNotesIcon, tile: "bg-linear-to-b from-pink-500 to-red-500" },
];

// the grid in screen-width units (cqi): icon size, gap between columns, top edge and row pitch; the Maps
// slot's center is where the app opens from (it must match the `null` above: third column, second row)
const ICON = 16;
const GAP = 7;
const TOP = 20;
const ROW = 24.5;
const slot = grid.indexOf(null);
const iconX = (100 - 4 * ICON - 3 * GAP) / 2 + (slot % 4) * (ICON + GAP) + ICON / 2;
const iconY = TOP + Math.floor(slot / 4) * ROW + ICON / 2;

type MapsPhoneProps = {
    label: string;
    place: string;
    title: string;
    subtitle: React.ReactNode;
    className?: string;
};

/**
 * an iPhone on its home screen that opens the Maps app once half of it is in view, the app growing out of its icon like
 * on iOS; the motion is the `maps-*` animations in globals.css, and without JS or with reduced motion the app is open
 */
export function MapsPhone({ label, place, title, subtitle, className }: MapsPhoneProps) {
    const t = useTranslations("Home.contact.apps");

    return (
        <OpenOnView className={cn("maps-phone", className)}>
            <DeviceFrame device={device} sizes="320px">
                <div
                    className="@container absolute inset-0"
                    style={
                        {
                            "--icon-x": `${iconX}cqi`,
                            "--icon-y": `${iconY}cqi`,
                            "--screen-h": `${(device.screen.height / device.screen.width) * 100}cqi`,
                        } as React.CSSProperties
                    }
                >
                    {/* the home screen */}
                    <div aria-hidden="true" className="maps-home absolute inset-0 bg-(image:--wallpaper) text-white">
                        <StatusBar island className="h-[16cqi]" />
                        <div className="absolute inset-x-0 grid grid-cols-[repeat(4,16cqi)] auto-rows-[24.5cqi] justify-center gap-x-[7cqi]" style={{ top: `${TOP}cqi` }}>
                            {grid.map((app) => (
                                <span key={app?.id ?? "maps"} className="flex flex-col items-center gap-[1.3cqi]">
                                    {app ? <AppTile app={app} /> : <span className="size-[16cqi]" />}
                                    <span className="text-[2.9cqi] leading-none">{t(app?.id ?? "maps")}</span>
                                </span>
                            ))}
                        </div>
                        <span className="absolute bottom-[27cqi] left-1/2 flex -translate-x-1/2 items-center gap-[1cqi] rounded-full bg-white/20 px-[3cqi] py-[1.3cqi] text-[3cqi] leading-none">
                            <MagnifyingGlassIcon weight="bold" className="size-[3cqi]" />
                            {t("search")}
                        </span>
                        <div className="absolute inset-x-[2.5cqi] bottom-[2.5cqi] flex h-[22cqi] items-center justify-around rounded-[13cqi] bg-white/25 px-[3cqi] backdrop-blur-md">
                            {dock.map((app) => (
                                <AppTile key={app.id} app={app} />
                            ))}
                        </div>
                    </div>

                    {/* the Maps app, which starts out as its icon in the empty slot */}
                    <div className="maps-window absolute inset-0 overflow-hidden">
                        <EuropeMap label={label} place={place} className="absolute inset-0 size-full" />
                        <StatusBar island className="absolute inset-x-0 top-0 h-[16cqi] text-map-label" />
                        <span aria-hidden="true" className="glass absolute top-[17cqi] right-[3cqi] flex flex-col rounded-[3.5cqi] text-muted-foreground">
                            <span className="flex size-[11cqi] items-center justify-center">
                                <MapTrifoldIcon className="size-[5.5cqi]" />
                            </span>
                            <span className="mx-[2cqi] h-px bg-foreground/10" />
                            <span className="flex size-[11cqi] items-center justify-center">
                                <NavigationArrowIcon weight="fill" className="size-[5cqi] -scale-x-100" />
                            </span>
                        </span>
                        {/* the place card, as Apple Maps' bottom sheet */}
                        <div className="glass absolute inset-x-[2.5cqi] bottom-[2.5cqi] rounded-[13cqi] px-[5cqi] pt-[2cqi] pb-[8cqi]">
                            <span aria-hidden="true" className="mx-auto block h-[1.2cqi] w-[10cqi] rounded-full bg-foreground/20" />
                            <div className="mt-[3cqi] flex items-center gap-[3cqi]">
                                <span className="flex size-[10cqi] flex-none items-center justify-center rounded-full bg-foreground text-background">
                                    <MapPinIcon className="size-[5cqi]" />
                                </span>
                                <span className="flex flex-col">
                                    <span className="text-[5cqi] leading-tight font-semibold">{title}</span>
                                    <span className="text-[3.8cqi] text-muted-foreground">{subtitle}</span>
                                </span>
                            </div>
                        </div>
                        <span aria-hidden="true" className="absolute bottom-[2.2cqi] left-1/2 h-[1.2cqi] w-[34cqi] -translate-x-1/2 rounded-full bg-foreground" />
                        {/* the app icon over the app while it grows, fading into the app; it sits on the square around the icon's center */}
                        <MapsIcon className="maps-icon absolute inset-x-0 h-[100cqi] w-full opacity-0" style={{ top: `calc(var(--icon-y) - 50cqi)` }} />
                    </div>
                </div>
            </DeviceFrame>
        </OpenOnView>
    );
}

function AppTile({ app }: { app: App }) {
    const Glyph = app.icon;
    return (
        <span className={cn("flex size-[16cqi] items-center justify-center rounded-[3.6cqi]", app.tile)}>
            <Glyph weight="fill" className={cn("size-[9cqi]", app.glyph ?? "text-white")} />
        </span>
    );
}

/** a Maps style icon of our own: land, a park, a river, a road and the red pin */
function MapsIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
    return (
        <svg viewBox="0 0 100 100" aria-hidden="true" className={className} style={style}>
            <rect width={100} height={100} className="fill-map-land" />
            <path d="M48 0H100V46Q80 52 66 38T48 0Z" className="fill-map-home" />
            <path d="M0 66Q26 58 40 76T52 100H0Z" className="fill-map-water" />
            <path d="M100 22L18 100" strokeWidth={9} className="stroke-map-pin-ring" />
            <g transform="translate(62 44)">
                <circle r={14} className="fill-map-pin stroke-map-pin-ring" strokeWidth={3} />
                <g className="fill-map-pin-needle stroke-map-pin-needle">
                    <circle cy={-3} r={4.5} strokeWidth={0} />
                    <path d="M0-1V8" strokeWidth={2.8} strokeLinecap="round" />
                </g>
            </g>
        </svg>
    );
}
