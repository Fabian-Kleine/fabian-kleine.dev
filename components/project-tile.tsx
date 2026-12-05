import Link from "next/link";
import { useTranslations } from "next-intl";
import ImageVideo from "@/components/blog/image-video";
import { ChevronLink } from "@/components/chevron-link";
import { StatusBadge } from "@/components/status-badge";
import { TechIcon } from "@/components/tech-icon";
import { projectStatus } from "@/lib/project-status";
import { cn } from "@/lib/utils";
import type { ProjectMetaData } from "@/types";

type ProjectTileProps = {
    project: ProjectMetaData;
    /** wide tile spanning the whole row, text beside the media on large screens */
    wide?: boolean;
    className?: string;
};

/**
 * Apple style product tile: centered copy and links on top, media bleeding out of the bottom.
 * Tiles share their parent grid's rows (subgrid), so titles, descriptions, icons, links and
 * media line up across a row whatever the length of the text. The parent must be a grid.
 */
export function ProjectTile({ project, wide, className }: ProjectTileProps) {
    const t = useTranslations("Project");
    const status = projectStatus(project);
    const href = project.slug ? `/projects/${project.slug}` : undefined;
    const techs = project.techs?.slice(0, 6) ?? [];

    return (
        <article
            data-reveal
            className={cn(
                "group/tile relative row-span-6 grid grid-rows-subgrid gap-y-3 overflow-hidden rounded-3xl bg-card px-6 pt-10 text-center ring-1 ring-foreground/5 sm:px-10",
                wide && "lg:row-span-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:grid-rows-none lg:items-center lg:gap-x-10 lg:py-10 lg:text-left",
                className,
            )}
        >
            {/* its children sit on the tile's rows directly; only the wide tile stacks them in a column */}
            <div className={cn("contents", wide && "lg:flex lg:flex-col lg:items-start lg:gap-3 lg:py-4")}>
                <div className="flex justify-center">
                    <StatusBadge status={status}>{t(status)}</StatusBadge>
                </div>
                <h3 className="type-title text-balance">
                    {href ? (
                        // the whole tile is clickable through this link's ::after
                        <Link href={href} className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none after:focus-visible:ring-3 after:focus-visible:ring-ring/50">
                            {project.title}
                        </Link>
                    ) : project.title}
                </h3>
                <p className={cn("mx-auto max-w-md text-[17px] leading-[1.47] text-muted-foreground text-pretty first-letter:uppercase", wide && "lg:mx-0")}>{project.description}</p>
                {/* rendered even when empty so every tile keeps the same rows */}
                <ul className={cn("flex flex-wrap justify-center gap-2.5 pt-1", wide && "lg:justify-start")} aria-label={techs.map((tech) => tech.name).join(", ") || undefined} aria-hidden={techs.length === 0 || undefined}>
                    {techs.map((tech) => (
                        <li key={tech.icon} title={tech.name}>
                            <TechIcon name={tech.name} icon={tech.icon} size={20} />
                        </li>
                    ))}
                </ul>
                {/* above the stretched title link so these stay clickable on their own */}
                <div className={cn("relative z-1 flex flex-wrap content-start justify-center gap-x-6 gap-y-1 pt-2 text-[17px]", wide && "lg:justify-start")}>
                    {href && <ChevronLink href={href}>{t("learnMore")}</ChevronLink>}
                    {project.demo && <ChevronLink href={project.demo} external>{t("liveDemo")}</ChevronLink>}
                    {project.github && <ChevronLink href={project.github} external>{t("sourceCode")}</ChevronLink>}
                </div>
            </div>
            <div className={cn("mt-5 self-end", wide && "lg:mt-0 lg:self-center")}>
                <div
                    className={cn(
                        "overflow-hidden rounded-t-2xl shadow-[0_-4px_30px_rgb(0_0_0/0.08)] ring-1 ring-foreground/8 transition-transform duration-700 ease-(--ease-apple) group-hover/tile:-translate-y-1.5",
                        wide && "lg:rounded-2xl",
                    )}
                >
                    <ImageVideo title={project.title} img={project.img} video={project.video} />
                </div>
            </div>
        </article>
    );
}
