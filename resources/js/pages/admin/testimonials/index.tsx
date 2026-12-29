import { Head, Link } from "@inertiajs/react";
import { ExternalLink, MessageSquareQuote, Pencil, Plus } from "lucide-react";
import TestimonialController from "@/actions/App/Http/Controllers/Admin/TestimonialController";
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
import type { TestimonialData } from "@/types/public";

type Row = TestimonialData & { has_consent: boolean; is_visible: boolean };

export default function TestimonialsIndex({
    testimonials,
}: {
    testimonials: Row[];
}) {
    return (
        <>
            <Head title="Suara Pengguna" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Suara Pengguna"
                        description="Testimoni klien yang tampil di beranda. Hanya testimoni yang diizinkan klien yang bisa ditampilkan."
                    />
                    <Button asChild>
                        <Link href={TestimonialController.create()}>
                            <Plus /> Tambah testimoni
                        </Link>
                    </Button>
                </div>
                <Panel
                    icon={MessageSquareQuote}
                    title="Semua testimoni"
                    action={`${testimonials.length} testimoni`}
                >
                    {testimonials.length === 0 ? (
                        <PanelEmpty>
                            Belum ada testimoni. Bagian Suara Pengguna di
                            beranda disembunyikan sampai ada testimoni yang
                            tampil.
                        </PanelEmpty>
                    ) : (
                        <Table className="min-w-[560px]">
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead>Pemberi</TableHead>
                                    <TableHead className="hidden md:table-cell">
                                        Kutipan
                                    </TableHead>
                                    <TableHead className="hidden text-right md:table-cell">
                                        Rating
                                    </TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Aksi
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {testimonials.map((t) => (
                                    <TableRow key={t.id}>
                                        <TableCell className="max-w-0 min-w-56">
                                            <div className="flex items-center gap-3">
                                                <div className="aspect-video w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                                                    {(t.photo_url ??
                                                        t.screenshot_url) && (
                                                        <img
                                                            src={
                                                                (t.photo_url ??
                                                                    t.screenshot_url)!
                                                            }
                                                            alt=""
                                                            className="size-full object-cover object-top"
                                                        />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <Link
                                                        href={TestimonialController.edit(
                                                            t.id,
                                                        )}
                                                        className="block truncate font-medium text-foreground hover:underline"
                                                    >
                                                        {t.client_name}
                                                    </Link>
                                                    {t.business_name && (
                                                        <span className="block truncate text-xs text-muted-foreground">
                                                            {t.business_name}
                                                        </span>
                                                    )}
                                                    <a
                                                        href={t.website_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex max-w-full items-center gap-1 text-xs text-muted-foreground hover:underline"
                                                    >
                                                        <span className="truncate">
                                                            {t.website_label}
                                                        </span>
                                                        <ExternalLink className="size-3 shrink-0" />
                                                    </a>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden max-w-xs text-muted-foreground md:table-cell">
                                            <p className="line-clamp-2">
                                                “{t.quote}”
                                            </p>
                                        </TableCell>
                                        <TableCell className="hidden text-right tabular-nums md:table-cell">
                                            {t.rating ?? "-"}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-2">
                                                <Badge
                                                    variant={
                                                        t.is_visible &&
                                                        t.has_consent
                                                            ? "outline"
                                                            : "secondary"
                                                    }
                                                >
                                                    {t.is_visible &&
                                                    t.has_consent
                                                        ? "Tampil"
                                                        : "Disembunyikan"}
                                                </Badge>
                                                {!t.has_consent && (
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
                                                        href={TestimonialController.edit(
                                                            t.id,
                                                        )}
                                                    >
                                                        <Pencil /> Ubah
                                                    </Link>
                                                </Button>
                                                <ConfirmDelete
                                                    action={TestimonialController.destroy(
                                                        t.id,
                                                    )}
                                                    itemName={`testimoni ${t.client_name}`}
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

TestimonialsIndex.layout = {
    breadcrumbs: [
        { title: "Suara Pengguna", href: admin.testimonials.index() },
    ],
};
