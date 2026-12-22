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

// Mail clients support neither CSS variables nor oklch, so the tokens from app/globals.css are repeated here as hex.
const font = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";

const color = {
    surface: "#f5f5f7",
    card: "#ffffff",
    text: "#1d1d1f",
    muted: "#6e6e73",
    border: "#d2d2d7",
    primary: "#0071e3",
    onPrimary: "#ffffff",
};

const site = "https://fabian-kleine.dev";

const signatureLink = (href: string, label: string) =>
    `<a class="link" href="${href}" style="color: ${color.primary}; text-decoration: none; white-space: nowrap;">${label}</a>`;

const signature = ({ t }: MailI18n) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin: 32px 0 0;">
                                <tr>
                                    <td valign="top" style="padding: 0 16px 0 0;"><img src="cid:${mailLogo.cid}" width="64" height="64" alt="FK" style="display: block; border: 0; border-radius: 14px;"></td>
                                    <td valign="top">
                                        <p class="text" style="margin: 0; color: ${color.text}; font-size: 19px; font-weight: 600; line-height: 1.3; letter-spacing: -0.01em;">Fabian Kleine</p>
                                        <p class="muted" style="margin: 0; padding: 0 0 12px; color: ${color.muted}; font-size: 14px; line-height: 1.4;">${escapeHtml(t("role"))}</p>
                                        <p class="row" style="margin: 0; padding: 12px 0 0; border-top: 1px solid ${color.border}; color: ${color.border}; font-size: 14px; line-height: 1.7;">${signatureLink(site, "fabian-kleine.dev")} &nbsp;|&nbsp; ${signatureLink("https://github.com/Fabian-Kleine", "github.com/Fabian-Kleine")}</p>
                                    </td>
                                </tr>
                            </table>`;

const legalLinks = ({ t }: MailI18n) =>
    (["imprint", "privacy-policy", "cookie-policy"] as const)
        .map((page) => `<a class="muted" href="${site}/legal/${page}" style="color: ${color.muted}; text-decoration: underline; white-space: nowrap;">${escapeHtml(t(`legal.${page}`))}</a>`)
        .join(" &nbsp;&middot;&nbsp; ");

const layout = (i18n: MailI18n, title: string, eyebrow: string, heading: string, body: string) => {
    const { locale, t } = i18n;

    return `<!DOCTYPE html>
<html lang="${locale}">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light dark">
    <meta name="supported-color-schemes" content="light dark">
    <title>${title}</title>
    <style>
        @media (prefers-color-scheme: dark) {
            .surface { background-color: #000000 !important; }
            .card { background-color: #1d1d1f !important; }
            .inset { background-color: #2c2c2e !important; }
            .text { color: #f5f5f7 !important; }
            .muted { color: #86868b !important; }
            .row { border-color: #38383a !important; }
            .link { color: #2997ff !important; }
        }

        @media (max-width: 480px) {
            .pad { padding: 32px 24px !important; }
            .heading { font-size: 26px !important; }
        }
    </style>
</head>

<body class="surface" style="margin: 0; padding: 0; background-color: ${color.surface};">
    <table role="presentation" class="surface" width="100%" cellpadding="0" cellspacing="0" style="background-color: ${color.surface}; font-family: ${font};">
        <tr>
            <td align="center" style="padding: 32px 12px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px;">
                    <tr>
                        <td class="text" align="center" style="padding: 0 0 20px; color: ${color.text}; font-size: 17px; font-weight: 600; letter-spacing: -0.02em;">Fabian Kleine</td>
                    </tr>
                    <tr>
                        <td class="card pad" style="padding: 48px 40px; background-color: ${color.card}; border-radius: 18px;">
                            <p class="muted" style="margin: 0 0 8px; color: ${color.muted}; font-size: 14px; font-weight: 600; line-height: 1.3;">${eyebrow}</p>
                            <h1 class="text heading" style="margin: 0 0 24px; color: ${color.text}; font-size: 32px; font-weight: 600; line-height: 1.12; letter-spacing: -0.02em; word-break: break-word;">${heading}</h1>
${body}
                            ${signature(i18n)}
                        </td>
                    </tr>
                    <tr>
                        <td class="muted" align="center" style="padding: 24px 16px 0; color: ${color.muted}; font-size: 12px; line-height: 1.5;">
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
    `<p class="text" style="margin: 0 0 16px; color: ${color.text}; font-size: 17px; line-height: 1.47; letter-spacing: -0.01em; word-break: break-word;">${content}</p>`;

const detail = (label: string, value: string) => `<tr>
                                    <td class="muted row" valign="top" style="padding: 12px 16px 12px 0; border-top: 1px solid ${color.border}; color: ${color.muted}; font-size: 14px; white-space: nowrap;">${label}</td>
                                    <td class="text row" width="100%" style="padding: 12px 0; border-top: 1px solid ${color.border}; color: ${color.text}; font-size: 14px; word-break: break-word;">${value}</td>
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
        `                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 32px;">
                                <tr>
                                    <td class="inset" style="padding: 20px 24px 4px; background-color: ${color.surface}; border-radius: 18px;">${paragraph(message)}</td>
                                </tr>
                            </table>

                            <h2 class="text" style="margin: 0 0 8px; color: ${color.text}; font-size: 17px; font-weight: 600;">${escapeHtml(t("notification.details"))}</h2>
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 32px;">
                                ${detail(escapeHtml(t("notification.name")), name)}
                                ${detail(escapeHtml(t("notification.email")), `<a class="link" href="mailto:${email}" style="color: ${color.primary}; text-decoration: none;">${email}</a>`)}
                                ${detail(escapeHtml(t("notification.subjectLabel")), subject)}
                            </table>

                            <a href="mailto:${email}" style="display: inline-block; padding: 11px 22px; background-color: ${color.primary}; border-radius: 980px; color: ${color.onPrimary}; font-size: 17px; line-height: 1.3; text-decoration: none;">${escapeHtml(t("notification.reply"))}</a>`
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
        `                            ${paragraph(body)}
                            ${paragraph(escapeHtml(t("confirmation.regards")))}`
    );
}
