"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { TechIcon } from "@/components/tech-icon";
import type { AwardDetails } from "@/lib/awards";

/** award grid like Apple Fitness: badges on a dark stage, each opening its details */
export function Awards({ awards }: { awards: AwardDetails[] }) {
    return (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {awards.map((award, i) => (
                <li key={award.id} data-reveal data-reveal-delay={i * 80}>
                    <AwardDialog award={award} />
                </li>
            ))}
        </ul>
    );
}

function AwardDialog({ award }: { award: AwardDetails }) {
    const t = useTranslations("Awards");

    return (
        <Dialog>
            <DialogTrigger asChild>
                <button
                    type="button"
                    aria-label={t("open", { name: award.name })}
                    className="group/award flex w-full flex-col items-center gap-4 rounded-3xl p-3 text-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                    <span className="relative flex aspect-square w-full max-w-40 items-center justify-center">
                        <span aria-hidden="true" className="absolute inset-[18%] rounded-full bg-primary/25 opacity-0 blur-2xl transition-opacity duration-500 group-hover/award:opacity-100" />
                        <Image
                            src={award.image}
                            alt={t("alt", { name: award.name })}
                            width={award.width}
                            height={award.height}
                            sizes="160px"
                            className="relative size-full object-contain drop-shadow-[0_14px_18px_rgb(0_0_0/0.45)] transition-transform duration-500 ease-(--ease-apple) group-hover/award:-translate-y-1.5 group-hover/award:scale-105"
                        />
                    </span>
                    <span className="flex flex-col gap-0.5">
                        <span className="text-[17px] font-semibold">{award.name}</span>
                        <span className="text-sm text-muted-foreground">{award.caption}</span>
                    </span>
                </button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader className="items-center pt-4 text-center">
                    <Image
                        src={award.image}
                        alt=""
                        width={award.width}
                        height={award.height}
                        sizes="144px"
                        className="mb-3 h-36 w-auto object-contain drop-shadow-[0_14px_18px_rgb(0_0_0/0.35)] duration-700 animate-in fade-in-0 zoom-in-75"
                    />
                    <p className="text-sm font-semibold text-muted-foreground">{award.unit}</p>
                    <DialogTitle className="font-heading text-[28px] leading-tight font-semibold">{award.name}</DialogTitle>
                    <DialogDescription className="max-w-prose text-[15px] text-pretty">{award.summary}</DialogDescription>
                </DialogHeader>

                <dl className="grid grid-cols-3 gap-2 text-center">
                    {award.stats.map((stat) => (
                        <div key={stat.label} className="rounded-2xl bg-surface px-2 py-4">
                            <dd className="font-heading text-3xl font-semibold tabular-nums">{stat.value}</dd>
                            <dt className="mt-1 text-xs text-muted-foreground">{stat.label}</dt>
                        </div>
                    ))}
                </dl>

                {award.certificates.length > 0 && (
                    <section className="flex flex-col gap-3">
                        <h3 className="text-[17px] font-semibold">{t("certifications")}</h3>
                        <div className="grid gap-3 sm:grid-cols-3">
                            {award.certificates.map((cert) => (
                                <a
                                    key={cert.file}
                                    href={`/certificats/${cert.file}.png`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group/cert flex flex-col overflow-hidden rounded-2xl bg-surface ring-1 ring-foreground/5 transition-shadow hover:ring-foreground/15"
                                >
                                    <span className="relative block aspect-4/3">
                                        <Image
                                            src={`/certificats/${cert.file}.png`}
                                            alt={cert.name}
                                            fill
                                            sizes="(max-width: 640px) 100vw, 200px"
                                            className="object-contain p-3 transition-transform duration-500 group-hover/cert:scale-[1.03]"
                                        />
                                    </span>
                                    <span className="flex flex-1 flex-col gap-1 p-3">
                                        <span className="text-sm leading-snug font-semibold">{cert.name}</span>
                                        {cert.validUntil && <span className="text-xs text-muted-foreground">{t("validUntil", { date: cert.validUntil })}</span>}
                                        <span className="mt-auto flex items-center gap-0.5 pt-1 text-xs text-link">
                                            {cert.issuer}
                                            <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} className="size-3" />
                                        </span>
                                    </span>
                                </a>
                            ))}
                        </div>
                    </section>
                )}

                {(award.projects.length > 0 || award.partners.length > 0) && <Separator />}

                <div className="grid gap-6 sm:grid-cols-2">
                    {award.projects.length > 0 && (
                        <section className="flex flex-col gap-3">
                            <h3 className="text-[17px] font-semibold">{t("usedIn")}</h3>
                            <ul className="flex flex-col gap-2 text-[15px]">
                                {award.projects.map((project) => (
                                    <li key={project.title}>
                                        {project.slug ? (
                                            <Link href={`/projects/${project.slug}`} className="text-link hover:underline">{project.title}</Link>
                                        ) : (
                                            <span className="text-foreground/85">{project.title}</span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {award.partners.length > 0 && (
                        <section className="flex flex-col gap-3">
                            <h3 className="text-[17px] font-semibold">{t("partners")}</h3>
                            <div className="flex flex-wrap gap-1.5">
                                {award.partners.map((partner) => (
                                    <Badge key={partner.icon} variant="secondary" className="h-7 gap-1.5 px-3 text-[13px]">
                                        <TechIcon name="" icon={partner.icon} size={14} />
                                        {partner.name}
                                    </Badge>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
