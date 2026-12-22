"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import {
    BriefcaseIcon,
    ChartBarIcon,
    CookieIcon,
    CpuIcon,
    CropIcon,
    FingerprintIcon,
    GraduationCapIcon,
    MagnifyingGlassIcon,
    PlusIcon,
    ShieldCheckIcon,
    TargetIcon,
    TreeStructureIcon,
    VideoIcon,
    WrenchIcon,
    XIcon,
} from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { GermanyFlag } from "@/components/flags/countries/de";
import { UnitedKingdomFlag } from "@/components/flags/countries/gb";
import { NetherlandsFlag } from "@/components/flags/countries/nl";
import { NAV_OFFSET, morph, reducedMotion, useDesktop } from "@/components/home/card-morph";
import { cn } from "@/lib/utils";

type NoteId = "agents" | "privacy" | "skills";
type NoteIcon = (props: { className?: string }) => React.ReactNode;

/** the three notes in the order shown; `color` tints the icon and the highlighted words (in dark mode the statement's gradient) */
const NOTES: { id: NoteId; Icon: NoteIcon; color: string }[] = [
    { id: "agents", Icon: ({ className }) => <CpuIcon aria-hidden="true" className={className} />, color: "text-level-4 dark:icon-gradient-statement" },
    { id: "privacy", Icon: ({ className }) => <FingerprintIcon aria-hidden="true" className={className} />, color: "text-level-3 dark:icon-gradient-statement" },
    { id: "skills", Icon: ({ className }) => <GraduationCapIcon aria-hidden="true" className={className} />, color: "text-turquoise dark:icon-gradient-statement" },
];

const flag = "h-6 w-8 rounded-[3px] ring-1 ring-foreground/10";
const icon = "size-7";

/** each note's details as a short list: a mark, a name and one line, the text under `Home.notes.<id>.items.<key>` */
const POINTS: Record<NoteId, { key: string; Mark: (props: { color: string }) => React.ReactNode }[]> = {
    agents: [
        { key: "architecture", Mark: ({ color }) => <TreeStructureIcon aria-hidden="true" className={cn(icon, color)} /> },
        { key: "scoped", Mark: ({ color }) => <TargetIcon aria-hidden="true" className={cn(icon, color)} /> },
        { key: "review", Mark: ({ color }) => <MagnifyingGlassIcon aria-hidden="true" className={cn(icon, color)} /> },
        { key: "internal", Mark: ({ color }) => <WrenchIcon aria-hidden="true" className={cn(icon, color)} /> },
    ],
    privacy: [
        { key: "cookies", Mark: ({ color }) => <CookieIcon aria-hidden="true" className={cn(icon, color)} /> },
        { key: "analytics", Mark: ({ color }) => <ChartBarIcon aria-hidden="true" className={cn(icon, color)} /> },
        { key: "consent", Mark: ({ color }) => <ShieldCheckIcon aria-hidden="true" className={cn(icon, color)} /> },
        { key: "clients", Mark: ({ color }) => <BriefcaseIcon aria-hidden="true" className={cn(icon, color)} /> },
    ],
    skills: [
        { key: "de", Mark: () => <GermanyFlag decorative width={40} className={flag} /> },
        { key: "nl", Mark: () => <NetherlandsFlag decorative width={40} className={flag} /> },
        { key: "en", Mark: () => <UnitedKingdomFlag decorative width={40} className={flag} /> },
        { key: "video", Mark: ({ color }) => <VideoIcon aria-hidden="true" className={cn(icon, color)} /> },
        { key: "photo", Mark: ({ color }) => <CropIcon aria-hidden="true" weight="bold" className={cn(icon, color)} /> },
    ],
};

function PointList({ id, color, className }: { id: NoteId; color: string; className?: string }) {
    const t = useTranslations("Home.notes");
    return (
        // the skills put the three languages in one row and the editing skills under them
        <dl className={cn("grid w-full gap-x-8 gap-y-5", id === "skills" ? "sm:grid-cols-3" : "sm:grid-cols-2", className)}>
            {POINTS[id].map(({ key, Mark }) => (
                <div key={key} className="flex items-center gap-4 text-left">
                    {/* flex-none: a flag's percentage max-width lets it shrink to nothing in a narrow row */}
                    <span className="flex w-8 flex-none justify-center"><Mark color={color} /></span>
                    <div className="flex min-w-0 flex-col">
                        {/* @ts-expect-error the keys differ per note */}
                        <dt className="text-[17px] font-semibold">{t(`${id}.items.${key}.name`)}</dt>
                        {/* @ts-expect-error the keys differ per note */}
                        <dd className="text-[15px] text-muted-foreground text-pretty">{t(`${id}.items.${key}.text`)}</dd>
                    </div>
                </div>
            ))}
        </dl>
    );
}

/**
 * Three cards under the stack that set things straight, like the environment cards on Apple's product pages: an icon,
 * one sentence with its key words in color, and a round plus. Like the specialties, a card grows into a panel over the
 * three on md and up (`card-morph.ts`), and opens a bottom drawer on phones.
 */
export function Notes() {
    const t = useTranslations("Home.notes");
    const isDesktop = useDesktop();
    const [openId, setOpenId] = useState<NoteId | null>(null);
    // the last opened note: the drawer keeps showing it while it slides out, and its card is the one the panel closes onto
    const [lastId, setLastId] = useState<NoteId | null>(null);
    const [closing, setClosing] = useState(false);
    const busy = useRef(false);
    const stageRef = useRef<HTMLDivElement>(null);
    const gridRef = useRef<HTMLUListElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const cardRefs = useRef(new Map<NoteId, HTMLButtonElement>());
    const open = NOTES.find((note) => note.id === openId);
    const inDrawer = NOTES.find((note) => note.id === lastId);
    const panelOpen = !!open && isDesktop;

    function show(id: NoteId) {
        if (busy.current) return;
        if (!isDesktop) {
            setOpenId(id);
            setLastId(id);
            return;
        }
        const stage = stageRef.current;
        const card = cardRefs.current.get(id);
        if (!stage || !card) return;
        const collapsedHeight = stage.offsetHeight;

        flushSync(() => {
            setOpenId(id);
            setLastId(id);
        });
        const panel = panelRef.current;
        if (panel && !reducedMotion()) {
            busy.current = true;
            morph({ stage, panel, card, collapsedHeight, opening: true }).then(() => (busy.current = false));
        }
        titleRef.current?.focus({ preventScroll: true });
        const top = stage.getBoundingClientRect().top;
        if (top < NAV_OFFSET) window.scrollBy({ top: top - NAV_OFFSET, behavior: reducedMotion() ? "instant" : "smooth" });
    }

    function hide() {
        const id = openId;
        if (!id || busy.current) return;
        if (!isDesktop) {
            setOpenId(null);
            return;
        }
        const stage = stageRef.current;
        const panel = panelRef.current;
        const card = cardRefs.current.get(id);

        const done = (animations: Animation[] = []) => {
            flushSync(() => {
                setOpenId(null);
                setClosing(false);
            });
            animations.forEach((animation) => animation.cancel());
            busy.current = false;
            card?.focus({ preventScroll: true });
        };

        if (!stage || !panel || !card || !gridRef.current || reducedMotion()) {
            done();
            return;
        }
        busy.current = true;
        flushSync(() => setClosing(true));
        morph({ stage, panel, card, collapsedHeight: gridRef.current.offsetHeight, opening: false }).then(done);
    }

    const sentence = (id: NoteId, color: string) => t.rich(`${id}.card`, { hl: (chunks) => <span className={cn(color, "dark:text-gradient-statement")}>{chunks}</span> });

    return (
        <>
            {/* the statement's gradient for the icons in dark mode (`icon-gradient-statement`), running corner to corner, defined once for the cards and the drawer */}
            <svg aria-hidden="true" className="absolute size-0 overflow-hidden">
                <defs>
                    <linearGradient id="statement-gradient" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" style={{ stopColor: "var(--statement-from)" }} />
                        <stop offset="0.5" style={{ stopColor: "var(--statement-via)" }} />
                        <stop offset="1" style={{ stopColor: "var(--statement-to)" }} />
                    </linearGradient>
                </defs>
            </svg>
            {/* the panel and the grid share one cell, so the panel covers the grid exactly and the stage grows with whichever is taller */}
            <div ref={stageRef} className="grid text-left">
                {panelOpen && (
                    <div
                        ref={panelRef}
                        role="region"
                        aria-labelledby={`note-${open.id}-title`}
                        onKeyDown={(event) => event.key === "Escape" && hide()}
                        className="relative z-10 flex flex-col items-start rounded-tile bg-surface p-8 [grid-area:1/1] lg:p-12"
                    >
                        <Button data-morph-fade variant="chip" size="icon-xl" onClick={hide} aria-label={t("close")} className="absolute top-5 right-5">
                            <XIcon weight="bold" />
                        </Button>
                        <div data-morph-fade className="flex max-w-2xl flex-col items-start gap-5">
                            <open.Icon className={cn("size-12", open.color)} />
                            <h3 ref={titleRef} id={`note-${open.id}-title`} tabIndex={-1} className="font-heading text-[40px] leading-tight font-semibold outline-none">{t(`${open.id}.title`)}</h3>
                            <p className="text-[21px] leading-snug font-semibold text-balance">{sentence(open.id, open.color)}</p>
                            <PointList id={open.id} color={open.color} className="mt-2" />
                        </div>
                    </div>
                )}
                {/* stays mounted under the panel: the cards keep their reveal state, and the panel closes onto them */}
                <ul ref={gridRef} inert={panelOpen} className="grid gap-3 self-start [grid-area:1/1] md:grid-cols-3 md:gap-5">
                    {NOTES.map(({ id, Icon, color }, i) => {
                        const lifted = panelOpen && id === lastId;
                        return (
                            <li key={id} data-reveal data-reveal-delay={i * 90} className={cn(lifted && "pointer-events-none relative z-20")}>
                                <button
                                    ref={(el) => {
                                        if (el) cardRefs.current.set(id, el);
                                        else cardRefs.current.delete(id);
                                    }}
                                    type="button"
                                    aria-label={t("more", { topic: t(`${id}.title`) })}
                                    onClick={() => show(id)}
                                    className={cn(
                                        "group/note relative flex h-full min-h-56 w-full flex-col items-start gap-6 rounded-tile bg-surface p-8 pb-20 text-left outline-none focus-visible:focus-ring md:min-h-64",
                                        "transition-opacity duration-300 ease-(--ease-apple) motion-reduce:transition-none",
                                        panelOpen && !closing && "opacity-0",
                                        // on the way back the neighbors appear as the panel uncovers them, the opened card as the panel lands on it
                                        closing && (lifted ? "delay-250 duration-250" : "delay-100"),
                                    )}
                                >
                                    <Icon className={cn("size-10", color)} />
                                    <span className="text-[24px] leading-[1.17] font-semibold text-balance">{sentence(id, color)}</span>
                                    <span aria-hidden="true" className="absolute right-5 bottom-5 flex size-9 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-300 ease-(--ease-apple) group-hover/note:scale-110">
                                        <PlusIcon weight="bold" className="size-4.5" />
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <Drawer open={!!open && !isDesktop} onOpenChange={(value) => !value && hide()}>
                <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[90svh]">
                    {inDrawer && (
                        <div className="overflow-y-auto px-2 pb-8">
                            <DrawerHeader className="items-center gap-3 pt-4 text-center">
                                <inDrawer.Icon className={cn("size-12", inDrawer.color)} />
                                <DrawerTitle className="text-[28px] leading-tight font-semibold">{t(`${inDrawer.id}.title`)}</DrawerTitle>
                                <DrawerDescription className="text-[19px] leading-snug font-semibold text-balance text-foreground">{sentence(inDrawer.id, inDrawer.color)}</DrawerDescription>
                                <PointList id={inDrawer.id} color={inDrawer.color} className="mt-3 px-2" />
                            </DrawerHeader>
                        </div>
                    )}
                </DrawerContent>
            </Drawer>
        </>
    );
}
