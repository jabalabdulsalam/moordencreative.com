import { Link } from "@inertiajs/react";
import PageMeta from "@/components/public/page-meta";
import Section from "@/components/public/section";
import TemplateCard from "@/components/public/template-card";
import { cn } from "@/lib/utils";
import catalog from "@/routes/catalog";
import type { PageMetaData, TemplateCardData } from "@/types/public";

type Category = {
    id: number;
    name: string;
    slug: string;
    templates_count: number;
};

type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    last_page: number;
};

function FilterLink({
    active,
    href,
    children,
}: {
    active: boolean;
    href: ReturnType<typeof catalog.index>;
    children: string;
}) {
    return (
        <Link
            href={href}
            preserveScroll
            aria-current={active ? "page" : undefined}
            className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150",
                active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-foreground hover:border-primary/40",
            )}
        >
            {children}
        </Link>
    );
}

export default function Catalog({
    meta,
    categories,
    activeCategory,
    templates,
}: {
    meta: PageMetaData;
    categories: Category[];
    activeCategory: string | null;
    templates: Paginated<TemplateCardData>;
}) {
    return (
        <>
            <PageMeta meta={meta} />
            <Section
                heading="h1"
                label="Katalog"
                highlight="lihat demonya"
                title="Pilih desain, lihat demonya, lalu pesan"
                intro="Setiap template bisa dibuka seperti website sungguhan. Teks, foto, dan warnanya nanti disesuaikan dengan usaha Anda."
            >
                <nav
                    aria-label="Filter kategori"
                    className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2"
                >
                    <FilterLink
                        active={activeCategory === null}
                        href={catalog.index()}
                    >
                        {`Semua (${categories.reduce((sum, c) => sum + c.templates_count, 0)})`}
                    </FilterLink>
                    {categories.map((category) => (
                        <FilterLink
                            key={category.id}
                            active={activeCategory === category.slug}
                            href={catalog.index({
                                query: { kategori: category.slug },
                            })}
                        >
                            {category.name}
                        </FilterLink>
                    ))}
                </nav>

                {templates.data.length === 0 ? (
                    <p className="rounded-2xl border bg-card p-6 text-center">
                        Desain untuk kategori ini sedang kami siapkan. Ceritakan
                        kebutuhan Anda di formulir, kami carikan yang paling
                        mendekati.
                    </p>
                ) : (
                    <div
                        data-reveal-stagger
                        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {templates.data.map((template) => (
                            <TemplateCard
                                key={template.id}
                                template={template}
                            />
                        ))}
                    </div>
                )}

                {templates.last_page > 1 && (
                    <nav
                        aria-label="Halaman template"
                        className="flex flex-wrap justify-center gap-2"
                    >
                        {templates.links.slice(1, -1).map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    aria-current={
                                        link.active ? "page" : undefined
                                    }
                                    aria-label={`Halaman ${link.label}`}
                                    className={cn(
                                        "grid size-10 place-items-center rounded-full border text-sm font-semibold tabular-nums transition-colors duration-150",
                                        link.active
                                            ? "border-primary bg-primary text-primary-foreground"
                                            : "bg-background text-foreground hover:border-primary/40",
                                    )}
                                >
                                    {link.label}
                                </Link>
                            ) : (
                                <span
                                    key={index}
                                    className="grid size-10 place-items-center text-sm text-muted-foreground"
                                >
                                    {link.label}
                                </span>
                            ),
                        )}
                    </nav>
                )}
            </Section>
        </>
    );
}
