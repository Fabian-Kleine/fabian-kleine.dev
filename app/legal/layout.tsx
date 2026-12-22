export default function LegalLayout({ children }: { children: React.ReactNode }) {
    return (
        <section className="mx-auto max-w-[44rem] px-5 pt-[clamp(3rem,8vw,5rem)] pb-[clamp(4.5rem,11vw,8rem)] sm:px-6">
            {children}
        </section>
    );
}
