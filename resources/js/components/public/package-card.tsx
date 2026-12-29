import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatRupiah, packageSubscription } from '@/lib/format';
import { cn } from '@/lib/utils';
import { whatsappUrl } from '@/lib/whatsapp';
import order from '@/routes/order';
import type { PackageData } from '@/types/public';

/**
 * Kartu harga lima baris (header, harga, isi, detail, tombol). Induknya harus grid; kartu memakai
 * subgrid sehingga tiap baris sejajar dengan kartu di sebelahnya walau isinya berbeda panjang.
 */
export default function PackageCard({ pkg }: { pkg: PackageData }) {
    const { contact } = usePage().props;
    const consultation = pkg.price === null;
    const featured = pkg.is_popular;
    const subscription = packageSubscription(pkg);
    const details = [
        pkg.duration && { label: 'Lama pengerjaan', value: pkg.duration },
        pkg.revisions !== null && {
            label: 'Revisi',
            value: `${pkg.revisions} kali`,
        },
        pkg.change_fee !== null && {
            label: 'Perubahan isi',
            value: formatRupiah(pkg.change_fee),
        },
    ].filter((row) => !!row);

    return (
        <article
            id={pkg.slug}
            className={cn(
                'row-span-5 grid scroll-mt-28 grid-rows-subgrid overflow-hidden rounded-2xl border bg-card pb-7 transition-colors duration-200 hover:border-primary',
                featured && 'border-deep shadow-brand',
            )}
        >
            <header
                className={cn(
                    'flex flex-col gap-2 px-7 pt-7',
                    featured && 'bg-deep pb-6',
                )}
            >
                {featured && (
                    <span className="w-fit rounded-full bg-highlight px-3 py-1 text-xs font-bold text-deep">
                        Rekomendasi
                    </span>
                )}
                <h3 className={cn(featured && 'text-white')}>{pkg.name}</h3>
                {pkg.tagline && (
                    <p
                        className={cn(
                            'text-sm leading-relaxed',
                            featured
                                ? 'text-white/75'
                                : 'text-muted-foreground',
                        )}
                    >
                        {pkg.tagline}
                    </p>
                )}
            </header>

            <div className="flex flex-col gap-1 px-7">
                {subscription ? (
                    <>
                        <p className="text-xs font-semibold tracking-[0.08em] text-subtle uppercase">
                            {pkg.is_starting_price
                                ? 'Tahun pertama, mulai dari'
                                : 'Tahun pertama'}
                        </p>
                        <p className="font-heading text-title leading-tight font-bold text-foreground tabular-nums">
                            {formatRupiah(pkg.price ?? 0)}
                        </p>
                        <p className="text-sm font-semibold text-foreground tabular-nums">
                            Pembuatan {formatRupiah(subscription.setup)} +
                            langganan setahun{' '}
                            {formatRupiah(subscription.yearly)}
                        </p>
                        <p className="text-sm text-muted-foreground tabular-nums">
                            Tahun berikutnya {formatRupiah(subscription.yearly)}{' '}
                            per tahun, sekitar{' '}
                            {formatRupiah(subscription.monthly)} per bulan.
                        </p>
                    </>
                ) : (
                    <>
                        <p className="text-xs font-semibold tracking-[0.08em] text-subtle uppercase">
                            {consultation
                                ? 'Harga'
                                : pkg.is_starting_price
                                  ? 'Mulai dari'
                                  : 'Biaya pembuatan'}
                        </p>
                        <p className="font-heading text-title leading-tight font-bold text-foreground tabular-nums">
                            {consultation
                                ? 'Konsultasi'
                                : formatRupiah(pkg.price ?? 0)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {consultation
                                ? 'Disesuaikan dengan kebutuhan sistem Anda'
                                : 'Perpanjangan dibahas saat pemesanan'}
                        </p>
                    </>
                )}
            </div>

            <div className="flex flex-col gap-3 border-t px-7 pt-6">
                <p className="text-xs font-semibold tracking-[0.08em] text-subtle uppercase">
                    Yang Anda dapat
                </p>
                <ul className="flex flex-col gap-2.5">
                    {pkg.features.map((feature) => (
                        <li
                            key={feature}
                            className="flex gap-2.5 text-foreground"
                        >
                            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                                <Check
                                    className="size-3.5"
                                    strokeWidth={2.5}
                                    aria-hidden
                                />
                            </span>
                            {feature}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="px-7">
                {details.length > 0 && (
                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl bg-surface p-4 text-sm">
                        {details.map((row) => (
                            <div key={row.label} className="contents">
                                <dt className="text-muted-foreground">
                                    {row.label}
                                </dt>
                                <dd className="text-right font-semibold text-foreground tabular-nums">
                                    {row.value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                )}
            </div>

            <div className="self-end px-7">
                {consultation && contact.whatsapp ? (
                    <Button
                        asChild
                        size="lg"
                        variant={featured ? 'default' : 'outline'}
                        className="h-12 w-full font-semibold"
                    >
                        <a
                            href={whatsappUrl(
                                contact.whatsapp,
                                `Halo Moorden Creative, saya ingin konsultasi ${pkg.name.toLowerCase()}.`,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <MessageCircle /> Konsultasi via WhatsApp
                        </a>
                    </Button>
                ) : (
                    <Button
                        asChild
                        size="lg"
                        variant={featured ? 'default' : 'outline'}
                        className="h-12 w-full font-semibold"
                    >
                        <Link
                            href={order.create({ query: { paket: pkg.slug } })}
                        >
                            {consultation
                                ? 'Ceritakan kebutuhan Anda'
                                : `Pilih ${pkg.name}`}{' '}
                            <ArrowRight />
                        </Link>
                    </Button>
                )}
            </div>
        </article>
    );
}
