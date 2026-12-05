import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

type ChevronLinkProps = {
    href: string;
    children: React.ReactNode;
    /** opens in a new tab and points the arrow up-right */
    external?: boolean;
    className?: string;
};

/** Apple's "Learn more >" text link */
export function ChevronLink({ href, children, external, className }: ChevronLinkProps) {
    const classes = cn("group/chevron inline-flex items-center gap-0.5 text-link hover:underline underline-offset-4", className);
    const icon = (
        <HugeiconsIcon
            icon={external ? ArrowUpRight01Icon : ArrowRight01Icon}
            strokeWidth={2}
            className="size-[0.95em] transition-transform group-hover/chevron:translate-x-0.5"
        />
    );

    if (external) {
        return <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>{children}{icon}</a>;
    }
    return <Link href={href} className={classes}>{children}{icon}</Link>;
}
