import { Head, Link } from "@inertiajs/react";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import TemplateController from "@/actions/App/Http/Controllers/Admin/TemplateController";
import ConfirmDelete from "@/components/confirm-delete";
import Heading from "@/components/heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import admin from "@/routes/admin";

type TemplateRow = {
    id: number;
    name: string;
    slug: string;
    category: string;
    is_visible: boolean;
    is_featured: boolean;
    preview_url: string | null;
    demo_url: string;
};

export default function TemplatesIndex({
    templates,
}: {
    templates: TemplateRow[];
}) {
    return (
        <>
            <Head title="Template" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Template"
                        description="Demo yang tampil di katalog."
                    />
                    <Button asChild>
                        <Link href={TemplateController.create()}>
                            <Plus /> Tambah template
                        </Link>
                    </Button>
                </div>

                {templates.length === 0 ? (
                    <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                        Belum ada template. Tekan Tambah template untuk
                        mengunggah demo pertama.
                    </p>
                ) : (
                    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {templates.map((template) => (
                            <li
                                key={template.id}
                                className="flex flex-col overflow-hidden rounded-2xl border bg-card"
                            >
                                {template.preview_url ? (
                                    <img
                                        src={template.preview_url}
                                        alt={`Pratinjau ${template.name}`}
                                        className="aspect-[1200/750] w-full object-cover"
                                    />
                                ) : (
                                    <div className="aspect-[1200/750] bg-muted" />
                                )}
                                <div className="flex flex-1 flex-col gap-3 p-4">
                                    <div>
                                        <h3 className="text-base">
                                            {template.name}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            {template.category} ·{" "}
                                            {template.slug}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <Badge
                                            variant={
                                                template.is_visible
                                                    ? "outline"
                                                    : "secondary"
                                            }
                                        >
                                            {template.is_visible
                                                ? "Tampil"
                                                : "Disembunyikan"}
                                        </Badge>
                                        {template.is_featured && (
                                            <Badge variant="outline">
                                                Unggulan
                                            </Badge>
                                        )}
                                    </div>
                                    <div className="mt-auto flex flex-wrap gap-2">
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                        >
                                            <a
                                                href={template.demo_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <ExternalLink /> Lihat
                                            </a>
                                        </Button>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                        >
                                            <Link
                                                href={TemplateController.edit(
                                                    template.id,
                                                )}
                                            >
                                                <Pencil /> Ubah
                                            </Link>
                                        </Button>
                                        <ConfirmDelete
                                            action={TemplateController.destroy(
                                                template.id,
                                            )}
                                            itemName={template.name}
                                        />
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

TemplatesIndex.layout = {
    breadcrumbs: [{ title: "Template", href: admin.templates.index() }],
};
