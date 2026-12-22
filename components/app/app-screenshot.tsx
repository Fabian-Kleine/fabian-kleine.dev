import { ImageIcon } from "@phosphor-icons/react/ssr";

import { DeviceFrame } from "@/components/home/device-frame";
import { ThemedImg } from "@/components/themed-img";
import { devices } from "@/lib/devices";
import { cn } from "@/lib/utils";
import type { AppMetaData } from "@/types";

type AppScreenshotProps = {
    os: AppMetaData["os"];
    img?: AppMetaData["img"];
    title: string;
    /** shown in place of a screenshot that is not there yet */
    soon: string;
    className?: string;
};

/**
 * The app's screenshot under the hero's text: a Mac app's as a window on the MacBook Pro's desktop, a Windows app's on its own,
 * like a window on the desktop (Windows 11's small corners and the product shadow).
 */
export function AppScreenshot({ os, img, title, soon, className }: AppScreenshotProps) {
    const placeholder = (
        <div className="flex size-full flex-col items-center justify-center gap-3 text-muted-foreground">
            <ImageIcon aria-hidden className="size-10" />
            <span className="text-sm">{soon}</span>
        </div>
    );

    if (os === "macos") {
        return (
            <DeviceFrame device={devices["macbook-pro"]} sizes="(min-width: 1100px) 1100px, 100vw" className={cn("mx-auto w-full max-w-[1100px]", className)}>
                {/* like the homepage's apps showcase: the screenshot as a window on the wallpaper, with room around it */}
                {img ? (
                    <div className="flex size-full items-center justify-center bg-(image:--wallpaper) p-[7%]">
                        <ThemedImg src={img} alt={title} className="block h-auto max-h-full w-auto max-w-full rounded-control shadow-product" />
                    </div>
                ) : (
                    <div className="size-full bg-surface">{placeholder}</div>
                )}
            </DeviceFrame>
        );
    }

    return (
        <div className={cn("flex justify-center", className)}>
            {img ? (
                <ThemedImg src={img} alt={title} className="block h-auto max-w-full rounded-control shadow-product ring-1 ring-foreground/10" />
            ) : (
                <div className="aspect-[16/10] w-full max-w-[900px] rounded-tile bg-surface">{placeholder}</div>
            )}
        </div>
    );
}
