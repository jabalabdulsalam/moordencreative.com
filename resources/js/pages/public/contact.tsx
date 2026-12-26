import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Clock, Mail, MessageCircle } from 'lucide-react';
import PageMeta from '@/components/public/page-meta';
import Section from '@/components/public/section';
import { Button } from '@/components/ui/button';
import { whatsappUrl } from '@/lib/whatsapp';
import { faq } from '@/routes';
import order from '@/routes/order';
import type { PageMetaData } from '@/types/public';

export default function Contact({ meta }: { meta: PageMetaData }) {
    const { contact } = usePage().props;
    const cards = [
        contact.whatsapp && {
            icon: MessageCircle,
            title: 'WhatsApp',
            value: `+${contact.whatsapp}`,
            href: whatsappUrl(
                contact.whatsapp,
                'Halo Moorden Creative, saya ingin bertanya.',
            ),
            action: 'Chat di WhatsApp',
        },
        contact.email && {
            icon: Mail,
            title: 'Email',
            value: contact.email,
            href: `mailto:${contact.email}`,
            action: 'Kirim email',
        },
        contact.hours && {
            icon: Clock,
            title: 'Jam layanan',
            value: contact.hours,
        },
    ].filter((card) => !!card);

    return (
        <>
            <PageMeta meta={meta} />
            <Section
                heading="h1"
                label="Hubungi kami"
                highlight="baru pesan"
                title="Tanya dulu, baru pesan"
                intro="Ceritakan usaha Anda, kami bantu pilihkan desain dan paket yang sesuai."
            >
                <ul data-reveal-stagger className="grid gap-5 md:grid-cols-3">
                    {cards.map(({ icon: Icon, title, value, href, action }) => (
                        <li
                            key={title}
                            className="flex flex-col gap-3 rounded-2xl border bg-card p-6 transition-colors duration-200 hover:border-primary"
                        >
                            <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                                <Icon
                                    className="size-[18px]"
                                    strokeWidth={1.5}
                                    aria-hidden
                                />
                            </span>
                            <h3 className="text-lead">{title}</h3>
                            <p className="font-semibold break-words text-foreground">
                                {value}
                            </p>
                            {href && action && (
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-auto flex items-center gap-1 pt-2 font-semibold text-foreground underline-offset-4 hover:underline"
                                >
                                    {action}{' '}
                                    <ArrowRight
                                        className="size-4"
                                        aria-hidden
                                    />
                                </a>
                            )}
                        </li>
                    ))}
                </ul>
                <div className="flex flex-wrap gap-3">
                    <Button asChild size="lg">
                        <Link href={order.create()}>
                            Pesan Website <ArrowRight />
                        </Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                        <Link href={faq()}>Lihat pertanyaan umum</Link>
                    </Button>
                </div>
            </Section>
        </>
    );
}
