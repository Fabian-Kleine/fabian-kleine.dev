import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { checkRateLimit } from "@vercel/firewall";
import { headers } from "next/headers";

const rateLimitId = "contact-form";
const localWindowMs = 10 * 60 * 1000;
const localRequestLimit = 5;
let localWindow = 0;
let localRequests = 0;

/** Local production servers have a single process. Vercel uses shared firewall counters. */
export async function isContactRateLimited(email: string): Promise<boolean> {
    const secret = process.env.CONTACT_RATE_LIMIT_SECRET;
    if (process.env.VERCEL !== "1" && !secret) {
        const now = Date.now();
        if (now >= localWindow) {
            localWindow = now + localWindowMs;
            localRequests = 0;
        }
        return ++localRequests > localRequestLimit;
    }

    const requestHeaders = await headers();
    const ip = requestHeaders.get("x-forwarded-for")?.trim();
    const host = process.env.VERCEL_URL;

    if (!secret || !host || !ip || !isIP(ip)) {
        throw new Error("Contact rate limit configuration or client IP is missing");
    }

    // Keep recipient addresses out of the firewall's rate limit keys.
    const recipient = createHmac("sha256", secret).update(email.trim().toLowerCase()).digest("hex");
    const firewallHeaders = new Headers({ host, "x-forwarded-for": ip, "x-real-ip": ip });
    const options = { headers: firewallHeaders, timeout: 3000 };

    // Separate buckets prevent both repeated submissions from one IP and flooding one inbox from many IPs.
    const source = await checkRateLimit(rateLimitId, { ...options, rateLimitKey: `ip:${ip}` });
    if (source.error === "not-found") throw new Error("Contact firewall rule is missing");
    if (source.rateLimited) return true;

    const destination = await checkRateLimit(rateLimitId, { ...options, rateLimitKey: `recipient:${recipient}` });
    if (destination.error === "not-found") throw new Error("Contact firewall rule is missing");
    return destination.rateLimited;
}
