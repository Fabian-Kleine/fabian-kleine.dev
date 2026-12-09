import Link from "next/link";
import { useTranslations } from "next-intl";
import { CaretRightIcon } from "@phosphor-icons/react/ssr";
import ImageVideo from "@/components/blog/image-video";
import { ChevronLink } from "@/components/chevron-link";
import { DeviceFrame } from "@/components/home/device-frame";
import { StatusDot } from "@/components/status-badge";
import { TechIcon } from "@/components/tech-icon";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { devices, type DeviceName } from "@/lib/devices";
import { projectStatus } from "@/lib/project-status";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/projects";
import type { ProjectMetaData } from "@/types";

/** white card, black tile (dark palette inside) or the pale blue tint */
type Tone = "light" | "dark" | "tint";
/** screenshot inset and running off the bottom, cropped into the bottom right corner, or on a device's screen */
type Media = "inset" | "corner" | "device";
/** the mockups a tile can show its screenshot on; the iPads stand centered and run off the bottom edge */
type TileDevice = Extract<DeviceName, "macbook-pro" | "ipad-mini" | "ipad-pro">;

export type BentoCell = {
    /** columns of the 12-column grid from lg up */
    span: 4 | 5 | 6 | 7 | 12;
    tone: Tone;
    media: Media;
    /** for `media: "device"`, default the MacBook */
    device?: TileDevice;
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
        // starlight iPad on black, where its light bezel stands out
        { span: 4, tone: "dark", media: "device", device: "ipad-mini" },
        { span: 4, tone: "light", media: "corner" },
    ],
    [
        { span: 5, tone: "light", media: "inset" },
        { span: 7, tone: "light", media: "device" },
    ],
    [
        { span: 4, tone: "light", media: "corner" },
        { span: 4, tone: "dark", media: "corner" },
        // space black iPad on white, never on a black tile where it would disappear
        { span: 4, tone: "light", media: "device", device: "ipad-pro" },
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
 * The whole tile links to the project's detail page, which the corner chip makes visible; demo and source links sit above that.
 */
export function ProjectTile({ project, cell, delay }: ProjectTileProps) {
    const t = useTranslations("Project");
    const status = projectStatus(project);
    const href = `/projects/${project.route}`;
    const wide = cell.span === 12;

    const links = [
        project.demo && { href: project.demo, label: t("liveDemo") },
        project.github && { href: project.github, label: t("sourceCode") },
    ].filter((link) => !!link);
    const [first, ...rest] = links;

    return (
        <article
            data-tile
            data-reveal
            data-reveal-delay={delay || undefined}
            className={cn(
                "relative flex flex-col overflow-hidden rounded-tile ring-1",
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
                    <Link href={href} data-tile-link className="after:absolute after:inset-0 after:rounded-tile focus-visible:outline-none after:focus-visible:focus-ring">
                        {project.title}
                    </Link>
                </h3>
                <p className={cn("max-w-md text-pretty text-muted-foreground first-letter:uppercase", cell.hero || wide ? "type-lead" : "text-[17px] leading-[1.47]")}>
                    {project.description}
                </p>
                {!!project.techs?.length && (
                    // above the stretched title link, like the links below, so the icons get the pointer for their tooltips
                    <TooltipProvider delayDuration={150}>
                        <ul data-tile-own className="relative z-1 flex flex-wrap gap-2.5 self-start pt-1">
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
                {/* above the stretched title link so these stay clickable on their own; hovering them leaves the corner chip closed */}
                {!!links.length && (
                    <div data-tile-own className={cn("relative z-1 flex flex-wrap items-center gap-x-6 gap-y-2 self-start pt-2 text-[17px]", cell.hero && "pt-4")}>
                        {cell.hero ? (
                            <>
                                <Button asChild size="xl">
                                    <a href={first.href} target="_blank" rel="noopener noreferrer">{first.label}</a>
                                </Button>
                                {rest.map((link) => <ChevronLink key={link.href} href={link.href} external>{link.label}</ChevronLink>)}
                            </>
                        ) : links.map((link) => <ChevronLink key={link.href} href={link.href} external>{link.label}</ChevronLink>)}
                    </div>
                )}
            </div>
            <TileMedia project={project} media={cell.media} device={cell.device} hero={cell.hero} wide={wide} />
            <MoreChip label={t("learnMore")} />
        </article>
    );
}

const lift = "transition-transform duration-700 ease-(--ease-apple) tile-active:-translate-y-1.5";

/** overshoots its size a little and settles, like the back to top button */
const spring = "ease-[cubic-bezier(0.34,1.56,0.64,1)]";

/**
 * Apple's corner chip on bento cards, the tile's sign that it is a link: a round chevron at rest,
 * springing open into a blue "Learn more" pill while the tile is hovered or its link has focus.
 * Decorative, the title link carries the name and takes the click.
 */
function MoreChip({ label }: { label: string }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "pointer-events-none absolute right-5 bottom-5 flex h-11 items-center rounded-full bg-chip text-foreground ring-1 ring-foreground/10 backdrop-blur-md sm:right-6 sm:bottom-6",
                "transition-colors duration-300 ease-apple tile-active:bg-primary tile-active:text-primary-foreground tile-active:ring-transparent motion-reduce:transition-none",
            )}
        >
            {/* the label's column grows from nothing, so the pill widens to the left of the chevron */}
            <span className={cn("grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity] duration-500 tile-active:grid-cols-[1fr] tile-active:opacity-100 motion-reduce:transition-none", spring)}>
                <span className="overflow-hidden">
                    <span className="block pl-5 text-sm font-semibold whitespace-nowrap">{label}</span>
                </span>
            </span>
            <span className="grid size-11 place-items-center">
                <CaretRightIcon weight="bold" className="size-4" />
            </span>
        </span>
    );
}

type TileMediaProps = { project: ProjectMetaData; media: Media; device?: TileDevice; hero?: boolean; wide: boolean };

function TileMedia({ project, media, device = "macbook-pro", hero, wide }: TileMediaProps) {
    const screenshot = (className?: string) => (
        <ImageVideo title={project.title} img={project.img} video={project.video} className={cn("aspect-auto h-full object-top", className)} />
    );

    return (
        <div
            aria-hidden="true"
            // clicks pass through to the title link's stretched ::after, which this would otherwise cover
            className={cn(
                "pointer-events-none relative flex-1",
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
                    device={devices[device]}
                    sizes={device === "macbook-pro" ? "(min-width: 1024px) 760px, 100vw" : "(min-width: 1024px) 420px, (min-width: 768px) 50vw, 100vw"}
                    className={cn(
                        "absolute top-0 left-1/2 -translate-x-1/2",
                        // the MacBook is wider than its tile; an iPad stays inside the sides, centered, and runs off the bottom edge
                        device === "macbook-pro" ? "w-[min(46rem,112%)]" : "w-[min(26rem,86%)]",
                        lift,
                    )}
                >
                    {screenshot("object-cover")}
                </DeviceFrame>
            )}
        </div>
    );
}
