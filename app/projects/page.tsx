import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProjectTile } from "@/components/project-tile";
import { container } from "@/components/section";
import { getProjects } from "@/lib/projects";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Projects");
    const tm = await getTranslations("Metadata");
    return { title: tm("projectTitle", { title: t("eyebrow") }) };
}

export default async function Projects() {
    const t = await getTranslations("Projects");
    const projects = await getProjects();
    const openSource = projects.filter((p) => p.github).length;

    return (
        <section aria-labelledby="projects-title" className="bg-surface pt-[clamp(3.5rem,9vw,6rem)] pb-[clamp(4.5rem,11vw,8rem)]">
            <div className={cn(container, "flex flex-col gap-[clamp(2.5rem,6vw,4rem)]")}>
                <header className="hero-in flex flex-col gap-3">
                    <p className="type-eyebrow text-muted-foreground">{t("eyebrow")}</p>
                    <h1 id="projects-title" className="type-headline text-balance">{t("title")}</h1>
                    <p className="type-lead text-muted-foreground">{t("lead", { total: projects.length, openSource })}</p>
                </header>
                <div className="grid gap-5 md:grid-cols-2">
                    {projects.map((project) => <ProjectTile key={project.title} project={project} />)}
                </div>
            </div>
        </section>
    );
}
