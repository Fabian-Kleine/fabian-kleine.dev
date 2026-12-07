"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { create } from "zustand";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon, Loading03Icon, Mail01Icon, Message01Icon, SentIcon, TextIcon, UserIcon } from "@hugeicons/core-free-icons";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupTextarea } from "@/components/ui/input-group";
import { sendContactMessage } from "@/app/actions/contact";

interface ContactDialogStore {
    name: string;
    setName: (name: string) => void;
    email: string;
    setEmail: (email: string) => void;
    subject: string;
    setSubject: (subject: string) => void;
    message: string;
    setMessage: (message: string) => void;
    privacyPolicy: boolean;
    setPrivacyPolicy: (privacyPolicy: boolean) => void;
    /** the field's message, empty when valid */
    nameError: string;
    setNameError: (error: string) => void;
    /** the field's message, empty when valid */
    emailError: string;
    setEmailError: (error: string) => void;
    /** the field's message, empty when valid */
    subjectError: string;
    setSubjectError: (error: string) => void;
    /** the field's message, empty when valid */
    messageError: string;
    setMessageError: (error: string) => void;
    /** the field's message, empty when valid */
    privacyError: string;
    setPrivacyError: (error: string) => void;
    formError: string;
    setFormError: (error: string) => void;
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
    completed: boolean;
    setCompleted: (completed: boolean) => void;
}

export const useContactDialogStore = create<ContactDialogStore>((set) => ({
    name: "",
    setName: (name) => set({ name }),
    email: "",
    setEmail: (email) => set({ email }),
    subject: "",
    setSubject: (subject) => set({ subject }),
    message: "",
    setMessage: (message) => set({ message }),
    privacyPolicy: false,
    setPrivacyPolicy: (privacyPolicy) => set({ privacyPolicy }),
    nameError: "",
    setNameError: (error) => set({ nameError: error }),
    emailError: "",
    setEmailError: (error) => set({ emailError: error }),
    subjectError: "",
    setSubjectError: (error) => set({ subjectError: error }),
    messageError: "",
    setMessageError: (error) => set({ messageError: error }),
    privacyError: "",
    setPrivacyError: (error) => set({ privacyError: error }),
    formError: "",
    setFormError: (error) => set({ formError: error }),
    isLoading: false,
    setIsLoading: (loading) => set({ isLoading: loading }),
    completed: false,
    setCompleted: (completed) => set({ completed }),
}));

interface ContactDialogProps {
    children?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** without a trigger there is nothing to return focus to, so the caller picks the target */
    onCloseAutoFocus?: (event: Event) => void;
}

/** opened by its `children` as trigger, or controlled through `open` when there is none (the command menu) */
export default function ContactDialog({ children, open, onOpenChange, onCloseAutoFocus }: ContactDialogProps) {
    const t = useTranslations("Contact");
    const store = useContactDialogStore();
    const { name, email, subject, message, privacyPolicy, isLoading, completed } = store;

    const contactSchema = z.object({
        name: z.string().min(1, t("errors.nameRequired")),
        email: z.string().email(t("errors.invalidEmail")),
        subject: z.string().min(1, t("errors.subjectRequired")),
        message: z.string().min(1, t("errors.messageRequired")),
        privacyPolicy: z.boolean().refine((val) => val, { message: t("errors.privacyRequired") }),
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isLoading) return;

        const parsed = contactSchema.safeParse({ name, email, subject, message, privacyPolicy });
        // each field shows its own message under it (Apple style red hairline plus caption)
        const failed = (field: string) => (!parsed.success && parsed.error.errors.find((err) => err.path[0] === field)?.message) || "";
        store.setNameError(failed("name"));
        store.setEmailError(failed("email"));
        store.setSubjectError(failed("subject"));
        store.setMessageError(failed("message"));
        store.setPrivacyError(failed("privacyPolicy"));
        if (!parsed.success) {
            store.setFormError("");
            return;
        }

        store.setFormError("");
        store.setIsLoading(true);
        try {
            const result = await sendContactMessage({ name, email, subject, message });
            if (!result.success) throw new Error(t("errors.sendFailed"));
            store.setName("");
            store.setEmail("");
            store.setSubject("");
            store.setMessage("");
            store.setPrivacyPolicy(false);
            store.setCompleted(true);
        } catch (error) {
            store.setFormError(error instanceof Error ? error.message : t("errors.unknown"));
        } finally {
            store.setIsLoading(false);
        }
    };

    const handleOpenChange = (next: boolean) => {
        // a finished message resets to a fresh form the next time the dialog opens
        if (!next && completed) store.setCompleted(false);
        onOpenChange?.(next);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            {children && <DialogTrigger asChild>{children}</DialogTrigger>}
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg" onCloseAutoFocus={onCloseAutoFocus}>
                <DialogHeader>
                    <DialogTitle className="font-heading text-[28px] leading-tight font-semibold">{t("title")}</DialogTitle>
                    {!completed && <DialogDescription className="text-[15px]">{t("description")}</DialogDescription>}
                </DialogHeader>

                {completed ? (
                    <div role="status" className="flex flex-col items-center gap-3 py-6 text-center">
                        <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={1.5} className="size-12 text-success" />
                        <p className="max-w-xs text-[15px]">{t("success")}</p>
                    </div>
                ) : (
                    <form id="contact-form" onSubmit={handleSubmit} noValidate>
                        <FieldGroup>
                            <Field data-invalid={!!store.nameError || undefined}>
                                <FieldLabel htmlFor="contact-name">{t("name")}</FieldLabel>
                                <InputGroup>
                                    <InputGroupInput
                                        id="contact-name"
                                        placeholder={t("namePlaceholder")}
                                        value={name}
                                        onChange={(e) => store.setName(e.target.value)}
                                        disabled={isLoading}
                                        autoComplete="name"
                                        aria-invalid={!!store.nameError}
                                        aria-describedby={store.nameError ? "contact-name-error" : undefined}
                                    />
                                    <InputGroupAddon><HugeiconsIcon icon={UserIcon} strokeWidth={1.75} /></InputGroupAddon>
                                </InputGroup>
                                <FieldError id="contact-name-error">{store.nameError}</FieldError>
                            </Field>
                            <Field data-invalid={!!store.emailError || undefined}>
                                <FieldLabel htmlFor="contact-email">{t("email")}</FieldLabel>
                                <InputGroup>
                                    <InputGroupInput
                                        id="contact-email"
                                        type="email"
                                        placeholder={t("emailPlaceholder")}
                                        value={email}
                                        onChange={(e) => store.setEmail(e.target.value)}
                                        disabled={isLoading}
                                        autoComplete="email"
                                        aria-invalid={!!store.emailError}
                                        aria-describedby={store.emailError ? "contact-email-error" : undefined}
                                    />
                                    <InputGroupAddon><HugeiconsIcon icon={Mail01Icon} strokeWidth={1.75} /></InputGroupAddon>
                                </InputGroup>
                                <FieldError id="contact-email-error">{store.emailError}</FieldError>
                            </Field>
                            <Field data-invalid={!!store.subjectError || undefined}>
                                <FieldLabel htmlFor="contact-subject">{t("subject")}</FieldLabel>
                                <InputGroup>
                                    <InputGroupInput
                                        id="contact-subject"
                                        placeholder={t("subjectPlaceholder")}
                                        value={subject}
                                        onChange={(e) => store.setSubject(e.target.value)}
                                        disabled={isLoading}
                                        aria-invalid={!!store.subjectError}
                                        aria-describedby={store.subjectError ? "contact-subject-error" : undefined}
                                    />
                                    <InputGroupAddon><HugeiconsIcon icon={TextIcon} strokeWidth={1.75} /></InputGroupAddon>
                                </InputGroup>
                                <FieldError id="contact-subject-error">{store.subjectError}</FieldError>
                            </Field>
                            <Field data-invalid={!!store.messageError || undefined}>
                                <FieldLabel htmlFor="contact-message">{t("message")}</FieldLabel>
                                <InputGroup>
                                    <InputGroupTextarea
                                        id="contact-message"
                                        placeholder={t("messagePlaceholder")}
                                        rows={4}
                                        value={message}
                                        onChange={(e) => store.setMessage(e.target.value)}
                                        disabled={isLoading}
                                        aria-invalid={!!store.messageError}
                                        aria-describedby={store.messageError ? "contact-message-error" : undefined}
                                    />
                                    {/* pinned to the first line instead of centered on the textarea */}
                                    <InputGroupAddon className="self-start pt-3">
                                        <HugeiconsIcon icon={Message01Icon} strokeWidth={1.75} />
                                    </InputGroupAddon>
                                </InputGroup>
                                <FieldError id="contact-message-error">{store.messageError}</FieldError>
                            </Field>
                            <Field orientation="horizontal" data-invalid={!!store.privacyError || undefined}>
                                <Checkbox
                                    id="contact-privacy"
                                    checked={privacyPolicy}
                                    onCheckedChange={(checked) => store.setPrivacyPolicy(checked === true)}
                                    disabled={isLoading}
                                    aria-invalid={!!store.privacyError}
                                    aria-describedby={store.privacyError ? "contact-privacy-error" : undefined}
                                />
                                <FieldLabel htmlFor="contact-privacy" className="font-normal">
                                    {/* one text run, the label itself is a flex container */}
                                    <span>
                                        {t.rich("acceptPrivacy", {
                                            link: (chunks) => <Link href="/legal/privacy-policy" target="_blank" className="text-link hover:underline">{chunks}</Link>,
                                        })}
                                    </span>
                                </FieldLabel>
                            </Field>
                            {/* below the checkbox row, which is laid out horizontally */}
                            {store.privacyError && <FieldError id="contact-privacy-error" className="-mt-4">{store.privacyError}</FieldError>}
                            {store.formError && <FieldError>{store.formError}</FieldError>}
                        </FieldGroup>
                    </form>
                )}

                <DialogFooter>
                    {completed ? (
                        <DialogClose asChild>
                            <Button variant="secondary" size="lg">{t("close")}</Button>
                        </DialogClose>
                    ) : (
                        <Button type="submit" form="contact-form" size="lg" disabled={isLoading}>
                            <HugeiconsIcon icon={isLoading ? Loading03Icon : SentIcon} strokeWidth={1.75} data-icon="inline-start" className={isLoading ? "animate-spin" : undefined} />
                            {isLoading ? t("sending") : t("send")}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
