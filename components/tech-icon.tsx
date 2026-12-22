import Image from "next/image";
import { cn, getSimpleIconsUrl } from "@/lib/utils";
import { brandLogos } from "@/lib/brand-logos";
import monoIcons from "@/lib/mono-icons.json";

type TechIconProps = {
    name: string;
    icon: string;
    size?: number;
    /** one color, the current text color: Logoforge's mono variant, or the SimpleIcons shape painted in it */
    mono?: boolean;
    className?: string;
};

/**
 * A brand icon: the Logoforge component when Logoforge has the brand (its own dark variant handles dark mode),
 * otherwise the self-hosted SimpleIcons SVG, where black-only brands are inverted in dark mode.
 * `name` is the accessible name; pass "" when visible text already names the brand.
 */
export function TechIcon({ name, icon, size = 24, mono, className }: TechIconProps) {
    const logo = brandLogos[icon.toLowerCase()];
    if (logo && (!mono || logo.mono)) {
        return <logo.Logo title={name} variant={mono ? "mono" : undefined} width={size} height={size} className={cn("shrink-0", className)} />;
    }

    if (mono) {
        // brands without a mono variant: the SimpleIcons SVG as a mask, filled with the text color
        const src = `url(${getSimpleIconsUrl(icon)})`;
        return (
            <span
                {...(name ? { role: "img", "aria-label": name } : { "aria-hidden": true })}
                className={cn("block shrink-0 bg-current", className)}
                style={{ width: size, height: size, maskImage: src, WebkitMaskImage: src, maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskPosition: "center", WebkitMaskPosition: "center" }}
            />
        );
    }

    return (
        <Image
            src={getSimpleIconsUrl(icon)}
            alt={name}
            width={size}
            height={size}
            unoptimized
            className={cn("shrink-0", monoIcons.includes(icon) && "dark:invert", className)}
        />
    );
}
