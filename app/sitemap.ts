import type { MetadataRoute } from "next";
import { config } from "@/config";
import { siteUrl } from "@/lib/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
    const paths = [
        "/",
        "/projects",
        ...config.projects.projectsSlugs.map((slug) => `/projects/${slug}`),
        "/legal",
        "/legal/imprint",
        "/legal/privacy-policy",
        "/legal/cookie-policy",
        "/legal/sources",
    ];

    return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
