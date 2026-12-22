import Link from "next/link";
import { getTranslations } from "next-intl/server";
import ContactDialog from "@/components/contact-dialog";
import { ConsentSettingsButton } from "@/components/consent-banner";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Separator } from "@/components/ui/separator";
import { GITHUB_URL, NAV_ITEMS } from "@/lib/nav";

/** Apple style fine print footer */
export default async function Footer() {
    const t = await getTranslations("Footer");
    const tn = await getTranslations("Nav");
    const tl = await getTranslations("Legal");
    const link = "hover:text-foreground hover:underline";

    const columns = [
        {
            title: t("explore"),
            links: NAV_ITEMS.map((item) => <Link key={item.href} href={item.href} className={link}>{tn(item.key)}</Link>),
        },
        {
            title: t("connect"),
            links: [
                <ContactDialog key="contact"><button type="button" className={link}>{t("contact")}</button></ContactDialog>,
                <a key="github" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={link}>GitHub</a>,
            ],
        },
        {
            title: t("legal"),
            links: [
                <Link key="imprint" href="/legal/imprint" className={link}>{tl("imprint")}</Link>,
                <Link key="privacy" href="/legal/privacy-policy" className={link}>{tl("privacyPolicy")}</Link>,
                <Link key="cookies" href="/legal/cookie-policy" className={link}>{tl("cookiePolicy")}</Link>,
                <Link key="sources" href="/legal/sources" className={link}>{tl("sources")}</Link>,
                <ConsentSettingsButton key="consent" className="text-left" />,
            ],
        },
    ];

    return (
        <footer className="bg-surface text-xs leading-[1.33] text-muted-foreground">
            <div className="mx-auto max-w-[1024px] px-5 pt-5 pb-8 sm:px-6">
                <p className="pb-4">
                    {t.rich("contactLine", {
                        contact: (chunks) => (
                            <ContactDialog><button type="button" className="text-link hover:underline">{chunks}</button></ContactDialog>
                        ),
                        github: (chunks) => <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">{chunks}</a>,
                    })}
                </p>
                <Separator />
                <nav aria-label={t("label")} className="grid gap-6 py-6 sm:grid-cols-3">
                    {columns.map((column) => (
                        <div key={column.title} className="flex flex-col gap-2">
                            <h3 className="font-semibold text-foreground/90">{column.title}</h3>
                            <ul className="flex flex-col gap-2">
                                {column.links.map((item) => <li key={item.key}>{item}</li>)}
                            </ul>
                        </div>
                    ))}
                </nav>
                <Separator />
                <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p>{t("copyright", { year: new Date().getFullYear() })}</p>
                    <LocaleSwitcher />
                </div>
            </div>
        </footer>
    );
}
