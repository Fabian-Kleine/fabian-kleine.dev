"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { isExternalUrl, useExternalMedia } from "@/lib/consent";

interface ImageVideoProps {
    title: string;
    img: string;
    video?: string;
    className?: string;
}

/** project preview: autoplaying muted loop, or the still image without consent for external hosts */
export default function ImageVideo({ title, img, video, className }: ImageVideoProps) {
    const [isVideoError, setIsVideoError] = useState(false);
    const externalMedia = useExternalMedia();
    const showVideo = video && !isVideoError && (externalMedia || !isExternalUrl(video));
    const classes = cn("block aspect-video w-full object-cover object-center", className);

    return showVideo ? (
        <video
            className={classes}
            src={video}
            autoPlay
            loop
            muted
            playsInline
            poster={img}
            aria-label={title}
            onError={() => setIsVideoError(true)}
        />
    ) : (
        <img src={img} alt={title} loading="lazy" className={classes} />
    );
}
