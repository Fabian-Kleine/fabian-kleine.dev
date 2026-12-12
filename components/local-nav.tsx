import Link from "next/link";
import { CaretLeftIcon } from "@phosphor-icons/react/ssr";

import { container } from "@/components/section";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LocalNavProps = {
    title: string;
    /** the chevron back to the overview, e.g. all projects */
    back: { href: string; label: string };
    /** a small icon before the title, like an app's icon */
    icon?: string;
    /** the pill at the right edge; `external` opens it in a new tab */
    action?: { href: string; label: string; external?: boolean };
};

/** Apple's product sub-nav: a frosted bar under the global nav with the page's name and one action (project and app pages) */
export function LocalNav({ title, back, icon, action }: LocalNavProps) {
    return (
        <nav aria-label={title} className="glass sticky top-11 z-30 border-b border-foreground/8">
            <div className={cn(container, "flex h-13 items-center justify-between gap-4")}>
                <div className="flex min-w-0 items-center gap-3">
                    <Link href={back.href} className="flex items-center text-muted-foreground hover:text-foreground" aria-label={back.label}>
                        <CaretLeftIcon weight="bold" className="size-5" />
                    </Link>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {icon && <img src={icon} alt="" className="size-7 flex-none" />}
                    <span className="truncate text-[21px] font-semibold tracking-[0.011em]">{title}</span>
                </div>
                {action && (
                    <Button asChild size="sm" className="px-3.5 text-xs">
                        <a href={action.href} {...(action.external && { target: "_blank", rel: "noopener noreferrer" })}>
                            {action.label}
                        </a>
                    </Button>
                )}
            </div>
        </nav>
    );
}
