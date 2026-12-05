"use client";

import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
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
            <HugeiconsIcon icon={Sun03Icon} strokeWidth={1.75} className="dark:hidden" />
            <HugeiconsIcon icon={Moon02Icon} strokeWidth={1.75} className="hidden dark:block" />
            <span className="sr-only">{t("theme")}</span>
        </Button>
    );
}
