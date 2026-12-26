import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import ArticleCard from '@/components/public/article-card';
import PageMeta from '@/components/public/page-meta';
import { formatDate } from '@/lib/format';
import journal from '@/routes/journal';
import type { ArticleData, PageMetaData } from '@/types/public';

/** Isi artikel ditulis teks biasa: paragraf dipisah baris kosong, baris berawalan "## " menjadi subjudul. */
function ArticleBody({ body }: { body: string }) {
    const blocks = body
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter(Boolean);

    return (
        <div className="flex flex-col gap-5 text-lead text-foreground/85">
            {blocks.map((block, index) =>
                block.startsWith('## ') ? (
                    <h2 key={index} className="mt-4 text-title">
                        {block.slice(3)}
                    </h2>
                ) : (
                    <p key={index} className="whitespace-pre-line">
                        {block}
                    </p>
                ),
            )}
        </div>
    );
}

export default function Article({
    meta,
    article,
    more,
}: {
    meta: PageMetaData;
    article: ArticleData & { body: string };
    more: ArticleData[];
}) {
    return (
        <>
            <PageMeta meta={meta} />
            <article className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12 md:py-16">
                <Link
                    href={journal.index()}
                    className="flex w-fit items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" aria-hidden /> Kembali ke
                    jurnal
                </Link>
                <div className="flex flex-col gap-3">
                    {article.category && (
                        <span className="text-sm text-primary italic">
                            {article.category}
                        </span>
                    )}
                    <h1 className="text-display">{article.title}</h1>
                    {article.published_at && (
                        <p className="text-sm font-semibold tracking-[0.16em] text-subtle uppercase">
                            {formatDate(article.published_at)}
                        </p>
                    )}
                </div>
                {article.cover_url && (
                    <img
                        src={article.cover_url}
                        alt=""
                        className="aspect-[1200/630] w-full rounded-2xl border object-cover"
                    />
                )}
                <ArticleBody body={article.body} />
            </article>

            {more.length > 0 && (
                <section className="border-t bg-surface py-16">
                    <div className="mx-auto flex max-w-300 flex-col gap-8 px-4">
                        <h2 className="text-title">Artikel lainnya</h2>
                        <div
                            data-reveal-stagger
                            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            {more.map((item) => (
                                <ArticleCard key={item.id} article={item} />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}
