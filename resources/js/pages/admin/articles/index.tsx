import { Head, Link } from "@inertiajs/react";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import ArticleController from "@/actions/App/Http/Controllers/Admin/ArticleController";
import ConfirmDelete from "@/components/confirm-delete";
import Heading from "@/components/heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
                {articles.length === 0 ? (
                    <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                        Belum ada artikel.
                    </p>
                ) : (
                    <ul className="divide-y rounded-xl border bg-card">
                        {articles.map((a) => (
                            <li
                                key={a.id}
                                className="flex flex-wrap items-center gap-4 p-4"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold">{a.title}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {a.category ?? "Tanpa kategori"} ·{" "}
                                        {a.published_at
                                            ? formatDate(a.published_at)
                                            : "Belum dijadwalkan"}
                                    </p>
                                </div>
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
                                <div className="flex gap-2">
                                    {a.status === "terbit" && (
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                        >
                                            <a
                                                href={journal.show(a.slug).url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <ExternalLink /> Lihat
                                            </a>
                                        </Button>
                                    )}
                                    <Button asChild variant="outline" size="sm">
                                        <Link
                                            href={ArticleController.edit(a.id)}
                                        >
                                            <Pencil /> Ubah
                                        </Link>
                                    </Button>
                                    <ConfirmDelete
                                        action={ArticleController.destroy(a.id)}
                                        itemName={a.title}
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

ArticlesIndex.layout = {
    breadcrumbs: [{ title: "Jurnal", href: admin.articles.index() }],
};
