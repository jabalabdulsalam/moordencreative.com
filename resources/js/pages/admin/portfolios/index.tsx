import { Head, Link } from "@inertiajs/react";
import { ExternalLink, FolderOpen, Pencil, Plus } from "lucide-react";
import PortfolioController from "@/actions/App/Http/Controllers/Admin/PortfolioController";
import ConfirmDelete from "@/components/confirm-delete";
import Heading from "@/components/heading";
import { Panel, PanelEmpty } from "@/components/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import admin from "@/routes/admin";
import type { IndustryData, PortfolioData } from "@/types/public";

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
                <Panel
                    icon={FolderOpen}
                    title="Semua website"
                    action={`${portfolios.length} website`}
                >
                    {portfolios.length === 0 ? (
                        <PanelEmpty>
                            Belum ada website di portofolio.
                        </PanelEmpty>
                    ) : (
                        <Table className="min-w-[560px]">
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead>Proyek</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Aksi
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {portfolios.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell className="max-w-0 min-w-56">
                                            <div className="flex items-center gap-3">
                                                <div className="aspect-video w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                                                    {p.screenshot_url && (
                                                        <img
                                                            src={
                                                                p.screenshot_url
                                                            }
                                                            alt=""
                                                            className="size-full object-cover object-top"
                                                        />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <Link
                                                        href={PortfolioController.edit(
                                                            p.id,
                                                        )}
                                                        className="block truncate font-medium text-foreground hover:underline"
                                                    >
                                                        {p.name}
                                                    </Link>
                                                    <span className="block truncate text-xs text-muted-foreground">
                                                        {(p.industry &&
                                                            industries[
                                                                p.industry
                                                            ]?.name) ??
                                                            "Lainnya"}
                                                    </span>
                                                    <a
                                                        href={p.website_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex max-w-full items-center gap-1 text-xs text-muted-foreground hover:underline"
                                                    >
                                                        <span className="truncate">
                                                            {p.website_label}
                                                        </span>
                                                        <ExternalLink className="size-3 shrink-0" />
                                                    </a>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-2">
                                                <Badge
                                                    variant={
                                                        p.is_visible &&
                                                        p.has_consent
                                                            ? "outline"
                                                            : "secondary"
                                                    }
                                                >
                                                    {p.is_visible &&
                                                    p.has_consent
                                                        ? "Tampil"
                                                        : "Disembunyikan"}
                                                </Badge>
                                                {!p.has_consent && (
                                                    <Badge variant="outline">
                                                        Belum ada izin
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2 whitespace-nowrap">
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="sm"
                                                >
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
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </Panel>
            </div>
        </>
    );
}

PortfoliosIndex.layout = {
    breadcrumbs: [{ title: "Portofolio", href: admin.portfolios.index() }],
};
