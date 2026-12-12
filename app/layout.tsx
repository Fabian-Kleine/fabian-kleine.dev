import type { Metadata, Viewport } from "next";
import { Anybody, Inter } from "next/font/google";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import "./globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import AnalyticsWrapper from "@/components/analytics";
import { ConsentBanner } from "@/components/consent-banner";
import { CommandMenu } from "@/components/command-menu";
import { RevealOnView } from "@/components/reveal-on-view";
import { ScrollToTop } from "@/components/scroll-to-top";
import { getApps } from "@/lib/apps";
import { getProjects } from "@/lib/projects";
import { pageMetadata, siteName, siteUrl } from "@/lib/metadata";

// fallback for everything that isn't an Apple device (those get SF Pro through the system font stack)
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
// the lettering of the name and the initials (font-name)
const anybody = Anybody({ subsets: ["latin"], variable: "--font-anybody" });
// the hero name: weight 900 at width 150, as a static cut since canvas (MetallicText) can't set a width everywhere
const anybodyWide = localFont({ src: "../assets/fonts/Anybody-Black-Wide.ttf", weight: "900", variable: "--font-anybody-wide" });

// hides [data-reveal] before first paint so content fades in instead of flashing
const revealScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute('data-reveal','')}catch(e){}`;

// off Apple platforms the system stack falls through to Inter; flags it before first paint for its metric tweaks in globals.css
const fontScript = `try{if(!/Mac|iPhone|iPad|iPod/.test(navigator.userAgent))document.documentElement.setAttribute('data-font','inter')}catch(e){}`;

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Metadata");
    return {
        metadataBase: siteUrl,
        applicationName: siteName,
        authors: [{ name: siteName, url: siteUrl }],
        creator: siteName,
        ...(await pageMetadata({ title: t("title"), description: t("description"), path: "/" })),
    };
}

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#000000" },
    ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const locale = await getLocale();
    const projects = await getProjects();
    const apps = await getApps();

    return (
        // data-scroll-behavior: lets Next switch off the CSS smooth scrolling while it resets the scroll on navigation
        <html lang={locale} suppressHydrationWarning className={`${inter.variable} ${anybody.variable} ${anybodyWide.variable}`} data-scroll-behavior="smooth">
            <head>
                <script dangerouslySetInnerHTML={{ __html: revealScript + fontScript }} />
            </head>
            <body>
                <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
                    <NextIntlClientProvider>
                        <Navbar />
                        <main className="min-h-screen">{children}</main>
                        <Footer />
                        <ScrollToTop />
                        <ConsentBanner />
                        <CommandMenu
                            projects={projects.map(({ title, route, description }) => ({ title, route, description }))}
                            apps={apps.map(({ title, route, description }) => ({ title, route, description }))}
                        />
                        <RevealOnView />
                    </NextIntlClientProvider>
                </ThemeProvider>
                <AnalyticsWrapper />
            </body>
        </html>
    );
}
