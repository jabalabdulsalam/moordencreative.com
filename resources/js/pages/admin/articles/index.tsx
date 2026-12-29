import { Head, Link } from "@inertiajs/react";
import { ExternalLink, Newspaper, Pencil, Plus } from "lucide-react";
import ArticleController from "@/actions/App/Http/Controllers/Admin/ArticleController";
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
import { formatDate } from "@/lib/format";
import admin from "@/routes/admin";
import journal from "@/routes/journal";
import type { ArticleData } from "@/types/public";

type Row = ArticleData & { status: "draf" | "terbit" | "terjadwal" };

export default function ArticlesIndex({ articles }: { articles: Row[] }) {
    return (
        <>
            <Head title="Jurnal" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Jurnal"
                        description="Artikel yang tampil di halaman Jurnal dan tiga terbaru di beranda."
                    />
                    <Button asChild>
                        <Link href={ArticleController.create()}>
                            <Plus /> Tulis artikel
                        </Link>
                    </Button>
                </div>
                <Panel
                    icon={Newspaper}
                    title="Semua artikel"
                    action={`${articles.length} artikel`}
                >
                    {articles.length === 0 ? (
                        <PanelEmpty>Belum ada artikel.</PanelEmpty>
                    ) : (
                        <Table className="min-w-[560px]">
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead>Judul</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="hidden text-right md:table-cell">
                                        Tanggal terbit
                                    </TableHead>
                                    <TableHead className="text-right">
                                        Aksi
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {articles.map((a) => (
                                    <TableRow key={a.id}>
                                        <TableCell className="max-w-0 min-w-48">
                                            <Link
                                                href={ArticleController.edit(
                                                    a.id,
                                                )}
                                                className="block truncate font-medium text-foreground hover:underline"
                                            >
                                                {a.title}
                                            </Link>
                                            <span className="block truncate text-xs text-muted-foreground">
                                                {a.category ?? "Tanpa kategori"}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    a.status === "terbit"
                                                        ? "outline"
                                                        : "secondary"
                                                }
                                                className="capitalize"
                                            >
                                                {a.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="hidden text-right text-muted-foreground tabular-nums md:table-cell">
                                            {a.published_at
                                                ? formatDate(a.published_at)
                                                : "Belum dijadwalkan"}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2 whitespace-nowrap">
                                                {a.status === "terbit" && (
                                                    <Button
                                                        asChild
                                                        variant="outline"
                                                        size="sm"
                                                    >
                                                        <a
                                                            href={
                                                                journal.show(
                                                                    a.slug,
                                                                ).url
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            <ExternalLink />{" "}
                                                            Lihat
                                                        </a>
                                                    </Button>
                                                )}
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    <Link
                                                        href={ArticleController.edit(
                                                            a.id,
                                                        )}
                                                    >
                                                        <Pencil /> Ubah
                                                    </Link>
                                                </Button>
                                                <ConfirmDelete
                                                    action={ArticleController.destroy(
                                                        a.id,
                                                    )}
                                                    itemName={a.title}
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

ArticlesIndex.layout = {
    breadcrumbs: [{ title: "Jurnal", href: admin.articles.index() }],
};
