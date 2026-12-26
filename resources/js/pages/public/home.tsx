import { Link, usePage } from "@inertiajs/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import ArticleCard from "@/components/public/article-card";
import CtaPanel from "@/components/public/cta-panel";
import HeroSlider from "@/components/public/hero-slider";
import PackageCard from "@/components/public/package-card";
import PageMeta from "@/components/public/page-meta";
import Section from "@/components/public/section";
import TemplateCard from "@/components/public/template-card";
import TestimonialCard from "@/components/public/testimonial-card";
import { Button } from "@/components/ui/button";
import { useScrollPinnedSlider } from "@/hooks/use-scroll-pinned-slider";
import { useServices } from "@/lib/services";
import { cn } from "@/lib/utils";
import catalog from "@/routes/catalog";
import journal from "@/routes/journal";
import type {
    ArticleData,
    PackageData,
    PageMetaData,
    TemplateCardData,
    TestimonialData,
} from "@/types/public";

type Category = {
    id: number;
    name: string;
    slug: string;
    templates_count: number;
};

export default function Home({
    meta,
    categories,
    templates,
    packages,
    testimonials,
    articles,
}: {
    meta: PageMetaData;
    categories: Category[];
    templates: TemplateCardData[];
    packages: PackageData[];
    testimonials: TestimonialData[];
    articles: ArticleData[];
}) {
    const { contact } = usePage().props;
    const services = useServices();
    // Latar abu-abu berselang mengikuti section yang benar-benar tampil.
    const bands = [
        templates.length > 0 && "templates",
        "layanan",
        packages.length > 0 && "paket",
        testimonials.length > 0 && "testimoni",
        articles.length > 0 && "jurnal",
    ].filter(Boolean);
    const band = (key: string) =>
        bands.indexOf(key) % 2 === 1 ? "bg-surface" : undefined;
    const num = (key: string) =>
        String(bands.indexOf(key) + 1).padStart(2, "0");
    const servicesSlider = useScrollPinnedSlider<HTMLUListElement>();
    const slideServices = (direction: 1 | -1) =>
        servicesSlider.trackRef.current?.scrollBy({
            left: direction * servicesSlider.trackRef.current.clientWidth,
            behavior: "smooth",
        });
    const [filter, setFilter] = useState<string | null>(null);
    const shown = useMemo(
        () =>
            (filter
                ? templates.filter((t) => t.category_slug === filter)
                : templates
            ).slice(0, 9),
        [filter, templates],
    );

    return (
        <>
            <PageMeta meta={meta} />

            <HeroSlider
                whatsapp={contact.whatsapp}
                packages={packages.filter((p) => p.price !== null)}
            />

            {templates.length > 0 && (
                <Section
                    number={num("templates")}
                    className={band("templates")}
                    label="Koleksi desain"
                    title="Lihat dulu contohnya, baru pesan"
                    highlight="contohnya"
                    intro="Setiap template bisa dibuka seperti website sungguhan. Teks, foto, dan logonya nanti diganti dengan milik usaha Anda."
                >
                    <div
                        role="tablist"
                        aria-label="Filter kategori"
                        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
                    >
                        {[
                            { slug: null, name: `Semua (${templates.length})` },
                            ...categories,
                        ].map((tab) => (
                            <button
                                key={tab.slug ?? "semua"}
                                type="button"
                                role="tab"
                                aria-selected={filter === tab.slug}
                                onClick={() => setFilter(tab.slug)}
                                className={cn(
                                    "rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150",
                                    filter === tab.slug
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "bg-background text-foreground hover:border-primary/40",
                                )}
                            >
                                {tab.name}
                            </button>
                        ))}
                    </div>
                    {shown.length === 0 && (
                        <p className="rounded-2xl border bg-card p-6 text-center">
                            Desain untuk kategori ini sedang kami siapkan.
                            Ceritakan kebutuhan Anda di formulir, kami carikan
                            desain yang paling mendekati.
                        </p>
                    )}
                    <div
                        data-reveal-stagger
                        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {shown.map((template) => (
                            <TemplateCard
                                key={template.id}
                                template={template}
                            />
                        ))}
                    </div>
                    <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="h-12 w-fit px-7 font-semibold"
                    >
                        <Link
                            href={catalog.index(
                                filter
                                    ? { query: { kategori: filter } }
                                    : undefined,
                            )}
                        >
                            Lihat semua template <ArrowRight />
                        </Link>
                    </Button>
                </Section>
            )}

            <div
                ref={servicesSlider.wrapperRef}
                style={
                    {
                        height: servicesSlider.height,
                        "--pin-top": `${servicesSlider.top}px`,
                    } as CSSProperties
                }
                className={band("layanan")}
            >
                <Section
                    id="layanan"
                    number={num("layanan")}
                    label="Layanan"
                    title="Pilih layanan yang paling pas untuk usaha Anda"
                    highlight="paling pas"
                    intro="Mulai dari profil resmi, katalog produk, portal berita, sampai toko online. Pilih yang sesuai dengan cara Anda berjualan dan melayani pelanggan."
                    className={cn(
                        servicesSlider.pinned && "sticky top-(--pin-top)",
                    )}
                >
                    <ul
                        ref={servicesSlider.trackRef}
                        data-reveal-stagger
                        className={cn(
                            "-mx-4 flex gap-5 px-4 pb-2",
                            servicesSlider.pinned
                                ? "overflow-hidden"
                                : "snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] overflow-x-auto",
                        )}
                    >
                        {services.map(
                            ({ icon: Icon, audience, title, text, href }) => (
                                <li
                                    key={title}
                                    className="w-[85%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]"
                                >
                                    <Link
                                        href={href}
                                        className="group flex h-full flex-col gap-3 rounded-2xl border bg-card p-6 transition-colors duration-200 hover:border-primary"
                                    >
                                        <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                                            <Icon
                                                className="size-6"
                                                aria-hidden
                                            />
                                        </span>
                                        <span className="mt-2 text-sm text-primary italic">
                                            {audience}
                                        </span>
                                        <h3 className="text-lead">{title}</h3>
                                        <p className="text-sm leading-relaxed">
                                            {text}
                                        </p>
                                        <span className="mt-auto flex items-center justify-between border-t pt-4 text-xs font-semibold tracking-[0.16em] text-subtle uppercase">
                                            Lihat layanan
                                            <span className="flex size-8 items-center justify-center rounded-full border text-foreground">
                                                <ArrowUpRight
                                                    className="size-4"
                                                    aria-hidden
                                                />
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            ),
                        )}
                    </ul>
                    {!servicesSlider.pinned && (
                        <div className="-mt-4 flex justify-end gap-2">
                            {(
                                [
                                    [-1, "Layanan sebelumnya", ArrowLeft],
                                    [1, "Layanan berikutnya", ArrowRight],
                                ] as const
                            ).map(([direction, label, Arrow]) => (
                                <button
                                    key={direction}
                                    type="button"
                                    aria-label={label}
                                    onClick={() => slideServices(direction)}
                                    className="flex size-11 items-center justify-center rounded-full border bg-background text-foreground transition-colors duration-150 hover:border-primary hover:text-primary"
                                >
                                    <Arrow className="size-5" aria-hidden />
                                </button>
                            ))}
                        </div>
                    )}
                </Section>
            </div>

            {packages.length > 0 && (
                <Section
                    number={num("paket")}
                    className={band("paket")}
                    label="Paket harga"
                    title="Paket sesuai jenis website Anda"
                    highlight="jenis website"
                    intro="Harga dan biaya perpanjangan tercantum di setiap paket. Harga akhir disepakati di WhatsApp sebelum Anda membayar apa pun."
                >
                    <div
                        data-reveal-stagger
                        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                    >
                        {packages.map((pkg) => (
                            <PackageCard key={pkg.id} pkg={pkg} />
                        ))}
                    </div>
                </Section>
            )}

            {testimonials.length > 0 && (
                <Section
                    number={num("testimoni")}
                    className={band("testimoni")}
                    label="Suara pengguna"
                    title="Cerita dari klien yang websitenya kami kerjakan"
                    highlight="kami kerjakan"
                    intro="Mereka sudah memakai website buatan Moorden Creative untuk usaha dan lembaganya."
                >
                    <div data-reveal-stagger className="flex flex-col gap-6">
                        {testimonials.map((testimonial, index) => (
                            <TestimonialCard
                                key={testimonial.id}
                                testimonial={testimonial}
                                flipped={index % 2 === 1}
                            />
                        ))}
                    </div>
                </Section>
            )}

            {articles.length > 0 && (
                <Section
                    number={num("jurnal")}
                    className={band("jurnal")}
                    label="Blog"
                    title="Panduan praktis untuk usaha yang mulai berjualan online"
                    highlight="Panduan praktis"
                    intro="Tips seputar website, domain, dan pemasaran online yang bisa langsung Anda terapkan."
                >
                    <div
                        data-reveal-stagger
                        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {articles.map((article) => (
                            <ArticleCard key={article.id} article={article} />
                        ))}
                    </div>
                    <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="mx-auto h-12 w-fit px-7 font-semibold"
                    >
                        <Link href={journal.index()}>
                            Lihat semua artikel <ArrowRight />
                        </Link>
                    </Button>
                </Section>
            )}

            <CtaPanel
                number={String(bands.length + 1).padStart(2, "0")}
                title="Siap punya website untuk usaha Anda?"
                text="Isi formulirnya sekarang. Tidak ada pembayaran di formulir, Anda baru membayar setelah harga disepakati."
            />
        </>
    );
}
