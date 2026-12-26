import PackageCard from '@/components/public/package-card';
import PageMeta from '@/components/public/page-meta';
import Section from '@/components/public/section';
import type { PackageData, PageMetaData } from '@/types/public';

export default function Packages({
    meta,
    packages,
}: {
    meta: PageMetaData;
    packages: PackageData[];
}) {
    return (
        <>
            <PageMeta meta={meta} />
            <Section
                heading="h1"
                label="Paket harga"
                highlight="sesuai kebutuhan"
                title="Pilih paket yang sesuai kebutuhan Anda"
                intro="Semua biaya tertulis di sini. Harga akhir, domain, dan detail lain kami pastikan lagi saat membahas pesanan Anda di WhatsApp, sebelum Anda membayar."
            >
                {packages.length === 0 ? (
                    <p className="rounded-2xl border bg-surface p-6">
                        Daftar paket sedang diperbarui. Hubungi kami lewat
                        WhatsApp untuk informasi harga.
                    </p>
                ) : (
                    <div
                        data-reveal-stagger
                        className="grid gap-6 pt-3 md:grid-cols-2 lg:grid-cols-3"
                    >
                        {packages.map((pkg) => (
                            <PackageCard key={pkg.id} pkg={pkg} />
                        ))}
                    </div>
                )}
            </Section>
        </>
    );
}
