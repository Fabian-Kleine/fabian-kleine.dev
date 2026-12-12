import type { Themed } from "@/types";
import { cn } from "@/lib/utils";

/** an image in one version, or one per theme that switches with the theme class, so it never flashes the wrong one */
export function ThemedImg({ src, alt, className, ...props }: { src: Themed; alt: string } & Omit<React.ComponentProps<"img">, "src" | "alt">) {
    /* eslint-disable @next/next/no-img-element */
    if (typeof src === "string") return <img src={src} alt={alt} className={className} {...props} />;
    return (
        <>
            <img src={src.light} alt={alt} className={cn(className, "dark:hidden")} {...props} />
            <img src={src.dark} alt={alt} className={cn(className, "hidden dark:block")} {...props} />
        </>
    );
    /* eslint-enable @next/next/no-img-element */
}
