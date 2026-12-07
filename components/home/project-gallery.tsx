import Link from "next/link";
import { getTranslations } from "next-intl/server";
import ImageVideo from "@/components/blog/image-video";
import { ChevronLink } from "@/components/chevron-link";
import { Badge } from "@/components/ui/badge";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { ProjectMetaData } from "@/types";

/** "Learn more." style sentence: capitalized, with a closing period */
const sentence = (text: string) => {
    const trimmed = text.trim();
    const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
};

const slide = "basis-[88%] pl-5 sm:basis-[78%] lg:basis-[68%]";
const media = "block overflow-hidden rounded-tile ring-1 ring-foreground/5";
// Apple tagline size (21px / 600) from sm up, with a little more leading since captions wrap
const caption = "max-w-[34rem] text-[17px] leading-[1.42] font-semibold tracking-[-0.01em] text-pretty sm:text-[21px] sm:leading-[1.29] sm:tracking-[0.011em]";

/**
 * Apple style gallery: big rounded media cards with a short caption below, the first card on the
 * content edge and the next ones peeking in from the right. Slides stay visible outside the
 * content width, so the parent section has to clip horizontal overflow.
 */
export async function ProjectGallery({ projects, more }: { projects: ProjectMetaData[]; more: ProjectMetaData[] }) {
    const t = await getTranslations("Home.projects");
    const tp = await getTranslations("Project");

    return (
        <Carousel opts={{ align: "start" }} aria-label={t("title")} className="[&_[data-slot=carousel-content]]:overflow-visible">
            <CarouselContent className="-ml-5">
                {projects.map((project) => {
                    // projects without a write-up open their demo or source instead
                    const href = project.slug ? `/projects/${project.slug}` : project.demo ?? project.github;
                    const external = !project.slug;
                    return (
                        <CarouselItem key={project.title} className={slide}>
                            <article className="flex flex-col gap-7">
                                {href ? (
                                    // the links below carry the same targets for keyboard and screen readers
                                    <Link
                                        href={href}
                                        tabIndex={-1}
                                        aria-hidden="true"
                                        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                                        className={`group/media ${media}`}
                                    >
                                        <ImageVideo title={project.title} img={project.img} video={project.video} className="transition-transform duration-700 ease-(--ease-apple) group-hover/media:scale-[1.03]" />
                                    </Link>
                                ) : (
                                    <div className={media}>
                                        <ImageVideo title={project.title} img={project.img} video={project.video} />
                                    </div>
                                )}
                                <div className="flex flex-col gap-3 px-1">
                                    <div className={caption}>
                                        <h3 className="inline">{project.title}.</h3>{" "}
                                        <span className="text-muted-foreground">{sentence(project.description)}</span>
                                    </div>
                                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-[17px]">
                                        {project.slug && <ChevronLink href={`/projects/${project.slug}`}>{tp("learnMore")}</ChevronLink>}
                                        {project.demo && <ChevronLink href={project.demo} external>{tp("liveDemo")}</ChevronLink>}
                                        {project.github && <ChevronLink href={project.github} external>{tp("sourceCode")}</ChevronLink>}
                                    </div>
                                </div>
                            </article>
                        </CarouselItem>
                    );
                })}

                {/* the rest of the portfolio as the closing slide */}
                {more.length > 0 && (
                    <CarouselItem className={slide}>
                        <article className="flex flex-col gap-7">
                            <div className={`${media} flex aspect-video items-center justify-center bg-card p-8 sm:p-12`}>
                                <ul className="flex max-w-xl flex-wrap justify-center gap-2">
                                    {more.map((project) => (
                                        <li key={project.title}>
                                            {project.slug ? (
                                                <Badge asChild variant="secondary" className="h-8 px-3.5 text-[13px]">
                                                    <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary" className="h-8 px-3.5 text-[13px]">{project.title}</Badge>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="flex flex-col gap-3 px-1">
                                <div className={caption}>
                                    <h3 className="inline">{t("moreTitle")}</h3>{" "}
                                    <span className="text-muted-foreground">{t("moreText", { count: more.length })}</span>
                                </div>
                                <ChevronLink href="/projects" className="text-[17px]">{t("moreCta")}</ChevronLink>
                            </div>
                        </article>
                    </CarouselItem>
                )}
            </CarouselContent>

            <div className="mt-10 flex justify-end gap-3.5">
                <CarouselPrevious aria-label={t("previous")} className="static disabled:opacity-35" />
                <CarouselNext aria-label={t("next")} className="static disabled:opacity-35" />
            </div>
        </Carousel>
    );
}
