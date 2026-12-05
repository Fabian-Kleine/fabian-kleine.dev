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

/** Apple style product tile: centered copy and links on top, media bleeding out of the bottom */
export function ProjectTile({ project, wide, className }: ProjectTileProps) {
    const t = useTranslations("Project");
    const status = projectStatus(project);
    const href = project.slug ? `/projects/${project.slug}` : undefined;

    return (
        <article
            data-reveal
            className={cn(
                "group/tile relative flex flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/5",
                wide && "lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center",
                className,
            )}
        >
            <div className={cn("flex flex-col items-center gap-3 px-7 pt-10 text-center sm:px-10", wide && "lg:items-start lg:py-14 lg:text-left")}>
                <StatusBadge status={status}>{t(status)}</StatusBadge>
                <h3 className="type-title text-balance">
                    {href ? (
                        // the whole tile is clickable through this link's ::after
                        <Link href={href} className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none after:focus-visible:ring-3 after:focus-visible:ring-ring/50">
                            {project.title}
                        </Link>
                    ) : project.title}
                </h3>
                <p className="max-w-md text-[17px] leading-[1.47] text-muted-foreground text-pretty first-letter:uppercase">{project.description}</p>
                {project.techs && project.techs.length > 0 && (
                    <ul className="flex flex-wrap justify-center gap-2.5 pt-1" aria-label={project.techs.map((tech) => tech.name).join(", ")}>
                        {project.techs.slice(0, 6).map((tech) => (
                            <li key={tech.icon} title={tech.name}>
                                <TechIcon name={tech.name} icon={tech.icon} size={20} />
                            </li>
                        ))}
                    </ul>
                )}
                {/* above the stretched title link so these stay clickable on their own */}
                <div className="relative z-1 flex flex-wrap justify-center gap-x-6 gap-y-1 pt-2 text-[17px]">
                    {href && <ChevronLink href={href}>{t("learnMore")}</ChevronLink>}
                    {project.demo && <ChevronLink href={project.demo} external>{t("liveDemo")}</ChevronLink>}
                    {project.github && <ChevronLink href={project.github} external>{t("sourceCode")}</ChevronLink>}
                </div>
            </div>
            <div className={cn("mt-8 px-6 sm:px-10", wide && "lg:mt-0 lg:py-10 lg:pr-10 lg:pl-0")}>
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
