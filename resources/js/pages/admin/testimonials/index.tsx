import { Head, Link } from "@inertiajs/react";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import TestimonialController from "@/actions/App/Http/Controllers/Admin/TestimonialController";
import ConfirmDelete from "@/components/confirm-delete";
import Heading from "@/components/heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
                {testimonials.length === 0 ? (
                    <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                        Belum ada testimoni. Bagian Suara Pengguna di beranda
                        disembunyikan sampai ada testimoni yang tampil.
                    </p>
                ) : (
                    <ul className="divide-y rounded-xl border bg-card">
                        {testimonials.map((t) => (
                            <li
                                key={t.id}
                                className="flex flex-wrap items-center gap-4 p-4"
                            >
                                <div className="aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                                    {t.screenshot_url && (
                                        <img
                                            src={t.screenshot_url}
                                            alt=""
                                            className="size-full object-cover object-top"
                                        />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold">
                                        {t.client_name}
                                        {t.business_name && (
                                            <span className="font-normal text-muted-foreground">
                                                {" "}
                                                · {t.business_name}
                                            </span>
                                        )}
                                    </p>
                                    <a
                                        href={t.website_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
                                    >
                                        {t.website_label}{" "}
                                        <ExternalLink className="size-3" />
                                    </a>
                                    {t.quote && (
                                        <p className="mt-1 line-clamp-1 text-sm text-muted-foreground italic">
                                            “{t.quote}”
                                        </p>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Badge
                                        variant={
                                            t.is_visible && t.has_consent
                                                ? "outline"
                                                : "secondary"
                                        }
                                    >
                                        {t.is_visible && t.has_consent
                                            ? "Tampil"
                                            : "Disembunyikan"}
                                    </Badge>
                                    {!t.has_consent && (
                                        <Badge variant="outline">
                                            Belum ada izin
                                        </Badge>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Button asChild variant="outline" size="sm">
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
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

TestimonialsIndex.layout = {
    breadcrumbs: [
        { title: "Suara Pengguna", href: admin.testimonials.index() },
    ],
};
