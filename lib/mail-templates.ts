import type { Locale } from "next-intl";
import type { getTranslations } from "next-intl/server";
import { mailLogo } from "@/lib/mail-logo";

export interface MailI18n {
    locale: Locale;
    t: Awaited<ReturnType<typeof getTranslations<"Mail">>>;
}

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

// Mail clients support neither CSS variables nor web fonts, so the tokens from app/globals.css are repeated here
// and the site fonts fall back to installed ones.
const font = {
    sans: "Barlow, 'Segoe UI', Helvetica, Arial, sans-serif",
    heading: "'Saira Extra Condensed', 'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', Arial, sans-serif",
    mono: "'Share Tech Mono', ui-monospace, Menlo, Consolas, 'Courier New', monospace",
};

const color = {
    background: "#03070e",
    card: "#0a1627",
    text: "#d7e6f7",
    heading: "#ffffff",
    muted: "#6c86a8",
    primary: "#3a9bff",
    border: "#183150",
};

const label = `font-family: ${font.mono}; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase;`;

/** top left and bottom right corner brackets of the site's cards */
const bracket = (side: "top" | "bottom") => {
    const [vertical, align] = side === "top" ? ["top", "left"] : ["bottom", "right"];
    return `<tr>
                            <td align="${align}" style="font-size: 0; line-height: 0;">
                                <div style="display: inline-block; width: 14px; height: 14px; border-${vertical}: 2px solid ${color.primary}; border-${align}: 2px solid ${color.primary};">&nbsp;</div>
                            </td>
                        </tr>`;
};

const site = "https://fabian-kleine.dev";

const signatureLink = (href: string, label: string) =>
    `<a href="${href}" style="color: ${color.primary}; text-decoration: none; white-space: nowrap;">${label}</a>`;

const signature = ({ t }: MailI18n) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin: 32px 0 0;">
                                    <tr>
                                        <td valign="top" style="padding: 0 16px 0 0;"><img src="cid:${mailLogo.cid}" width="64" height="82" alt="FK" style="display: block; border: 0;"></td>
                                        <td valign="top">
                                            <p style="margin: 0; color: ${color.heading}; font-family: ${font.heading}; font-size: 26px; font-weight: 800; line-height: 1.1; letter-spacing: 0.04em; text-transform: uppercase;">Fabian Kleine</p>
                                            <p style="margin: 0; padding: 4px 0 10px; color: ${color.muted}; ${label}">${escapeHtml(t("role"))}</p>
                                            <p style="margin: 0; padding: 10px 0 0; border-top: 1px solid ${color.border}; color: ${color.border}; font-family: ${font.mono}; font-size: 13px; line-height: 1.8;">${signatureLink(site, "fabian-kleine.dev")} &nbsp;//&nbsp; ${signatureLink("https://github.com/Fabian-Kleine", "github.com/Fabian-Kleine")}</p>
                                        </td>
                                    </tr>
                                </table>`;

const legalLinks = ({ t }: MailI18n) =>
    (["imprint", "privacy-policy", "cookie-policy"] as const)
        .map((page) => `<a href="${site}/legal/${page}" style="color: ${color.text}; text-decoration: underline; white-space: nowrap;">${escapeHtml(t(`legal.${page}`))}</a>`)
        .join(" &nbsp;//&nbsp; ");

const layout = (i18n: MailI18n, title: string, eyebrow: string, heading: string, body: string) => {
    const { locale, t } = i18n;

    return `<!DOCTYPE html>
<html lang="${locale}">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="dark">
    <meta name="supported-color-schemes" content="dark">
    <title>${title}</title>
    <style>
        @media (max-width: 480px) {
            .pad { padding: 12px 20px !important; }
            .heading { font-size: 34px !important; }
        }
    </style>
</head>

<body style="margin: 0; padding: 0; background-color: ${color.background};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${color.background}" style="background-color: ${color.background}; font-family: ${font.sans};">
        <tr>
            <td align="center" style="padding: 32px 12px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px;">
                    <tr>
                        <td style="padding: 0 0 12px; color: ${color.heading}; ${label}">Fabian Kleine <span style="color: ${color.muted};">// KLEINE-OS</span></td>
                    </tr>
                </table>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${color.card}" style="max-width: 600px; background-color: ${color.card}; border: 1px solid ${color.border};">
                        ${bracket("top")}
                        <tr>
                            <td class="pad" style="padding: 18px 36px;">
                                <p style="margin: 0 0 10px; color: ${color.primary}; ${label}">${eyebrow}</p>
                                <h1 class="heading" style="margin: 0 0 16px; color: ${color.heading}; font-family: ${font.heading}; font-size: 44px; font-weight: 800; line-height: 0.95; letter-spacing: 0.02em; text-transform: uppercase; word-break: break-word;">${heading}</h1>
                                <div style="height: 6px; margin: 0 0 24px; border-bottom: 1px solid ${color.border};">
                                    <div style="float: right; width: 60px; height: 6px; background-image: repeating-linear-gradient(-45deg, ${color.primary} 0 3px, transparent 3px 7px);"></div>
                                </div>
${body}
                                ${signature(i18n)}
                            </td>
                        </tr>
                        ${bracket("bottom")}
                </table>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px;">
                    <tr>
                        <td style="padding: 16px 0 0; color: ${color.muted}; font-family: ${font.mono}; font-size: 11px; line-height: 1.8; letter-spacing: 0.14em; text-transform: uppercase;">
                            <p style="margin: 0 0 8px;">${legalLinks(i18n)}</p>
                            ${escapeHtml(t("automated"))}
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>

</html>`;
};

const paragraph = (content: string) =>
    `<p style="margin: 0 0 16px; color: ${color.text}; font-size: 16px; line-height: 1.6; word-break: break-word;">${content}</p>`;

const detail = (name: string, value: string) => `<tr>
                                        <td valign="top" style="padding: 10px 16px 10px 0; border-top: 1px solid ${color.border}; color: ${color.muted}; white-space: nowrap; ${label}">${name}</td>
                                        <td width="100%" style="padding: 10px 0; border-top: 1px solid ${color.border}; color: ${color.text}; font-size: 14px; word-break: break-word;">${value}</td>
                                    </tr>`;

export interface ContactMailData {
    name: string;
    email: string;
    subject: string;
    message: string;
}

/** Notification sent to me with the contents of the contact form. */
export function contactToTemplate(data: ContactMailData, i18n: MailI18n) {
    const { t } = i18n;
    const name = escapeHtml(data.name);
    const email = escapeHtml(data.email);
    const subject = escapeHtml(data.subject);
    const message = escapeHtml(data.message).replace(/\r?\n/g, "<br>");

    return layout(
        i18n,
        escapeHtml(t("notification.title", { name: data.name })),
        escapeHtml(t("notification.eyebrow")),
        escapeHtml(t("notification.heading", { name: data.name })),
        `                                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 28px;">
                                    <tr>
                                        <td bgcolor="${color.background}" style="padding: 18px 20px 2px; background-color: ${color.background}; border-left: 2px solid ${color.primary};">${paragraph(message)}</td>
                                    </tr>
                                </table>

                                <h2 style="margin: 0 0 8px; color: ${color.primary}; font-weight: 400; ${label}">${escapeHtml(t("notification.details"))}</h2>
                                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 28px;">
                                    ${detail(escapeHtml(t("notification.name")), name)}
                                    ${detail(escapeHtml(t("notification.email")), `<a href="mailto:${email}" style="color: ${color.primary}; text-decoration: none;">${email}</a>`)}
                                    ${detail(escapeHtml(t("notification.subjectLabel")), subject)}
                                </table>

                                <a href="mailto:${email}" style="display: inline-block; padding: 12px 28px; background-color: ${color.primary}; color: ${color.background}; font-family: ${font.heading}; font-size: 18px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; text-decoration: none;">${escapeHtml(t("notification.reply"))}</a>`
    );
}

/** Confirmation sent back to the person who filled in the contact form. */
export function contactFromTemplate(data: Pick<ContactMailData, "name">, i18n: MailI18n) {
    const { t } = i18n;
    const body = escapeHtml(t("confirmation.body"));

    return layout(
        i18n,
        body,
        escapeHtml(t("confirmation.eyebrow")),
        escapeHtml(t("confirmation.greeting", { name: data.name })),
        `                                ${paragraph(body)}
                                ${paragraph(escapeHtml(t("confirmation.regards")))}`
    );
}
