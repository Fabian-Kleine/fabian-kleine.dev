"use server";

import nodemailer, { type SendMailOptions } from "nodemailer";
import { z } from "zod";
import { getLocale, getTranslations } from "next-intl/server";
import { contactFromTemplate, contactToTemplate } from "@/lib/mail-templates";
import { mailLogo } from "@/lib/mail-logo";
import { isContactRateLimited } from "@/lib/contact-rate-limit";

const contactSchema = z.object({
    name: z.string().trim().min(1).max(200),
    email: z.string().trim().email().max(320),
    subject: z.string().trim().min(1).max(300),
    message: z.string().trim().min(1).max(10000),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactResult = { success: true } | { success: false; error: string; rateLimited?: true };

const isProduction = process.env.NODE_ENV === "production";

function createTransport() {
    const { MAIL_HOST, MAIL_PORT, MAIL_USER, MAIL_PASS } = process.env;

    if (!MAIL_HOST || !MAIL_PORT || !MAIL_USER || !MAIL_PASS) {
        return null;
    }

    const port = parseInt(MAIL_PORT, 10);
    const secure = port === 465;

    return nodemailer.createTransport({
        host: MAIL_HOST,
        port,
        secure,
        // On STARTTLS ports (e.g. 587) refuse to send if the upgrade fails
        requireTLS: !secure,
        auth: {
            user: MAIL_USER,
            pass: MAIL_PASS,
        },
    });
}

function logMail(mail: SendMailOptions) {
    console.info("[contact] Not in production, email not sent:", {
        from: mail.from,
        to: mail.to,
        replyTo: mail.replyTo,
        subject: mail.subject,
        html: mail.html,
    });
}

export async function sendContactMessage(input: ContactInput): Promise<ContactResult> {
    const parsed = contactSchema.safeParse(input);

    if (!parsed.success) {
        return { success: false, error: "Please fill in all fields correctly." };
    }

    const data = parsed.data;
    const from = process.env.MAIL_USER;
    // Outside production the mails are only logged, so a placeholder inbox is enough there
    const contactInbox = process.env.CONTACT_INBOX || (isProduction ? undefined : "contact@example.com");

    if (!contactInbox) {
        console.error("Contact form: CONTACT_INBOX is not set");
        return { success: false, error: "Server configuration error. Please try again later." };
    }

    // Both mails use the language the visitor sees the site in
    const locale = await getLocale();
    const t = await getTranslations("Mail");

    const notification: SendMailOptions = {
        from,
        to: contactInbox,
        replyTo: data.email,
        subject: t("notification.subject", { name: data.name, subject: data.subject }),
        html: contactToTemplate(data, { locale, t }),
        attachments: [mailLogo],
    };

    const confirmation: SendMailOptions = {
        from,
        to: data.email,
        // The sender address (no-reply) is not monitored, so route replies to the contact inbox
        replyTo: contactInbox,
        subject: t("confirmation.subject"),
        html: contactFromTemplate(data, { locale, t }),
        attachments: [mailLogo],
    };

    if (!isProduction) {
        logMail(notification);
        logMail(confirmation);
        return { success: true };
    }

    const transporter = createTransport();

    if (!transporter) {
        console.error("Contact form: MAIL_HOST, MAIL_PORT, MAIL_USER or MAIL_PASS is not set");
        return { success: false, error: "Server configuration error. Please try again later." };
    }

    try {
        if (await isContactRateLimited(data.email)) {
            return { success: false, error: "Too many contact requests. Please try again later.", rateLimited: true };
        }
    } catch (error) {
        console.error("Contact form: rate limit check failed", error);
        return { success: false, error: "Server configuration error. Please try again later." };
    }

    try {
        await transporter.sendMail(notification);
        await transporter.sendMail(confirmation);

        return { success: true };
    } catch (error) {
        console.error("Error sending contact email:", error);
        return { success: false, error: "Failed to send message. Please try again later." };
    }
}
