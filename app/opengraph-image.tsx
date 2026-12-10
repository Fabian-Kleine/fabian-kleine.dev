import { ImageResponse } from "next/og";

// the share image of every page that has no screenshot of its own (link previews, social cards)
export const alt = "Fabian Kleine, Web Developer. Built for the web.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse renders outside the page, so the theme tokens from globals.css don't reach it:
// these mirror --tile, --foreground (dark) and --muted-foreground (dark), plus the hero's chrome lettering
const black = "#000000";
const white = "#f5f5f7";
const muted = "#86868b";
const chrome = "linear-gradient(180deg, #ffffff 0%, #d2d2d7 38%, #6e6e73 52%, #e8e8ed 70%, #a1a1a6 100%)";

export default function OpengraphImage() {
    return new ImageResponse(
        (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 72, padding: "0 96px", background: black }}>
                <div
                    style={{
                        display: "flex",
                        fontSize: 220,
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
                    <div style={{ display: "flex", fontSize: 84, fontWeight: 700, color: white, letterSpacing: "-0.03em", lineHeight: 1.05 }}>Fabian Kleine</div>
                    <div style={{ display: "flex", fontSize: 40, color: muted, letterSpacing: "-0.01em" }}>Built for the web.</div>
                </div>
            </div>
        ),
        size,
    );
}
