import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// the share image of every page that has no screenshot of its own (link previews, social cards)
export const alt = "Fabian Kleine, Web Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse renders outside the page, so the theme tokens from globals.css don't reach it: these mirror them
const background = "#03070e";
const heading = "#ffffff";
const primary = "#3a9bff";
const highlight = "#a9dcff";
const glow = "#1747a6";
const border = "#2b5486";
const muted = "#6c86a8";

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

export default async function OpengraphImage() {
    const [saira, mono] = await Promise.all([font("SairaExtraCondensed-ExtraBold.ttf"), font("ShareTechMono-Regular.ttf")]);
    const label = { display: "flex", fontFamily: "Share Tech Mono", fontSize: 26, letterSpacing: "0.16em" } as const;
    const name = { display: "flex", fontSize: 205, lineHeight: 0.88 } as const;
    const corner = { position: "absolute", width: 44, height: 44, borderColor: primary, borderStyle: "solid" } as const;

    return new ImageResponse(
        (
            <div style={{ width: "100%", height: "100%", display: "flex", padding: 40, background, backgroundImage: `radial-gradient(circle at 85% 15%, ${glow}99, ${background}00 60%)`, fontFamily: "Saira Extra Condensed" }}>
                <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "44px 56px", border: `1px solid ${border}` }}>
                    <div style={{ ...corner, top: -1, left: -1, borderWidth: "5px 0 0 5px" }} />
                    <div style={{ ...corner, right: -1, bottom: -1, borderWidth: "0 5px 5px 0" }} />
                    <div style={{ ...label, justifyContent: "space-between", color: primary }}>
                        <span>KLEINE-OS // OPERATOR DOSSIER</span>
                        <span style={{ color: muted }}>ID FK-0800</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                        <div style={{ ...name, color: heading }}>FABIAN</div>
                        <div style={{ ...name, color: primary }}>KLEINE</div>
                    </div>
                    <div style={{ ...label, alignItems: "center", gap: 18, color: highlight }}>
                        <div style={{ width: 14, height: 14, background: primary }} />
                        WEB DEVELOPER
                    </div>
                </div>
            </div>
        ),
        { ...size, fonts: [{ name: "Saira Extra Condensed", data: saira, weight: 800 }, { name: "Share Tech Mono", data: mono, weight: 400 }] },
    );
}
