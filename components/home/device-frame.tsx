import Image from "next/image";
import type { Device } from "@/lib/devices";
import { cn } from "@/lib/utils";

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

type DeviceFrameProps = {
    device: Device;
    sizes: string;
    /** turns the device around (a landscape phone with its Dynamic Island on the right); the content stays upright */
    flip?: boolean;
    className?: string;
    style?: React.CSSProperties;
    children: React.ReactNode;
};

/** device mockup with its content underneath the transparent screen, clipped to the screen's rounded corners */
export function DeviceFrame({ device, sizes, flip, className, style, children }: DeviceFrameProps) {
    const { screen } = device;
    const x = flip ? device.width - screen.x - screen.width : screen.x;
    const y = flip ? device.height - screen.y - screen.height : screen.y;
    const radius = screen.radius ?? 0;

    return (
        <div className={cn("relative", className)} style={style}>
            <div
                className="absolute overflow-hidden bg-black"
                style={{
                    left: percent(x, device.width),
                    top: percent(y, device.height),
                    width: percent(screen.width, device.width),
                    height: percent(screen.height, device.height),
                    borderRadius: `${percent(radius, screen.width)} / ${percent(radius, screen.height)}`,
                }}
            >
                {children}
            </div>
            <Image
                src={device.src}
                alt=""
                width={device.width}
                height={device.height}
                sizes={sizes}
                draggable={false}
                className={cn("pointer-events-none relative block h-auto w-full select-none", flip && "rotate-180")}
            />
        </div>
    );
}
