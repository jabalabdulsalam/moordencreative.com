import PageMeta from '@/components/public/page-meta';
import Section from '@/components/public/section';
import type { PageMetaData } from '@/types/public';

// shortcut: teks draf, wajib diganti teks final sebelum rilis (TASKS.md langkah 9)
const sections = [
    {
        id: 'syarat',
        title: 'Syarat layanan',
        points: [
            'Pesanan diproses setelah detail dan harga disepakati lewat WhatsApp, lalu uang muka diterima.',
            'Isi website (teks, foto, logo) disediakan oleh klien. Klien menjamin berhak memakai materi tersebut.',
            'Jumlah revisi dan biaya perubahan isi setelah website aktif disepakati saat membahas pesanan, sebelum Anda membayar uang muka.',
            'Domain, hosting, dan SSL aktif selama langganan berjalan. Langganan dibayar per tahun dan perlu diperpanjang sebelum masa berlakunya habis.',
        ],
    },
    {
        id: 'privasi',
        title: 'Kebijakan privasi',
        points: [
            'Data di formulir pesanan dipakai untuk menghubungi Anda dan mengerjakan pesanan.',
            'Data tidak dijual atau dibagikan ke pihak lain, kecuali penyedia domain dan hosting yang diperlukan untuk website Anda.',
            'Kami tidak meminta kata sandi atau data kartu pembayaran lewat formulir.',
            'Anda dapat meminta data Anda dihapus dengan menghubungi kami.',
        ],
    },
    {
        id: 'pengembalian',
        title: 'Kebijakan pengembalian',
        points: [
            'Ketentuan pengembalian uang muka kami sampaikan tertulis lewat WhatsApp dan disepakati bersama sebelum Anda membayar uang muka.',
        ],
    },
];

export default function Legal({ meta }: { meta: PageMetaData }) {
    return (
        <>
            <PageMeta meta={meta} />
            <Section
                heading="h1"
                align="left"
                title="Syarat, privasi, dan pengembalian"
            >
                <p className="rounded-lg border border-highlight bg-light-yellow p-4 text-sm text-foreground">
                    Halaman ini masih draf dan dapat berubah.
                </p>
                <div className="flex max-w-3xl flex-col gap-10">
                    {sections.map((section) => (
                        <section
                            key={section.id}
                            id={section.id}
                            className="scroll-mt-24"
                        >
                            <h2 className="mb-4 text-title">{section.title}</h2>
                            <ul className="flex list-disc flex-col gap-2 pl-5">
                                {section.points.map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            </Section>
        </>
    );
}
