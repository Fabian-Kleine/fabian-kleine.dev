import { cn } from "@/lib/utils";

type SectionProps = {
    id?: string;
    eyebrow?: React.ReactNode;
    title: React.ReactNode;
    lead?: React.ReactNode;
    /** alternating #f5f5f7 band like apple.com */
    surface?: boolean;
    /** near-black band (#272729) that separates light sections by color instead of a border */
    dark?: boolean;
    /** headline centered above the content */
    center?: boolean;
    /** headline and content inside one rounded surface card, like Apple's "reasons to buy" grids */
    panel?: boolean;
    /** a link beside the headline, at the right edge (Apple's "Watch the film"); it wraps under the headline on narrow screens */
    action?: React.ReactNode;
    /** the headline fades with the scroll position (`scroll-appear`) instead of once on entering the view */
    scrollAppear?: boolean;
    className?: string;
    children?: React.ReactNode;
};

export const container = "mx-auto w-full max-w-[1260px] px-5 sm:px-6";

export function Section({ id, eyebrow, title, lead, surface, dark, center, panel, action, scrollAppear, className, children }: SectionProps) {
    const headingId = id ? `${id}-title` : undefined;

    return (
        <section id={id} aria-labelledby={headingId} className={cn("scroll-mt-11 py-[clamp(4.5rem,11vw,8rem)]", surface && "bg-surface", dark && "bg-tile", className)}>
            {/* the dark palette starts inside, so the band itself still takes --tile from the page's theme */}
            <div className={cn(container, dark && "dark text-foreground")}>
                <div className={cn(panel && "rounded-tile bg-surface px-5 py-10 sm:p-10 lg:p-16")}>
                    <div data-reveal={scrollAppear ? undefined : true} className={cn(scrollAppear && "scroll-appear", "mb-[clamp(2.5rem,6vw,4rem)] flex flex-wrap items-end justify-between gap-x-8 gap-y-4")}>
                        <header className={cn("flex max-w-3xl flex-col gap-3", center && "mx-auto items-center text-center")}>
                            {eyebrow && <p className="type-eyebrow text-muted-foreground">{eyebrow}</p>}
                            <h2 id={headingId} className="type-headline text-balance">{title}</h2>
                            {lead && <p className="type-lead max-w-2xl text-muted-foreground text-pretty">{lead}</p>}
                        </header>
                        {action && <div className="text-[17px] sm:pb-1">{action}</div>}
                    </div>
                    {children}
                </div>
            </div>
        </section>
    );
}
