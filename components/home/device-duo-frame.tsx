import { DeviceFrame } from "@/components/home/device-frame";
import type { DeviceDuo } from "@/lib/devices";
import { cn } from "@/lib/utils";

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

type DeviceDuoFrameProps = {
    duo: DeviceDuo;
    /** the laptop image's `sizes` */
    sizes: string;
    /** the phone image's `sizes` (it is about a fifth of the box) */
    phoneSizes: string;
    className?: string;
    style?: React.CSSProperties;
    /** the laptop's screen */
    laptop: React.ReactNode;
    /** the phone's screen */
    phone: React.ReactNode;
};

/** a laptop and a phone standing in front of it, each with its content underneath its screen */
export function DeviceDuoFrame({ duo, sizes, phoneSizes, className, style, laptop, phone }: DeviceDuoFrameProps) {
    const place = (part: DeviceDuo["laptop"]) => ({
        left: percent(part.x, duo.width),
        top: percent(part.y, duo.height),
        width: percent(part.width, duo.width),
    });

    return (
        <div className={cn("relative", className)} style={{ aspectRatio: `${duo.width} / ${duo.height}`, ...style }}>
            <DeviceFrame device={duo.laptop.device} sizes={sizes} className="absolute" style={place(duo.laptop)}>
                {laptop}
            </DeviceFrame>
            <DeviceFrame device={duo.phone.device} sizes={phoneSizes} className="absolute" style={place(duo.phone)}>
                {phone}
            </DeviceFrame>
        </div>
    );
}
