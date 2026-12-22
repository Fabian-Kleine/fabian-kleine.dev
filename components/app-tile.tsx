import type { AppIcon } from "@/lib/expertise";
import { brandLogos } from "@/lib/brand-logos";
import { cn, getSimpleIconsUrl } from "@/lib/utils";

/**
 * A tech as an app icon: its own Icon Composer icon where there is one (public/icons/apps). Otherwise colored tiles are a gradient of its brand color (or one flat color) with a glow of the same color
 * under them, and the logo on top in its Logoforge one-color variant, white (black on light brand colors). White tiles have
 * a hairline border, a neutral shadow and the logo in its own colors (its light version, also in dark mode). Logos without a
 * one-color variant keep their own colors; brands missing on Logoforge use their SimpleIcons shape. The logo itself is never
 * recolored beyond that, nor shaded.
 */
export function AppTile({ app, large, className }: { app: AppIcon; large?: boolean; className?: string }) {
    if (app.image) {
        // its own app icon, transparent around the squircle: the shadow follows that shape
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={app.image}
                alt=""
                loading="lazy"
                decoding="async"
                className={cn("block shrink-0", large ? "drop-shadow-app-icon-large" : "drop-shadow-app-icon", className)}
            />
        );
    }

    const logo = brandLogos[app.icon.toLowerCase()];
    const white = app.finish === "white";
    const ink = app.light ? "text-black/85" : "text-white";
    const glow = white ? "rgb(0 0 0 / 0.16)" : `color-mix(in oklch, ${app.color} ${large ? 75 : 70}%, transparent)`;
    const tile: React.CSSProperties = {
        background:
            app.finish === "gradient"
                ? `linear-gradient(160deg, color-mix(in oklch, ${app.color} 60%, white) 0%, ${app.color} 55%, color-mix(in oklch, ${app.color} 75%, black) 100%)`
                : white
                  ? "white"
                  : app.color,
        boxShadow: [large ? `0 14px 30px -10px ${glow}` : `0 6px 14px -5px ${glow}`, app.finish === "gradient" && "inset 0 1px 0 rgb(255 255 255 / 0.3)"]
            .filter(Boolean)
            .join(", "),
    };

    return (
        <span className={cn("relative block shrink-0 rounded-[22.5%]", white && "border border-black/10", className)} style={tile}>
            {white && logo ? (
                <logo.Logo title="" {...(logo.themed && { mode: "light" as const })} className="absolute top-[20%] left-[20%] size-[60%]" />
            ) : white ? (
                <span className="absolute inset-[22%]" style={{ backgroundColor: app.color, ...maskStyle(getSimpleIconsUrl(app.icon)) }} />
            ) : logo?.mono ? (
                <logo.Logo variant="mono" title="" className={cn("absolute top-[22%] left-[22%] size-[56%]", ink)} />
            ) : logo ? (
                <logo.Logo title="" className="absolute top-[20%] left-[20%] size-[60%]" />
            ) : (
                <span className={cn("absolute inset-[22%]", app.light ? "bg-black/85" : "bg-white")} style={maskStyle(getSimpleIconsUrl(app.icon))} />
            )}
        </span>
    );
}

/** paints an element in the shape of a SimpleIcons SVG (the fallback for brands missing on Logoforge) */
export function maskStyle(src: string): React.CSSProperties {
    return {
        maskImage: `url(${src})`,
        WebkitMaskImage: `url(${src})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
    };
}
