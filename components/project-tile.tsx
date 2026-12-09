import Link from "next/link";
import { useTranslations } from "next-intl";
import ImageVideo from "@/components/blog/image-video";
import { ChevronLink } from "@/components/chevron-link";
import { DeviceFrame } from "@/components/home/device-frame";
import { StatusDot } from "@/components/status-badge";
import { TechIcon } from "@/components/tech-icon";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { devices } from "@/lib/devices";
import { projectStatus } from "@/lib/project-status";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/projects";
import type { ProjectMetaData } from "@/types";

/** white card, black tile (dark palette inside) or the pale blue tint */
type Tone = "light" | "dark" | "tint";
/** screenshot inset and running off the bottom, cropped into the bottom right corner, or on a MacBook's screen */
type Media = "inset" | "corner" | "device";

export type BentoCell = {
    /** columns of the 12-column grid from lg up */
    span: 4 | 5 | 6 | 7 | 12;
    tone: Tone;
    media: Media;
    /** bigger type and a pill for the first action */
    hero?: boolean;
};

const rows: BentoCell[][] = [
    [
        { span: 7, tone: "tint", media: "inset", hero: true },
        { span: 5, tone: "dark", media: "corner", hero: true },
    ],
    [
        { span: 4, tone: "light", media: "corner" },
        { span: 4, tone: "dark", media: "corner" },
        { span: 4, tone: "light", media: "corner" },
    ],
    [
        { span: 5, tone: "light", media: "inset" },
        { span: 7, tone: "light", media: "device" },
    ],
    [
        { span: 4, tone: "light", media: "corner" },
        { span: 4, tone: "dark", media: "corner" },
        { span: 4, tone: "light", media: "corner" },
    ],
];

/**
 * Bento layout for `count` tiles: the rows above in turn, like Apple's product grids.
 * What is left over and does not fill the next row ends the grid as one wide tile
 * (or two halves for two).
 */
export function bentoLayout(count: number): BentoCell[] {
    const cells: BentoCell[] = [];
    for (let row = 0; cells.length < count; row++) {
        const cols = rows[row % rows.length];
        const left = count - cells.length;
        if (left >= cols.length) cells.push(...cols);
        else if (left === 1) cells.push({ span: 12, tone: "tint", media: "corner" });
        else cells.push(...cols.slice(0, left).map((cell): BentoCell => ({ ...cell, span: 6, hero: false })));
    }
    return cells;
}

/** ms each tile's scroll reveal waits, so tiles side by side in a row come in one after the other */
export function revealDelays(cells: BentoCell[]) {
    const delays: number[] = [];
    let filled = 0;
    for (const cell of cells) {
        const column = filled % 12;
        delays.push(Math.round(column / 4) * 100);
        filled += cell.span;
    }
    return delays;
}

const spans: Record<BentoCell["span"], string> = {
    4: "lg:col-span-4",
    5: "lg:col-span-5",
    6: "lg:col-span-6",
    7: "lg:col-span-7",
    12: "md:col-span-2 lg:col-span-12",
};

const tones: Record<Tone, string> = {
    light: "bg-card ring-foreground/5",
    // the dark palette starts on the tile itself, so links turn sky blue and text white
    dark: "dark bg-background text-foreground ring-foreground/10",
    tint: "tone-tint ring-foreground/5",
};

type ProjectTileProps = {
    project: Project;
    cell: BentoCell;
    /** ms the scroll reveal waits, to stagger a row */
    delay?: number;
};

/**
 * A tile of the projects bento: copy and links top left, the screenshot running off the tile's bottom edge.
 * The whole tile links to the project's detail page; "Learn more" shows only when there is no demo or source to link.
 */
export function ProjectTile({ project, cell, delay }: ProjectTileProps) {
    const t = useTranslations("Project");
    const status = projectStatus(project);
    const href = `/projects/${project.route}`;
    const wide = cell.span === 12;

    const links = [
        !project.demo && !project.github && { href, label: t("learnMore"), external: false },
        project.demo && { href: project.demo, label: t("liveDemo"), external: true },
        project.github && { href: project.github, label: t("sourceCode"), external: true },
    ].filter((link) => !!link);
    const [first, ...rest] = links;

    return (
        <article
            data-reveal
            data-reveal-delay={delay || undefined}
            className={cn(
                "group/tile relative flex flex-col overflow-hidden rounded-tile ring-1",
                cell.hero ? "min-h-[clamp(34rem,60vw,42.5rem)]" : "min-h-120",
                wide && "lg:min-h-96 lg:flex-row",
                spans[cell.span],
                tones[cell.tone],
            )}
        >
            <div
                className={cn(
                    "flex flex-col gap-2 px-7 pt-9 sm:px-9",
                    cell.hero && "gap-3 sm:px-12 sm:pt-12",
                    wide && "lg:basis-5/12 lg:justify-center lg:py-12 lg:pl-12",
                )}
            >
                <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                    {status === "live" && <StatusDot />}
                    {t(status)}
                </p>
                <h3 className={cn("text-balance", cell.hero || wide ? "type-headline" : "type-title")}>
                    {/* the whole tile is clickable through this link's ::after */}
                    <Link href={href} className="after:absolute after:inset-0 after:rounded-tile focus-visible:outline-none after:focus-visible:focus-ring">
                        {project.title}
                    </Link>
                </h3>
                <p className={cn("max-w-md text-pretty text-muted-foreground first-letter:uppercase", cell.hero || wide ? "type-lead" : "text-[17px] leading-[1.47]")}>
                    {project.description}
                </p>
                {!!project.techs?.length && (
                    // above the stretched title link, like the links below, so the icons get the pointer for their tooltips
                    <TooltipProvider delayDuration={150}>
                        <ul className="relative z-1 flex flex-wrap gap-2.5 self-start pt-1">
                            {project.techs.slice(0, 6).map((tech) => (
                                <li key={tech.icon} className="flex">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            {/* gray at rest, its brand colors fading in on hover */}
                                            <span className="group/icon relative flex text-muted-foreground">
                                                <TechIcon name={tech.name} icon={tech.icon} size={cell.hero ? 24 : 20} mono className="transition-opacity duration-300 group-hover/icon:opacity-0" />
                                                <TechIcon name="" icon={tech.icon} size={cell.hero ? 24 : 20} className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/icon:opacity-100" />
                                            </span>
                                        </TooltipTrigger>
                                        {/* portalled out of the tile, so on black tiles it takes the dark palette itself and turns light */}
                                        <TooltipContent sideOffset={6} className={cn(cell.tone === "dark" && "dark")}>{tech.name}</TooltipContent>
                                    </Tooltip>
                                </li>
                            ))}
                        </ul>
                    </TooltipProvider>
                )}
                {/* above the stretched title link so these stay clickable on their own */}
                <div className={cn("relative z-1 flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-[17px]", cell.hero && "pt-4")}>
                    {cell.hero && first ? (
                        <>
                            <Button asChild size="xl">
                                {first.external ? (
                                    <a href={first.href} target="_blank" rel="noopener noreferrer">{first.label}</a>
                                ) : (
                                    <Link href={first.href}>{first.label}</Link>
                                )}
                            </Button>
                            {rest.map((link) => <ChevronLink key={link.href} href={link.href} external={link.external}>{link.label}</ChevronLink>)}
                        </>
                    ) : links.map((link) => <ChevronLink key={link.href} href={link.href} external={link.external}>{link.label}</ChevronLink>)}
                </div>
            </div>
            <TileMedia project={project} media={cell.media} hero={cell.hero} wide={wide} />
        </article>
    );
}

const lift = "transition-transform duration-700 ease-(--ease-apple) group-hover/tile:-translate-y-1.5";

function TileMedia({ project, media, hero, wide }: { project: ProjectMetaData; media: Media; hero?: boolean; wide: boolean }) {
    const screenshot = (className?: string) => (
        <ImageVideo title={project.title} img={project.img} video={project.video} className={cn("aspect-auto h-full object-top", className)} />
    );

    return (
        <div
            aria-hidden="true"
            className={cn(
                "relative flex-1",
                hero ? "mt-10 min-h-72" : "mt-8 min-h-52",
                wide && "lg:mt-12",
            )}
        >
            {media === "inset" && (
                <div className={cn("absolute inset-x-7 top-0 -bottom-2 overflow-hidden rounded-t-card shadow-product ring-1 ring-foreground/8 sm:inset-x-9", hero && "sm:inset-x-12", lift)}>
                    {screenshot()}
                </div>
            )}
            {media === "corner" && (
                // wider than the tile, so the screenshot is cut off on the right like a window running off the edge
                <div className={cn("absolute top-0 -right-1/4 -bottom-2 left-7 overflow-hidden rounded-tl-card shadow-product ring-1 ring-foreground/8 sm:left-9", hero && "sm:left-12", wide &&"lg:left-0 lg:-right-12", lift)}>
                    {screenshot("object-left-top")}
                </div>
            )}
            {media === "device" && (
                <DeviceFrame
                    device={devices["macbook-pro"]}
                    sizes="(min-width: 1024px) 760px, 100vw"
                    className={cn("absolute top-0 left-1/2 w-[min(46rem,112%)] -translate-x-1/2", lift)}
                >
                    {screenshot("object-cover")}
                </DeviceFrame>
            )}
        </div>
    );
}
