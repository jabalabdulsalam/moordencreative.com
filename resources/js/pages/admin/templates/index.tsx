import { Head, Link } from '@inertiajs/react';
import { ExternalLink, LayoutTemplate, Pencil, Plus } from 'lucide-react';
import TemplateController from '@/actions/App/Http/Controllers/Admin/TemplateController';
import ConfirmDelete from '@/components/confirm-delete';
import Heading from '@/components/heading';
import { Panel, PanelEmpty } from '@/components/panel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import admin from '@/routes/admin';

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

                <Panel
                    icon={LayoutTemplate}
                    title="Semua template"
                    action={`${templates.length} template`}
                >
                    {templates.length === 0 ? (
                        <PanelEmpty>
                            Belum ada template. Tekan Tambah template untuk
                            mengunggah demo pertama.
                        </PanelEmpty>
                    ) : (
                        <Table className="min-w-[560px]">
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead>Template</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Aksi
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {templates.map((template) => (
                                    <TableRow key={template.id}>
                                        <TableCell className="max-w-0 min-w-56">
                                            <div className="flex items-center gap-3">
                                                <div className="aspect-video w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                                                    {template.preview_url && (
                                                        <img
                                                            src={
                                                                template.preview_url
                                                            }
                                                            alt={`Pratinjau ${template.name}`}
                                                            className="size-full object-cover object-top"
                                                        />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <Link
                                                        href={TemplateController.edit(
                                                            template.id,
                                                        )}
                                                        className="block truncate font-medium text-foreground hover:underline"
                                                    >
                                                        {template.name}
                                                    </Link>
                                                    <span className="block truncate text-xs text-muted-foreground">
                                                        {template.category} ·{' '}
                                                        {template.slug}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-2">
                                                <Badge
                                                    variant={
                                                        template.is_visible
                                                            ? 'outline'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {template.is_visible
                                                        ? 'Tampil'
                                                        : 'Disembunyikan'}
                                                </Badge>
                                                {template.is_featured && (
                                                    <Badge variant="outline">
                                                        Unggulan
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

TemplatesIndex.layout = {
    breadcrumbs: [{ title: 'Template', href: admin.templates.index() }],
};
