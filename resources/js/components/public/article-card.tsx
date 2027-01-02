import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { formatDate } from '@/lib/format';
import journal from '@/routes/journal';
import type { ArticleData } from '@/types/public';

export default function ArticleCard({ article }: { article: ArticleData }) {
    return (
        <Link
            href={journal.show(article.slug)}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-colors duration-200 hover:border-primary"
        >
            <div className="aspect-[1200/630] overflow-hidden bg-surface">
                {article.cover_url && (
                    <img
                        src={article.cover_url}
                        alt=""
                        loading="lazy"
                        width={1200}
                        height={630}
                        className="size-full object-cover"
                    />
                )}
            </div>
            <div className="flex flex-1 flex-col gap-3 p-6">
                {article.category && (
                    <span className="text-sm text-primary italic">
                        {article.category}
                    </span>
                )}
                <h3 className="line-clamp-3 text-lead leading-snug">
                    {article.title}
                </h3>
                <span className="mt-auto flex items-center justify-between pt-3 text-xs font-semibold tracking-[0.16em] text-subtle uppercase">
                    {article.published_at && formatDate(article.published_at)}
                    <span className="flex size-8 items-center justify-center rounded-full border text-foreground">
                        <ArrowUpRight className="size-4" aria-hidden />
                    </span>
                </span>
            </div>
        </Link>
    );
}
