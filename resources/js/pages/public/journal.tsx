import { Link } from '@inertiajs/react';
import ArticleCard from '@/components/public/article-card';
import PageMeta from '@/components/public/page-meta';
import Section from '@/components/public/section';
import { cn } from '@/lib/utils';
import journal from '@/routes/journal';
import type { ArticleData, PageMetaData } from '@/types/public';

type Paginated<T> = {
    data: T[];
    prev_page_url: string | null;
    next_page_url: string | null;
    current_page: number;
    last_page: number;
};

export default function Journal({
    meta,
    categories,
    activeCategory,
    articles,
}: {
    meta: PageMetaData;
    categories: string[];
    activeCategory: string | null;
    articles: Paginated<ArticleData>;
}) {
    const isTutorial = activeCategory === 'Tutorial';

    return (
        <>
            <PageMeta meta={meta} />
            <Section
                heading="h1"
                label={isTutorial ? 'Tutorial' : 'Blog'}
                title={
                    isTutorial
                        ? 'Tutorial langkah demi langkah'
                        : 'Panduan praktis untuk usaha yang mulai berjualan online'
                }
                highlight={
                    isTutorial ? 'langkah demi langkah' : 'Panduan praktis'
                }
                intro={
                    isTutorial
                        ? 'Ikuti langkahnya satu per satu, mulai dari menyiapkan materi sampai mengelola website Anda.'
                        : 'Tips seputar website, domain, dan pemasaran online yang bisa langsung Anda terapkan.'
                }
            >
                {categories.length > 1 && (
                    <nav
                        aria-label="Kategori artikel"
                        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
                    >
                        {[null, ...categories].map((category) => (
                            <Link
                                key={category ?? 'semua'}
                                href={journal.index(
                                    category
                                        ? { query: { kategori: category } }
                                        : undefined,
                                )}
                                aria-current={
                                    activeCategory === category
                                        ? 'page'
                                        : undefined
                                }
                                className={cn(
                                    'rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150',
                                    activeCategory === category
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'bg-background text-foreground hover:border-primary/40',
                                )}
                            >
                                {category ?? 'Semua'}
                            </Link>
                        ))}
                    </nav>
                )}
                {articles.data.length === 0 ? (
                    <p className="rounded-2xl border bg-card p-6">
                        Artikel pertama sedang kami tulis.
                    </p>
                ) : (
                    <div
                        data-reveal-stagger
                        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {articles.data.map((article) => (
                            <ArticleCard key={article.id} article={article} />
                        ))}
                    </div>
                )}

                {articles.last_page > 1 && (
                    <nav
                        aria-label="Halaman artikel"
                        className="flex items-center justify-between gap-4"
                    >
                        {[
                            {
                                url: articles.prev_page_url,
                                label: '‹ Artikel lebih baru',
                            },
                            {
                                url: articles.next_page_url,
                                label: 'Artikel lebih lama ›',
                            },
                        ].map((link) => (
                            <Link
                                key={link.label}
                                href={link.url ?? '#'}
                                aria-disabled={!link.url}
                                className={cn(
                                    'rounded-full border px-5 py-2 text-sm font-semibold text-foreground',
                                    !link.url &&
                                        'pointer-events-none opacity-40',
                                )}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                )}
            </Section>
        </>
    );
}
