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
    className?: string;
    children?: React.ReactNode;
};

export const container = "mx-auto w-full max-w-[1024px] px-5 sm:px-6";

export function Section({ id, eyebrow, title, lead, surface, dark, center, className, children }: SectionProps) {
    const headingId = id ? `${id}-title` : undefined;

    return (
        <section id={id} aria-labelledby={headingId} className={cn("scroll-mt-11 py-[clamp(4.5rem,11vw,8rem)]", surface && "bg-surface", dark && "bg-tile", className)}>
            {/* the dark palette starts inside, so the band itself still takes --tile from the page's theme */}
            <div className={cn(container, dark && "dark text-foreground")}>
                <header data-reveal className={cn("mb-[clamp(2.5rem,6vw,4rem)] flex max-w-3xl flex-col gap-3", center && "mx-auto items-center text-center")}>
                    {eyebrow && <p className="type-eyebrow text-muted-foreground">{eyebrow}</p>}
                    <h2 id={headingId} className="type-headline text-balance">{title}</h2>
                    {lead && <p className="type-lead max-w-2xl text-muted-foreground text-pretty">{lead}</p>}
                </header>
                {children}
            </div>
        </section>
    );
}
