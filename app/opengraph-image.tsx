import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// the share image of every page that has no screenshot of its own (link previews, social cards)
export const alt = "Fabian Kleine, Web Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse renders outside the page, so the theme tokens from globals.css don't reach it:
// these mirror --tile, --foreground (dark) and --muted-foreground (dark), plus the hero's chrome lettering
const black = "#000000";
const white = "#f5f5f7";
const muted = "#86868b";
const chrome = "linear-gradient(180deg, #ffffff 0%, #d2d2d7 38%, #6e6e73 52%, #e8e8ed 70%, #a1a1a6 100%)";

export default async function OpengraphImage() {
    // Anybody for the name and the initials, as on the site (--font-name), Inter for the rest
    const [inter, anybody] = await Promise.all(["Inter-Regular", "Anybody-Bold"].map((font) => readFile(join(process.cwd(), `assets/fonts/${font}.ttf`))));
    return new ImageResponse(
        (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 72, padding: "0 96px", background: black }}>
                <div
                    style={{
                        display: "flex",
                        fontFamily: "Anybody",
                        fontSize: 200,
                        paddingRight: 20,
                        fontWeight: 700,
                        letterSpacing: "-0.04em",
                        lineHeight: 1,
                        backgroundImage: chrome,
                        backgroundClip: "text",
                        color: "transparent",
                    }}
                >
                    FK
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ display: "flex", fontSize: 30, color: muted, letterSpacing: "0.01em" }}>Web Developer</div>
                    <div style={{ display: "flex", fontFamily: "Anybody", fontSize: 76, fontWeight: 700, color: white, letterSpacing: "-0.03em", lineHeight: 1.05 }}>Fabian Kleine</div>
                </div>
            </div>
        ),
        { ...size, fonts: [{ name: "Inter", data: inter, weight: 400 }, { name: "Anybody", data: anybody, weight: 700 }] },
    );
}
