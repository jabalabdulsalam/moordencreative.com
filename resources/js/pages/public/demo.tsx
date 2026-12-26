import { Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import PageMeta from '@/components/public/page-meta';
import { Button } from '@/components/ui/button';
import catalog from '@/routes/catalog';
import order from '@/routes/order';
import type { PageMetaData, TemplateCardData } from '@/types/public';

export default function Demo({
    meta,
    template,
}: {
    meta: PageMetaData;
    template: TemplateCardData;
}) {
    return (
        <>
            <PageMeta meta={meta} />
            <div className="mx-auto flex max-w-300 flex-col gap-4 px-4 py-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-1">
                        <Link
                            href={catalog.index()}
                            className="flex w-fit items-center gap-1 text-sm font-semibold hover:text-foreground"
                        >
                            <ArrowLeft className="size-4" aria-hidden /> Kembali
                            ke katalog
                        </Link>
                        <h1 className="text-title">{template.name}</h1>
                        <p className="text-sm">
                            {template.category} · Nama dan data di demo ini
                            fiktif
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <a
                                href={template.demo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <ExternalLink /> Buka layar penuh
                            </a>
                        </Button>
                        <Button asChild>
                            <Link
                                href={order.create({
                                    query: { template: template.slug },
                                })}
                            >
                                Pesan desain ini
                            </Link>
                        </Button>
                    </div>
                </div>
                <iframe
                    src={template.demo_url}
                    title={`Demo ${template.name}`}
                    sandbox="allow-scripts allow-forms allow-popups"
                    className="h-[75vh] w-full rounded-2xl border bg-white"
                />
            </div>
        </>
    );
}
