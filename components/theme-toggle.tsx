"use client";

import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { MoonIcon, SunIcon } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** switches between light and dark; both icons render so there is no hydration flash */
export function ThemeToggle({ className }: { className?: string }) {
    const t = useTranslations("Nav");
    const { resolvedTheme, setTheme } = useTheme();

    return (
        <Button
            variant="ghost"
            size="icon-sm"
            className={cn("text-foreground/80 hover:text-foreground", className)}
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
            <SunIcon className="dark:hidden" />
            <MoonIcon className="hidden dark:block" />
            <span className="sr-only">{t("theme")}</span>
        </Button>
    );
}
