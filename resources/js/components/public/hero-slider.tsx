import { ArrowRight, MessageCircle, Pause, Play, Store } from 'lucide-react';
import { useEffect, useState } from 'react';
import DomainChecker from '@/components/public/domain-checker';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import { whatsappUrl } from '@/lib/whatsapp';
import type { PackageData } from '@/types/public';

type Slide = {
    image: number;
    alt: string;
    before: string;
    highlight: string;
    after: string;
    text: string;
};

function shortRupiah(value: number): string {
    return value >= 1_000_000
        ? `Rp${(value / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} juta`
        : formatRupiah(value);
}

function buildSlides(minPrice: number | null): Slide[] {
    return [
        {
            image: 1,
            // Kartu info sudah tergambar di foto; teksnya diulang di alt untuk pembaca layar.
            alt: 'Pemilik usaha tersenyum sambil memegang laptop. Paket Starter Rp2.500.000 tahun pertama, perpanjangan Rp1,8 juta per tahun, sudah termasuk domain, hosting, dan SSL.',
            ...(minPrice === null
                ? {
                      before: 'Harga website',
                      highlight: 'tertulis jelas',
                      after: 'sebelum Anda bayar',
                  }
                : {
                      before: 'Website usaha mulai',
                      highlight: shortRupiah(minPrice),
                      after: '',
                  }),
            text: 'Paket company profile sudah termasuk domain, hosting, SSL, dan 5 email nama usaha selama berlangganan. Bayar uang muka setelah harga disepakati, pelunasan setelah website jadi.',
        },
        {
            image: 2,
            alt: 'Perempuan berhijab sedang berpikir sambil tersenyum. Contoh hasil pencarian tokoloen.com, fondasi SEO berupa sitemap dan meta tag, HTTPS aktif.',
            before: 'Website yang',
            highlight: 'mudah dibaca Google',
            after: '',
            text: 'Kami siapkan judul, deskripsi, sitemap, HTTPS, dan tampilan ramah ponsel. Peringkat tidak bisa dijamin siapa pun, tapi fondasi SEO-nya rapi sejak awal.',
        },
        {
            image: 3,
            alt: 'Perempuan berhijab tersenyum sambil menunjuk ke samping. Contoh hasil cek domain: tokoloen.com masih tersedia. Bisa cek .com, .id, dan .co.id. Domain juga untuk email info@usahaanda.com.',
            before: 'Amankan',
            highlight: 'nama domain',
            after: 'sebelum dipakai orang lain',
            text: 'Cek ketersediaannya di sini dalam hitungan detik. Kalau masih kosong, langsung pesan website dengan domain itu.',
        },
    ];
}

const INTERVAL = 6000;

export default function HeroSlider({
    whatsapp,
    packages,
}: {
    whatsapp: string | null;
    packages: PackageData[];
}) {
    const [active, setActive] = useState(0);
    const [playing, setPlaying] = useState(true);
    const [hovered, setHovered] = useState(false);
    const prices = packages.flatMap((p) => (p.price === null ? [] : [p.price]));
    const slides = buildSlides(prices.length > 0 ? Math.min(...prices) : null);
    const slide = slides[active];

    // Form cari domain ada di slide pertama; tombol "Cari Domain" dan tautan #cek-domain membukanya.
    const showDomainForm = () => {
        setActive(0);
        setPlaying(false);
        window.requestAnimationFrame(() =>
            document.getElementById('domain-check')?.focus(),
        );
    };

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setPlaying(false);
        }

        const onHash = () =>
            window.location.hash === '#cek-domain' && showDomainForm();
        onHash();
        window.addEventListener('hashchange', onHash);

        return () => window.removeEventListener('hashchange', onHash);
    }, []);

    useEffect(() => {
        if (!playing || hovered) {
            return;
        }

        const timer = window.setTimeout(
            () => setActive((i) => (i + 1) % slides.length),
            INTERVAL,
        );

        return () => window.clearTimeout(timer);
    }, [active, playing, hovered]);

    return (
        <section
            id="cek-domain"
            aria-roledescription="carousel"
            aria-label="Sorotan Moorden Creative"
            className="relative overflow-hidden"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocusCapture={(e) =>
                // Hanya fokus keyboard yang menjeda; klik mouse pada titik slide tetap melanjutkan putaran.
                e.target.matches(':focus-visible') && setHovered(true)
            }
            onBlurCapture={() => setHovered(false)}
        >
            <div
                aria-hidden
                className="bg-grid absolute inset-0"
                style={{
                    maskImage:
                        'radial-gradient(ellipse at 15% 40%, black 20%, transparent 60%)',
                }}
            />

            <div className="relative mx-auto grid max-w-300 items-center gap-12 px-4 pt-12 pb-16 md:pt-16 md:pb-24 lg:grid-cols-2">
                <div className="flex flex-col items-start gap-6">
                    <p className="flex items-center gap-2 rounded-full border border-primary/20 bg-background px-3 py-1.5 text-xs font-semibold tracking-[0.08em] text-primary uppercase">
                        <Store className="size-4" aria-hidden />
                        Untuk UMKM dan lembaga
                    </p>

                    <div
                        key={active}
                        aria-live={playing && !hovered ? 'off' : 'polite'}
                        className="flex min-h-56 animate-in flex-col gap-5 duration-500 fade-in md:min-h-64"
                    >
                        <h1>
                            {slide.before}{' '}
                            <span className="relative inline-block whitespace-nowrap">
                                <span
                                    aria-hidden
                                    className="absolute inset-x-0 bottom-1 h-3 -skew-x-6 bg-primary-soft md:h-4"
                                />
                                <span className="relative text-primary italic">
                                    {slide.highlight}
                                </span>
                            </span>
                            {slide.after && ` ${slide.after}`}
                        </h1>
                        <p className="max-w-xl text-lead">{slide.text}</p>
                    </div>

                    {active === 0 ? (
                        <div className="w-full max-w-xl">
                            <DomainChecker
                                whatsapp={whatsapp}
                                packages={packages}
                                onCheck={() => setPlaying(false)}
                            />
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-3">
                            <Button
                                type="button"
                                size="lg"
                                onClick={showDomainForm}
                                className="h-12 px-7 font-semibold"
                            >
                                Cari Domain <ArrowRight />
                            </Button>
                            {whatsapp && (
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="h-12 bg-background/60 px-7 font-semibold"
                                >
                                    <a
                                        href={whatsappUrl(
                                            whatsapp,
                                            'Halo Moorden Creative, saya ingin konsultasi pembuatan website.',
                                        )}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <MessageCircle /> Hubungi Kami
                                    </a>
                                </Button>
                            )}
                        </div>
                    )}

                    <div className="flex items-center gap-3">
                        <div className="-mx-1 flex">
                            {slides.map((s, index) => (
                                <button
                                    key={s.image}
                                    type="button"
                                    aria-label={`Tampilkan slide ${index + 1}`}
                                    aria-current={index === active}
                                    onClick={() => setActive(index)}
                                    className="group flex h-6 min-w-6 items-center justify-center px-1"
                                >
                                    <span
                                        className={cn(
                                            'h-2 rounded-full transition-[width,background-color] duration-300',
                                            index === active
                                                ? 'w-8 bg-primary'
                                                : 'w-2 bg-primary/25 group-hover:bg-primary/50',
                                        )}
                                    />
                                </button>
                            ))}
                        </div>
                        <span className="font-mono text-sm text-subtle tabular-nums">
                            {String(active + 1).padStart(2, '0')} /{' '}
                            {String(slides.length).padStart(2, '0')}
                        </span>
                        <button
                            type="button"
                            onClick={() => setPlaying((p) => !p)}
                            aria-label={
                                playing ? 'Jeda slider' : 'Putar slider'
                            }
                            className="flex size-7 items-center justify-center rounded-full border bg-background text-subtle transition-colors duration-150 hover:text-foreground"
                        >
                            {playing ? (
                                <Pause className="size-3.5" aria-hidden />
                            ) : (
                                <Play className="size-3.5" aria-hidden />
                            )}
                        </button>
                    </div>
                </div>

                {/* Gambar sudah memuat lingkaran merah dan kartu info, dengan ruang 56/440 di tiap sisi untuk kartu yang menjorok. */}
                <div className="relative mx-auto aspect-[4/5] w-full max-w-[290px] sm:max-w-[400px] lg:max-w-[440px]">
                    {slides.map((s, index) => (
                        <img
                            key={s.image}
                            src={`/images/hero/hero-slide-${s.image}-1380.webp`}
                            srcSet={`/images/hero/hero-slide-${s.image}-700.webp 700w, /images/hero/hero-slide-${s.image}-1380.webp 1380w`}
                            sizes="(min-width: 1024px) 552px, (min-width: 640px) 502px, 364px"
                            width={1380}
                            height={1655}
                            alt={index === active ? s.alt : ''}
                            aria-hidden={index !== active}
                            loading={index === 0 ? 'eager' : 'lazy'}
                            fetchPriority={index === 0 ? 'high' : 'low'}
                            className={cn(
                                'absolute top-[-10.18%] left-[-12.73%] h-auto w-[125.45%] max-w-none transition-opacity duration-700',
                                index === active ? 'opacity-100' : 'opacity-0',
                            )}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
