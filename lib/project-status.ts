import type { ProjectMetaData } from "@/types";

export type ProjectStatus = "live" | "source" | "offline";

/** live demo first, then public source, otherwise the project can't be visited at all */
export function projectStatus({ demo, github }: Pick<ProjectMetaData, "demo" | "github">): ProjectStatus {
    if (demo) return "live";
    if (github) return "source";
    return "offline";
}
