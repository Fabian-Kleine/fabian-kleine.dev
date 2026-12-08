import Image from "next/image";
import { cn, getSimpleIconsUrl } from "@/lib/utils";
import { brandLogos } from "@/lib/brand-logos";
import monoIcons from "@/lib/mono-icons.json";

/**
 * A brand icon: the Logoforge component when Logoforge has the brand (its own dark variant handles dark mode),
 * otherwise the self-hosted SimpleIcons SVG, where black-only brands are inverted in dark mode.
 * `name` is the accessible name; pass "" when visible text already names the brand.
 */
export function TechIcon({ name, icon, size = 24, className }: { name: string; icon: string; size?: number; className?: string }) {
    const logo = brandLogos[icon.toLowerCase()];
    if (logo) return <logo.Logo title={name} width={size} height={size} className={cn("shrink-0", className)} />;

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
