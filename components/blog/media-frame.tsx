import { cn } from "@/lib/utils";

interface MediaFrameProps {
    children: React.ReactNode;
    caption?: React.ReactNode;
    width?: number;
    className?: string;
}

// spans only, markdown images end up inside a <p>
export function MediaFrame({ children, caption, width, className }: MediaFrameProps) {
    return (
        <span style={width ? { width: `${width}px` } : undefined} className={cn("mx-auto my-10 block w-fit max-w-full", className)}>
            <span className="relative block overflow-hidden rounded-card bg-surface ring-1 ring-foreground/8 sm:rounded-tile">{children}</span>
            {caption && <span className="mt-3 block text-center text-sm text-muted-foreground">{caption}</span>}
        </span>
    );
}
