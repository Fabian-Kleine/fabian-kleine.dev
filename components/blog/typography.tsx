import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = { children?: React.ReactNode; className?: string; id?: string };

export function TypographyH1({ children, className, id }: Props) {
    return <h1 id={id} className={cn("type-headline mt-4 mb-6 scroll-mt-28 text-balance", className)}>{children}</h1>;
}

export function TypographyH2({ children, className, id }: Props) {
    return <h2 id={id} className={cn("mt-14 mb-4 scroll-mt-28 font-heading text-[clamp(1.75rem,3.5vw,2rem)] leading-[1.125] font-semibold tracking-[0.004em] text-balance", className)}>{children}</h2>;
}

export function TypographyH3({ children, className, id }: Props) {
    return <h3 id={id} className={cn("mt-10 mb-3 scroll-mt-28 font-heading text-2xl leading-[1.17] font-semibold tracking-[0.009em]", className)}>{children}</h3>;
}

export function TypographyH4({ children, className, id }: Props) {
    return <h4 id={id} className={cn("mt-8 mb-2 scroll-mt-28 font-heading text-[19px] leading-[1.21] font-semibold tracking-[0.012em]", className)}>{children}</h4>;
}

export function TypographyP({ children, className }: Props) {
    return <p className={cn("text-[17px] leading-[1.6] text-foreground/90 not-first:mt-5", className)}>{children}</p>;
}

export function TypographyBlockquote({ children, className }: Props) {
    return <blockquote className={cn("my-8 border-l-2 border-primary pl-6 type-lead text-muted-foreground", className)}>{children}</blockquote>;
}

export function TypographyList({ children, className }: Props) {
    return <ul className={cn("my-5 ml-6 list-disc text-[17px] leading-[1.6] text-foreground/90 marker:text-muted-foreground [&>li]:mt-2", className)}>{children}</ul>;
}

export function TypographyOrderedList({ children, className }: Props) {
    return <ol className={cn("my-5 ml-6 list-decimal text-[17px] leading-[1.6] text-foreground/90 marker:text-muted-foreground [&>li]:mt-2", className)}>{children}</ol>;
}

export function TypographyInlineCode({ children, className }: Props) {
    // fenced blocks arrive as <code class="hljs language-x"> inside <pre>, leave those alone
    if (className?.includes("language-") || className?.includes("hljs")) return <code className={className}>{children}</code>;
    return <code className={cn("rounded-control bg-surface px-1.5 py-0.5 font-mono text-[0.88em]", className)}>{children}</code>;
}

export function TypographyLink({ children, className, ...props }: { children: React.ReactNode; className?: string } & React.ComponentProps<typeof Link>) {
    return (
        <Link className={cn("text-link underline-offset-4 hover:underline", className)} target="_blank" rel="noopener noreferrer" {...props}>
            {children}
        </Link>
    );
}
