import { Link } from "@inertiajs/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import CtaPanel from "@/components/public/cta-panel";
import PageMeta from "@/components/public/page-meta";
import Section, {
    HighlightedTitle,
    SectionLabel,
} from "@/components/public/section";
import { useServices } from "@/lib/services";
import type {
    IndustryData,
    PageMetaData,
    TestimonialData,
} from "@/types/public";

function PortfolioCard({ item, tag }: { item: TestimonialData; tag: string }) {
    return (
        <a
            href={item.website_url}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-colors duration-200 hover:border-primary"
        >
            <div className="aspect-[16/10] overflow-hidden border-b bg-surface">
                {item.screenshot_url && (
                    <img
                        src={item.screenshot_url}
                        alt={`Tampilan website ${item.website_label}`}
                        loading="lazy"
                        width={1200}
                        height={750}
                        className="size-full object-cover object-top"
                    />
                )}
            </div>
            <div className="flex flex-1 flex-col gap-3 p-6">
                <span className="w-fit rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                    {tag}
                </span>
                <h3 className="text-lead">
                    {item.business_name ?? item.client_name}
                </h3>
                <p className="line-clamp-3 text-sm leading-relaxed">
                    {item.description ?? (item.quote && `“${item.quote}”`)}
                </p>
                <span className="mt-auto flex items-center justify-between border-t pt-4 text-sm font-semibold text-foreground">
                    {item.website_label}
                    <span className="flex size-8 items-center justify-center rounded-full border">
                        <ArrowUpRight className="size-4" aria-hidden />
                    </span>
                </span>
            </div>
        </a>
    );
}

export default function Portfolio({
    meta,
    industries,
    items,
}: {
    meta: PageMetaData;
    industries: Record<string, IndustryData>;
    items: TestimonialData[];
}) {
    const services = useServices();
    const groups = [
        ...Object.entries(industries).map(([slug, industry]) => ({
            key: slug,
            name: industry.name,
            title: industry.title,
            text: industry.text,
            service: services.find((s) => s.slug === industry.service) ?? null,
            items: items.filter((item) => item.industry === slug),
        })),
        {
            key: "lainnya",
            name: "Lainnya",
            title: "Website untuk kebutuhan lain",
            text: "Website yang tidak termasuk layanan di atas, misalnya untuk yayasan, komunitas, atau acara.",
            service: null,
            items: items.filter(
                (item) => !item.industry || !(item.industry in industries),
            ),
        },
    ].filter((group) => group.items.length > 0);

    return (
        <>
            <PageMeta meta={meta} />

            <section className="py-16 md:py-24">
                <div
                    data-reveal
                    className="mx-auto grid max-w-300 gap-6 px-4 lg:grid-cols-[3fr_2fr] lg:items-end lg:gap-12"
                >
                    <div className="flex flex-col gap-4">
                        <SectionLabel>Portofolio</SectionLabel>
                        <h1>
                            <HighlightedTitle
                                title="Website yang sudah kami kerjakan"
                                highlight="kami kerjakan"
                            />
                        </h1>
                        <p className="max-w-xl text-lead">
                            Website klien yang sudah tayang, dikelompokkan per
                            bidang usaha. Semua ditampilkan atas izin
                            pemiliknya.
                        </p>
                    </div>
                    {items.length > 0 && (
                        <dl className="flex gap-10 lg:justify-end">
                            <div className="flex flex-col gap-1">
                                <dt className="text-sm text-subtle">
                                    Website ditampilkan
                                </dt>
                                <dd className="font-heading text-heading font-bold text-foreground tabular-nums">
                                    {items.length}
                                </dd>
                            </div>
                            <div className="flex flex-col gap-1">
                                <dt className="text-sm text-subtle">
                                    Bidang usaha
                                </dt>
                                <dd className="font-heading text-heading font-bold text-foreground tabular-nums">
                                    {groups.length}
                                </dd>
                            </div>
                        </dl>
                    )}
                </div>
            </section>

            {groups.length === 0 && (
                <div className="mx-auto max-w-300 px-4 pb-16">
                    <p className="rounded-2xl border bg-card p-6">
                        Portofolio sedang kami kumpulkan dari klien yang sudah
                        memberi izin.
                    </p>
                </div>
            )}

            {groups.map((group, i) => (
                <Section
                    key={group.key}
                    number={String(i + 1).padStart(2, "0")}
                    label={group.name}
                    title={group.title}
                    intro={group.text}
                    className={i % 2 === 0 ? "bg-surface" : undefined}
                >
                    <div
                        data-reveal-stagger
                        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {group.items.map((item) => (
                            <PortfolioCard
                                key={item.id}
                                item={item}
                                tag={group.name}
                            />
                        ))}
                    </div>
                    {group.service && (
                        <Link
                            href={group.service.href}
                            className="link-underline group flex w-fit items-center gap-2 font-semibold text-foreground"
                        >
                            Lihat layanan {group.service.title}
                            <ArrowRight
                                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                                aria-hidden
                            />
                        </Link>
                    )}
                </Section>
            ))}

            <CtaPanel
                number={String(groups.length + 1).padStart(2, "0")}
                title="Website usaha Anda bisa jadi yang berikutnya"
                text="Pilih desain dan isi formulirnya. Tidak ada pembayaran sebelum harga disepakati."
            />
        </>
    );
}
