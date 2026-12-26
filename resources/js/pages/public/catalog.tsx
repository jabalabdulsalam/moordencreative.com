import { Link } from '@inertiajs/react';
import PageMeta from '@/components/public/page-meta';
import Section from '@/components/public/section';
import TemplateCard from '@/components/public/template-card';
import { cn } from '@/lib/utils';
import catalog from '@/routes/catalog';
import type { PageMetaData, TemplateCardData } from '@/types/public';

type Category = {
    id: number;
    name: string;
    slug: string;
    templates_count: number;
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
            aria-current={active ? 'page' : undefined}
            className={cn(
                'rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150',
                active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background text-foreground hover:border-primary/40',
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
    templates: TemplateCardData[];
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

                {templates.length === 0 ? (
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
                        {templates.map((template) => (
                            <TemplateCard
                                key={template.id}
                                template={template}
                            />
                        ))}
                    </div>
                )}
            </Section>
        </>
    );
}
