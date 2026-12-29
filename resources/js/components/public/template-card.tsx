import { Link } from '@inertiajs/react';
import { ExternalLink, ShoppingCart } from 'lucide-react';
import catalog from '@/routes/catalog';
import order from '@/routes/order';
import type { TemplateCardData } from '@/types/public';

export default function TemplateCard({
    template,
}: {
    template: TemplateCardData;
}) {
    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-colors duration-200 hover:border-primary">
            <Link
                href={catalog.show(template.slug)}
                className="block bg-surface"
                tabIndex={-1}
                aria-hidden
            >
                {template.preview_url ? (
                    <img
                        src={template.preview_url}
                        alt=""
                        width={1200}
                        height={750}
                        loading="lazy"
                        className="aspect-[1200/750] w-full object-cover"
                    />
                ) : (
                    <div className="aspect-[1200/750]" />
                )}
            </Link>
            <div className="flex flex-1 flex-col gap-4 p-5">
                <div className="flex flex-col gap-1">
                    <p className="text-sm text-subtle">{template.category}</p>
                    <h3 className="text-lead">{template.name}</h3>
                    {template.description && (
                        <p className="line-clamp-2 text-sm">
                            {template.description}
                        </p>
                    )}
                </div>
                <div className="mt-auto flex items-center gap-2 pt-1">
                    <a
                        href={catalog.show.url(template.slug)}
                        target="_blank"
                        rel="noopener"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border bg-background px-4 py-2 text-sm font-semibold text-foreground transition-colors duration-150 hover:border-primary hover:text-primary"
                    >
                        <ExternalLink className="size-3.5" aria-hidden />
                        Lihat
                    </a>
                    <Link
                        href={order.create({
                            query: { template: template.slug },
                        })}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity duration-150 hover:opacity-90"
                    >
                        <ShoppingCart className="size-3.5" aria-hidden />
                        Beli
                    </Link>
                </div>
            </div>
        </article>
    );
}
