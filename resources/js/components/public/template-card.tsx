import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
                <div className="mt-auto flex items-center justify-between gap-3">
                    <Link
                        href={catalog.show(template.slug)}
                        className="link-underline text-sm font-semibold text-foreground"
                    >
                        Lihat demo
                    </Link>
                    <Button asChild variant="outline">
                        <Link
                            href={order.create({
                                query: { template: template.slug },
                            })}
                        >
                            Pesan desain ini <ArrowRight />
                        </Link>
                    </Button>
                </div>
            </div>
        </article>
    );
}
