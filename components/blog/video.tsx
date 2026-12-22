"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowCounterClockwiseIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react/ssr";

import { Button } from "@/components/ui/button";
import { MediaFrame } from "@/components/blog/media-frame";
import { isExternalUrl, setConsent, useExternalMedia } from "@/lib/consent";

interface VideoProps {
    title: string;
    video: string;
    width: number;
    className?: string;
}

export default function Video({ title, video, width, className }: VideoProps) {
    const externalMedia = useExternalMedia();

    // third-party hosted videos only load with consent
    if (!externalMedia && isExternalUrl(video)) {
        return <BlockedVideo title={title} video={video} width={width} className={className} />;
    }

    return <VideoPlayer title={title} video={video} width={width} className={className} />;
}

function BlockedVideo({ title, video, width, className }: VideoProps) {
    const t = useTranslations("Consent");

    return (
        <MediaFrame caption={title} width={width} className={className}>
            <span className="flex aspect-video flex-col items-center justify-center gap-4 p-6 text-center">
                <span className="max-w-sm text-sm text-muted-foreground">{t("videoBlocked", { host: new URL(video).hostname })}</span>
                <Button size="sm" onClick={() => setConsent("granted")}>{t("allow")}</Button>
            </span>
        </MediaFrame>
    );
}

const RING = 2 * Math.PI * 17;

/** apple.com style player: a round play/pause button in the corner with the progress drawn around it */
function VideoPlayer({ title, video, width, className }: VideoProps) {
    const t = useTranslations("Media");
    const videoRef = useRef<HTMLVideoElement>(null);
    const [playing, setPlaying] = useState(false);
    const [ended, setEnded] = useState(false);
    const [error, setError] = useState(false);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (!playing) return;
        let frame = requestAnimationFrame(function tick() {
            const el = videoRef.current;
            if (el?.duration) setProgress(el.currentTime / el.duration);
            frame = requestAnimationFrame(tick);
        });
        return () => cancelAnimationFrame(frame);
    }, [playing]);

    const toggle = () => {
        const el = videoRef.current;
        if (!el) return;
        if (playing) {
            el.pause();
            setPlaying(false);
            return;
        }
        if (ended) el.currentTime = 0;
        el.play().then(() => {
            setPlaying(true);
            setEnded(false);
        }, () => setError(true));
    };

    const label = playing ? t("pause") : ended ? t("replay") : t("play");

    return (
        <MediaFrame caption={title} width={width} className={className}>
            <span className="relative block aspect-video">
                <video
                    ref={videoRef}
                    className="block size-full cursor-pointer object-cover"
                    src={video}
                    playsInline
                    preload="metadata"
                    onClick={toggle}
                    onError={() => setError(true)}
                    onEnded={() => {
                        setPlaying(false);
                        setEnded(true);
                        setProgress(1);
                    }}
                />
                {error ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-surface text-sm text-muted-foreground">{t("unavailable")}</span>
                ) : (
                    <button
                        type="button"
                        onClick={toggle}
                        className="absolute right-3 bottom-3 flex size-11 items-center justify-center rounded-full bg-chip text-foreground backdrop-blur-md transition-[scale,background-color] outline-none hover:bg-chip-hover focus-visible:focus-ring active:scale-95 sm:right-4 sm:bottom-4"
                    >
                        <svg viewBox="0 0 40 40" className="pointer-events-none absolute inset-0 size-full -rotate-90" aria-hidden="true">
                            <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeOpacity={0.15} strokeWidth={2} />
                            <circle
                                cx="20"
                                cy="20"
                                r="17"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeDasharray={RING}
                                strokeDashoffset={RING * (1 - progress)}
                            />
                        </svg>
                        {playing ? <PauseIcon weight="fill" className="size-4" /> : ended ? <ArrowCounterClockwiseIcon weight="bold" className="size-4" /> : <PlayIcon weight="fill" className="size-4" />}
                        <span className="sr-only">{label}</span>
                    </button>
                )}
            </span>
        </MediaFrame>
    );
}
