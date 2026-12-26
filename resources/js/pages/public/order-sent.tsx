import { usePage } from '@inertiajs/react';
import { CircleCheck } from 'lucide-react';
import PageMeta from '@/components/public/page-meta';
import { Button } from '@/components/ui/button';
import { whatsappUrl } from '@/lib/whatsapp';
import type { PageMetaData } from '@/types/public';

export default function OrderSent({
    meta,
    number,
}: {
    meta: PageMetaData;
    number: string;
}) {
    const { contact } = usePage().props;

    return (
        <>
            <PageMeta meta={meta} />
            <div className="mx-auto flex max-w-xl flex-col items-start gap-5 px-4 py-16 md:py-24">
                <CircleCheck
                    className="size-10 text-jade"
                    strokeWidth={1.5}
                    aria-hidden
                />
                <h1>Pesanan terkirim</h1>
                <p className="text-lead">Terima kasih. Nomor pesanan Anda:</p>
                <p className="rounded-lg border bg-surface px-5 py-3 font-mono text-title text-foreground tabular-nums">
                    {number}
                </p>
                <p>
                    Simpan nomor ini. Kami akan menghubungi Anda lewat WhatsApp
                    untuk membahas detail dan harga. Ingin lebih cepat? Kirim
                    pesan duluan.
                </p>
                {contact.whatsapp && (
                    <Button asChild size="lg">
                        <a
                            href={whatsappUrl(
                                contact.whatsapp,
                                `Halo Moorden Creative, saya baru mengirim pesanan nomor ${number}.`,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Lanjut ke WhatsApp
                        </a>
                    </Button>
                )}
            </div>
        </>
    );
}
