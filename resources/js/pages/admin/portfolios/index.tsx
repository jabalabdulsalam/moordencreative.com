import { Head, Link } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus } from 'lucide-react';
import PortfolioController from '@/actions/App/Http/Controllers/Admin/PortfolioController';
import ConfirmDelete from '@/components/confirm-delete';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import admin from '@/routes/admin';
import type { IndustryData, PortfolioData } from '@/types/public';

type Row = PortfolioData & { has_consent: boolean; is_visible: boolean };

export default function PortfoliosIndex({
    portfolios,
    industries,
}: {
    portfolios: Row[];
    industries: Record<string, IndustryData>;
}) {
    return (
        <>
            <Head title="Portofolio" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Portofolio"
                        description="Website klien yang tampil di halaman Portofolio. Hanya website yang diizinkan klien yang bisa ditampilkan."
                    />
                    <Button asChild>
                        <Link href={PortfolioController.create()}>
                            <Plus /> Tambah website
                        </Link>
                    </Button>
                </div>
                {portfolios.length === 0 ? (
                    <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                        Belum ada website di portofolio.
                    </p>
                ) : (
                    <ul className="divide-y rounded-xl border bg-card">
                        {portfolios.map((p) => (
                            <li
                                key={p.id}
                                className="flex flex-wrap items-center gap-4 p-4"
                            >
                                <div className="aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                                    {p.screenshot_url && (
                                        <img
                                            src={p.screenshot_url}
                                            alt=""
                                            className="size-full object-cover object-top"
                                        />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold">
                                        {p.name}
                                        <span className="font-normal text-muted-foreground">
                                            {' '}
                                            ·{' '}
                                            {(p.industry &&
                                                industries[p.industry]?.name) ??
                                                'Lainnya'}
                                        </span>
                                    </p>
                                    <a
                                        href={p.website_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
                                    >
                                        {p.website_label}{' '}
                                        <ExternalLink className="size-3" />
                                    </a>
                                </div>
                                <div className="flex gap-2">
                                    <Badge
                                        variant={
                                            p.is_visible && p.has_consent
                                                ? 'outline'
                                                : 'secondary'
                                        }
                                    >
                                        {p.is_visible && p.has_consent
                                            ? 'Tampil'
                                            : 'Disembunyikan'}
                                    </Badge>
                                    {!p.has_consent && (
                                        <Badge variant="outline">
                                            Belum ada izin
                                        </Badge>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Button asChild variant="outline" size="sm">
                                        <Link
                                            href={PortfolioController.edit(
                                                p.id,
                                            )}
                                        >
                                            <Pencil /> Ubah
                                        </Link>
                                    </Button>
                                    <ConfirmDelete
                                        action={PortfolioController.destroy(
                                            p.id,
                                        )}
                                        itemName={`portofolio ${p.name}`}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

PortfoliosIndex.layout = {
    breadcrumbs: [{ title: 'Portofolio', href: admin.portfolios.index() }],
};
