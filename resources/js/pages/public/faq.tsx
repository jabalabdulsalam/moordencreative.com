import { usePage } from '@inertiajs/react';
import { Clock, Mail, MessageCircle } from 'lucide-react';
import FaqList from '@/components/public/faq-list';
import PageMeta from '@/components/public/page-meta';
import Section from '@/components/public/section';
import { whatsappUrl } from '@/lib/whatsapp';
import type { FaqData, PageMetaData } from '@/types/public';

export default function Faq({
    meta,
    faqs,
}: {
    meta: PageMetaData;
    faqs: FaqData[];
}) {
    const { contact } = usePage().props;

    return (
        <>
            <PageMeta meta={meta} />
            <Section
                heading="h1"
                label="Bantuan"
                highlight="sering ditanyakan"
                title="Pertanyaan yang sering ditanyakan"
                intro="Belum menemukan jawabannya? Tanyakan langsung, kami balas lewat WhatsApp."
            >
                <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
                    {faqs.length > 0 ? (
                        <FaqList faqs={faqs} />
                    ) : (
                        <p className="rounded-2xl border bg-surface p-6">
                            Daftar pertanyaan sedang disiapkan.
                        </p>
                    )}
                    <aside className="flex h-fit flex-col gap-4 rounded-2xl border bg-surface p-6">
                        <h2 className="text-lead">Kontak</h2>
                        {contact.whatsapp && (
                            <a
                                href={whatsappUrl(
                                    contact.whatsapp,
                                    'Halo Moorden Creative, saya ingin bertanya.',
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 font-semibold text-foreground underline-offset-4 hover:underline"
                            >
                                <MessageCircle
                                    className="size-[18px] text-muted-foreground"
                                    aria-hidden
                                />
                                WhatsApp +{contact.whatsapp}
                            </a>
                        )}
                        {contact.email && (
                            <a
                                href={`mailto:${contact.email}`}
                                className="flex items-center gap-3 font-semibold text-foreground underline-offset-4 hover:underline"
                            >
                                <Mail
                                    className="size-[18px] text-muted-foreground"
                                    aria-hidden
                                />
                                {contact.email}
                            </a>
                        )}
                        {contact.hours && (
                            <p className="flex items-center gap-3">
                                <Clock
                                    className="size-[18px] text-muted-foreground"
                                    aria-hidden
                                />
                                {contact.hours}
                            </p>
                        )}
                    </aside>
                </div>
            </Section>
        </>
    );
}
