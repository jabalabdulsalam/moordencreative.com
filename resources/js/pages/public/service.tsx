import { Link, usePage } from "@inertiajs/react";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import CtaPanel from "@/components/public/cta-panel";
import FaqList from "@/components/public/faq-list";
import PackageCard from "@/components/public/package-card";
import PageMeta from "@/components/public/page-meta";
import Section, {
    HighlightedTitle,
    SectionLabel,
} from "@/components/public/section";
import TemplateCard from "@/components/public/template-card";
import TestimonialCard from "@/components/public/testimonial-card";
import { Button } from "@/components/ui/button";
import {
    formatPackagePrice,
    formatRupiah,
    packageSubscription,
} from "@/lib/format";
import { serviceIcon } from "@/lib/services";
import { whatsappUrl } from "@/lib/whatsapp";
import { packages as packagesRoute } from "@/routes";
import catalog from "@/routes/catalog";
import order from "@/routes/order";
import type {
    PackageData,
    PageMetaData,
    TemplateCardData,
    TestimonialData,
} from "@/types/public";

type Item = { title: string; text: string };

type ServiceData = {
    slug: string;
    title: string;
    audience: string;
    icon: string;
    text: string;
    headline: string;
    highlight: string;
    intro: string;
    stats: { value: string; label: string }[];
    segments: Item[];
    problems: Item[];
    features: Item[];
    journey: { title: string; highlight: string; steps: Item[] };
    faqs: { question: string; answer: string }[];
};

type CategoryData = {
    id: number;
    name: string;
    slug: string;
    templates_count: number;
};

const steps: Item[] = [
    {
        title: "Pilih desain",
        text: "Pilih template dari katalog, atau ceritakan kebutuhan Anda jika belum ada yang cocok.",
    },
    {
        title: "Isi formulir pesanan",
        text: "Tulis data usaha dan kirim tautan materi. Tidak ada pembayaran di formulir.",
    },
    {
        title: "Sepakati harga di WhatsApp",
        text: "Kami hubungi Anda untuk membahas detail. Uang muka dibayar setelah harga disepakati.",
    },
    {
        title: "Website tayang",
        text: "Setelah revisi selesai dan pelunasan diterima, website tayang di domain Anda.",
    },
];

const consultationSteps: Item[] = [
    {
        title: "Ceritakan kebutuhan",
        text: "Jelaskan alur kerja dan masalah yang ingin diselesaikan lewat WhatsApp.",
    },
    {
        title: "Rincian fitur dan harga",
        text: "Kami susun daftar fitur, harga, dan jadwal. Uang muka dibayar setelah semuanya disepakati.",
    },
    {
        title: "Pengerjaan",
        text: "Sistem dibangun sesuai rincian fitur yang sudah disepakati.",
    },
    {
        title: "Serah terima",
        text: "Setelah pelunasan, sistem siap dipakai dan tim Anda kami tunjukkan cara memakainya.",
    },
];

const payment: Item[] = [
    {
        title: "Tanpa bayar di formulir",
        text: "Kirim formulir pesanan dulu. Belum ada tagihan apa pun.",
    },
    {
        title: "Uang muka setelah harga disepakati",
        text: "Detail dan harga akhir dibahas di WhatsApp sebelum Anda membayar.",
    },
    {
        title: "Pelunasan setelah website jadi",
        text: "Setelah revisi selesai, Anda melunasi sisa biaya dan website tayang di domain Anda.",
    },
];

const trust = [
    "Tanpa bayar di formulir",
    "Uang muka setelah harga disepakati",
    "Pelunasan setelah website jadi",
];

const consultationTrust = [
    "Konsultasi tanpa kewajiban memesan",
    "Uang muka setelah harga disepakati",
    "Pelunasan setelah sistem jadi",
];

const pad = (n: number) => String(n).padStart(2, "0");

function NumberedSteps({ items }: { items: Item[] }) {
    return (
        <div className="relative">
            <span
                aria-hidden
                className="absolute top-7 right-[12.5%] left-[12.5%] hidden h-px bg-primary/30 lg:block"
            />
            <ol
                data-reveal-stagger
                className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
                {items.map((item, i) => (
                    <li key={item.title} className="flex flex-col gap-5">
                        <span className="flex size-14 items-center justify-center self-center rounded-full border-2 border-primary bg-card font-heading text-lg font-bold text-primary tabular-nums">
                            {pad(i + 1)}
                        </span>
                        <div className="flex flex-1 flex-col gap-3 rounded-2xl border bg-card p-6">
                            <span className="font-mono text-xs text-subtle tabular-nums">
                                {pad(i + 1)} / {pad(items.length)}
                            </span>
                            <h3 className="text-lead">{item.title}</h3>
                            <p className="text-sm leading-relaxed">
                                {item.text}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>
        </div>
    );
}

export default function Service({
    meta,
    service,
    packages,
    templates,
    categorySlug,
    categories,
    testimonials,
}: {
    meta: PageMetaData;
    service: ServiceData;
    packages: PackageData[];
    templates: TemplateCardData[] | null;
    categorySlug: string | null;
    categories: CategoryData[];
    testimonials: TestimonialData[];
}) {
    const { contact } = usePage().props;
    const Icon = serviceIcon(service.icon);
    const pkg = packages[0];
    const consultation = !pkg || pkg.price === null;
    const subscription = pkg ? packageSubscription(pkg) : null;
    const preview = templates?.find((t) => t.preview_url)?.preview_url;
    const moreTemplates =
        categories.reduce((sum, c) => sum + c.templates_count, 0) -
        (templates?.length ?? 0);
    const serviceName = service.title.toLowerCase();
    const product = consultation ? "sistem" : "website";
    const waLink =
        contact.whatsapp &&
        whatsappUrl(
            contact.whatsapp,
            `Halo Moorden Creative, saya ingin bertanya tentang ${serviceName}.`,
        );
    let section = 0;
    const next = () => pad(++section);
    // Dipanggil setelah next() di prop yang sama, jadi latar berselang mengikuti section yang tampil.
    const band = () => (section % 2 === 1 ? "bg-surface" : undefined);
    const [mainFeature, ...otherFeatures] = service.features;

    return (
        <>
            <PageMeta meta={meta} />

            <section className="py-12 md:py-20">
                <div className="mx-auto grid max-w-300 items-center gap-12 px-4 lg:grid-cols-[1.1fr_1fr]">
                    <div data-reveal className="flex flex-col gap-6">
                        <SectionLabel>{service.audience}</SectionLabel>
                        <h1>
                            <HighlightedTitle
                                title={service.headline}
                                highlight={service.highlight}
                            />
                        </h1>
                        <p className="max-w-xl text-lead">{service.intro}</p>
                        <div className="flex flex-wrap gap-3">
                            {consultation ? (
                                waLink && (
                                    <Button
                                        asChild
                                        size="lg"
                                        className="h-12 px-7 font-semibold"
                                    >
                                        <a
                                            href={waLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            Konsultasi via WhatsApp{" "}
                                            <ArrowRight />
                                        </a>
                                    </Button>
                                )
                            ) : (
                                <>
                                    <Button
                                        asChild
                                        size="lg"
                                        className="h-12 px-7 font-semibold"
                                    >
                                        <Link
                                            href={order.create({
                                                query: { paket: pkg.slug },
                                            })}
                                        >
                                            Pesan sekarang <ArrowRight />
                                        </Link>
                                    </Button>
                                    {waLink && (
                                        <Button
                                            asChild
                                            size="lg"
                                            variant="outline"
                                            className="h-12 px-7 font-semibold"
                                        >
                                            <a
                                                href={waLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Tanya dulu
                                            </a>
                                        </Button>
                                    )}
                                </>
                            )}
                        </div>
                        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                            {(consultation ? consultationTrust : trust).map(
                                (item) => (
                                    <li
                                        key={item}
                                        className="flex items-center gap-2"
                                    >
                                        <Check
                                            className="size-4 text-primary"
                                            strokeWidth={2.5}
                                            aria-hidden
                                        />
                                        {item}
                                    </li>
                                ),
                            )}
                        </ul>
                        {service.stats.length > 0 && (
                            <dl className="grid w-full grid-cols-3 gap-4 border-t pt-5">
                                {service.stats.map((stat) => (
                                    <div
                                        key={stat.label}
                                        className="flex flex-col gap-1"
                                    >
                                        <dt className="order-2 text-xs leading-snug text-muted-foreground">
                                            {stat.label}
                                        </dt>
                                        <dd className="font-heading text-title leading-none font-bold text-foreground tabular-nums">
                                            {stat.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                        {pkg && !consultation && (
                            <p className="text-sm text-muted-foreground">
                                {pkg.name}:{" "}
                                <span className="font-semibold text-foreground tabular-nums">
                                    {subscription
                                        ? `${formatPackagePrice(pkg.price, pkg.is_starting_price)} tahun pertama`
                                        : formatPackagePrice(
                                              pkg.price,
                                              pkg.is_starting_price,
                                          )}
                                </span>
                                {subscription &&
                                    `, lalu ${formatRupiah(subscription.yearly)} per tahun`}
                            </p>
                        )}
                    </div>

                    <div data-reveal className="relative">
                        {preview ? (
                            <div className="overflow-hidden rounded-2xl border bg-card shadow-brand">
                                <div className="flex gap-1.5 border-b bg-surface px-4 py-3">
                                    <span className="size-2.5 rounded-full bg-border" />
                                    <span className="size-2.5 rounded-full bg-border" />
                                    <span className="size-2.5 rounded-full bg-border" />
                                </div>
                                <img
                                    src={preview}
                                    alt={`Contoh desain ${serviceName}`}
                                    width={1200}
                                    height={750}
                                    className="aspect-[16/10] w-full object-cover object-top"
                                />
                            </div>
                        ) : (
                            <div className="flex aspect-[16/11] flex-col justify-between rounded-2xl bg-deep p-8 text-white shadow-brand">
                                <span className="flex size-14 items-center justify-center rounded-xl bg-white/10 text-highlight">
                                    <Icon className="size-7" aria-hidden />
                                </span>
                                <ul className="flex flex-col gap-3">
                                    {service.features.slice(0, 4).map((f) => (
                                        <li
                                            key={f.title}
                                            className="flex items-center gap-3 font-semibold"
                                        >
                                            <Check
                                                className="size-4 text-highlight"
                                                aria-hidden
                                            />
                                            {f.title}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {preview && (
                            <div className="absolute -bottom-6 left-4 hidden rounded-xl border bg-card p-4 shadow-card sm:block md:-left-6">
                                <ul className="flex flex-col gap-2 text-sm font-semibold text-foreground">
                                    {service.features.slice(0, 3).map((f) => (
                                        <li
                                            key={f.title}
                                            className="flex items-center gap-2"
                                        >
                                            <span className="flex size-5 items-center justify-center rounded-full bg-primary-soft text-primary">
                                                <Check
                                                    className="size-3"
                                                    strokeWidth={2.5}
                                                    aria-hidden
                                                />
                                            </span>
                                            {f.title}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <Section
                number={next()}
                tone="inverted"
                className="bg-deep"
                label="Cocok untuk"
                title={`Siapa yang paling terbantu dengan ${serviceName}`}
                highlight="paling terbantu"
                intro={service.text}
            >
                <ul
                    data-reveal-stagger
                    className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                >
                    {service.segments.map((segment, i) => (
                        <li
                            key={segment.title}
                            className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 p-6"
                        >
                            <span className="font-mono text-xs text-highlight tabular-nums">
                                {pad(i + 1)}
                            </span>
                            <h3 className="text-lead text-white">
                                {segment.title}
                            </h3>
                            <p className="text-sm leading-relaxed text-white/70">
                                {segment.text}
                            </p>
                        </li>
                    ))}
                </ul>
            </Section>

            <Section
                number={next()}
                className={band()}
                label="Masalah"
                title={`Yang sering menghambat sebelum punya ${product} sendiri`}
                highlight="menghambat"
                intro="Hal-hal ini biasanya kami dengar saat pertama kali berbincang dengan calon klien."
            >
                <ul data-reveal-stagger className="grid gap-5 sm:grid-cols-2">
                    {service.problems.map((problem, i) => (
                        <li
                            key={problem.title}
                            className="flex flex-col gap-3 rounded-2xl border bg-card p-7"
                        >
                            <span className="font-mono text-sm text-primary tabular-nums">
                                [{pad(i + 1)}]
                            </span>
                            <h3 className="text-lead">{problem.title}</h3>
                            <p className="text-sm leading-relaxed">
                                {problem.text}
                            </p>
                        </li>
                    ))}
                </ul>
                <a
                    href="#fitur"
                    className="link-underline group flex w-fit items-center gap-2 font-semibold text-foreground"
                >
                    Lihat solusinya
                    <ArrowDown
                        className="size-4 transition-transform duration-300 group-hover:translate-y-0.5"
                        aria-hidden
                    />
                </a>
            </Section>

            <Section
                id="fitur"
                number={next()}
                className={band()}
                label="Solusi"
                title={`Yang Anda dapat di ${serviceName}`}
                highlight={serviceName}
            >
                <ul
                    data-reveal-stagger
                    className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
                >
                    <li className="flex flex-col justify-between gap-10 rounded-2xl bg-deep p-8 text-white sm:col-span-2 md:p-10 lg:row-span-2">
                        <span className="flex size-14 items-center justify-center rounded-xl bg-white/10 text-highlight">
                            <Icon className="size-7" aria-hidden />
                        </span>
                        <div className="flex flex-col gap-3">
                            <span className="font-mono text-sm text-highlight tabular-nums">
                                01 · Utama
                            </span>
                            <h3 className="text-title text-white">
                                {mainFeature.title}
                            </h3>
                            <p className="max-w-lg leading-relaxed text-white/70">
                                {mainFeature.text}
                            </p>
                        </div>
                    </li>
                    {otherFeatures.map((feature, i) => (
                        <li
                            key={feature.title}
                            className="flex flex-col gap-3 rounded-2xl border bg-card p-6 transition-colors duration-200 hover:border-primary"
                        >
                            <span className="flex items-center justify-between">
                                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                                    <Check className="size-5" aria-hidden />
                                </span>
                                <span className="font-mono text-sm text-subtle tabular-nums">
                                    {pad(i + 2)}
                                </span>
                            </span>
                            <h3 className="text-lead">{feature.title}</h3>
                            <p className="text-sm leading-relaxed">
                                {feature.text}
                            </p>
                        </li>
                    ))}
                </ul>
            </Section>

            <Section
                number={next()}
                className={band()}
                label="Perjalanan pelanggan"
                title={service.journey.title}
                highlight={service.journey.highlight}
            >
                <NumberedSteps items={service.journey.steps} />
            </Section>

            {testimonials.length > 0 && (
                <Section
                    number={next()}
                    className={band()}
                    label="Hasil klien"
                    title="Cerita dari klien kami"
                    highlight="klien kami"
                    intro="Kata klien tentang website yang kami kerjakan untuk usaha dan lembaganya."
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

            {templates && templates.length > 0 && (
                <Section
                    number={next()}
                    className={band()}
                    label="Contoh desain"
                    title="Template yang bisa Anda pakai"
                    highlight="bisa Anda pakai"
                    intro="Buka demonya untuk melihat tampilan lengkap. Isi dan warna disesuaikan dengan usaha Anda."
                >
                    <div
                        data-reveal-stagger
                        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
                    >
                        {templates.map((template) => (
                            <TemplateCard
                                key={template.id}
                                template={template}
                            />
                        ))}
                    </div>
                    <div
                        data-reveal
                        className="flex flex-col gap-6 rounded-3xl border bg-card p-7 md:flex-row md:items-center md:justify-between md:p-10"
                    >
                        <div className="flex flex-col gap-4">
                            <h3 className="text-title">
                                {moreTemplates > 0
                                    ? `Masih ada ${moreTemplates} desain lain di katalog`
                                    : "Lihat semua desain di katalog"}
                            </h3>
                            {categories.length > 0 && (
                                <ul className="flex flex-wrap gap-2">
                                    {categories.map((category) => (
                                        <li key={category.id}>
                                            <Link
                                                href={catalog.index({
                                                    query: {
                                                        kategori: category.slug,
                                                    },
                                                })}
                                                className="block rounded-full border px-3 py-1 text-sm text-foreground transition-colors duration-150 hover:border-primary hover:text-primary"
                                            >
                                                {category.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        <Button
                            asChild
                            size="lg"
                            className="h-12 w-fit shrink-0 px-7 font-semibold"
                        >
                            <Link
                                href={catalog.index({
                                    query: categorySlug
                                        ? { kategori: categorySlug }
                                        : {},
                                })}
                            >
                                Lihat semua template <ArrowRight />
                            </Link>
                        </Button>
                    </div>
                </Section>
            )}

            <Section
                number={next()}
                className={band()}
                label="Proses"
                title={`Empat langkah sampai ${product} siap dipakai`}
                highlight="Empat langkah"
            >
                <NumberedSteps
                    items={consultation ? consultationSteps : steps}
                />
            </Section>

            {pkg && (
                <Section
                    number={next()}
                    className={band()}
                    label="Paket"
                    title="Biaya tertulis sebelum Anda memesan"
                    highlight="tertulis"
                    intro="Harga di kartu ini sudah termasuk semua yang tertulis di dalamnya. Harga akhir kami pastikan saat membahas pesanan di WhatsApp, sebelum Anda membayar."
                >
                    <div className="grid items-start gap-10 lg:grid-cols-[3fr_2fr] lg:gap-12">
                        <div
                            data-reveal
                            className="flex flex-col gap-6 rounded-2xl border bg-card p-7 md:p-8"
                        >
                            <h3 className="text-lead">Cara pembayaran</h3>
                            <ol className="flex flex-col gap-5">
                                {payment.map((item, i) => (
                                    <li key={item.title} className="flex gap-4">
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft font-heading text-sm font-bold text-primary tabular-nums">
                                            {pad(i + 1)}
                                        </span>
                                        <span className="flex flex-col gap-1">
                                            <span className="font-semibold text-foreground">
                                                {item.title}
                                            </span>
                                            <span className="text-sm leading-relaxed">
                                                {item.text}
                                            </span>
                                        </span>
                                    </li>
                                ))}
                            </ol>
                            <div className="border-t pt-5">
                                <Link
                                    href={packagesRoute()}
                                    className="link-underline group flex w-fit items-center gap-2 font-semibold text-foreground"
                                >
                                    Bandingkan dengan paket lain
                                    <ArrowRight
                                        className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                                        aria-hidden
                                    />
                                </Link>
                            </div>
                        </div>
                        <div data-reveal className="grid gap-6">
                            <PackageCard pkg={pkg} />
                        </div>
                    </div>
                </Section>
            )}

            <Section
                number={next()}
                className={band()}
                label="Pertanyaan"
                title={`Seputar ${serviceName}`}
                highlight={serviceName}
                intro="Jawaban untuk pertanyaan yang paling sering kami terima sebelum pesanan dimulai."
            >
                <div data-reveal className="flex flex-col gap-6">
                    <FaqList
                        faqs={service.faqs.map((faq, id) => ({ id, ...faq }))}
                    />
                    {waLink && (
                        <div className="flex flex-col gap-4 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex flex-col gap-1">
                                <p className="font-semibold text-foreground">
                                    Masih ada yang ingin ditanyakan?
                                </p>
                                <p className="text-sm">
                                    Tanya langsung lewat WhatsApp, tanpa
                                    kewajiban memesan.
                                </p>
                            </div>
                            <Button
                                asChild
                                variant="outline"
                                className="w-fit shrink-0"
                            >
                                <a
                                    href={waLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Tanya via WhatsApp <ArrowRight />
                                </a>
                            </Button>
                        </div>
                    )}
                </div>
            </Section>

            <CtaPanel
                number={next()}
                title={`Siap membuat ${serviceName}?`}
                text="Ceritakan kebutuhan Anda lewat formulir atau WhatsApp. Tidak ada pembayaran sebelum harga disepakati."
                orderLabel={consultation ? "Isi formulir kebutuhan" : undefined}
            />
        </>
    );
}
