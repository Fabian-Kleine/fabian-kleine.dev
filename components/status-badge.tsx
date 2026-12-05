import { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/lib/project-status";

/** green dot like an "available" indicator */
export function StatusDot({ className }: { className?: string }) {
    return (
        <span aria-hidden="true" className={cn("relative inline-flex size-2 flex-none", className)}>
            <span className="absolute inline-flex size-full rounded-full bg-success opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
        </span>
    );
}

export function StatusBadge({ status, children, className }: { status: ProjectStatus; children: ReactNode; className?: string }) {
    return (
        <Badge variant={status === "live" ? "secondary" : "outline"} className={cn(status === "offline" && "text-muted-foreground", className)}>
            {status === "live" && <StatusDot className="size-1.5 [&>span]:size-1.5" />}
            {children}
        </Badge>
    );
}
