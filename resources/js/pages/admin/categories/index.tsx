import { Form, Head, useForm } from '@inertiajs/react';
import { Tags } from 'lucide-react';
import CategoryController from '@/actions/App/Http/Controllers/Admin/CategoryController';
import ConfirmDelete from '@/components/confirm-delete';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Panel, PanelEmpty } from '@/components/panel';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import admin from '@/routes/admin';

type Category = {
    id: number;
    name: string;
    slug: string;
    templates_count: number;
};

// <form> tidak boleh langsung di dalam <tr>: form ada di sel Nama, kolom lain memakai atribut form.
function CategoryRow({ category }: { category: Category }) {
    const formId = `category-${category.id}`;
    const { data, setData, submit, processing, errors } = useForm({
        name: category.name,
        slug: category.slug,
    });

    return (
        <TableRow className="align-top">
            <TableCell>
                <form
                    id={formId}
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit(CategoryController.update(category.id), {
                            preserveScroll: true,
                        });
                    }}
                />
                <Input
                    form={formId}
                    id={`name-${category.id}`}
                    name="name"
                    aria-label={`Nama kategori ${category.name}`}
                    value={data.name}
                    onChange={(event) => setData('name', event.target.value)}
                    required
                />
                <InputError message={errors.name} />
            </TableCell>
            <TableCell>
                <Input
                    form={formId}
                    id={`slug-${category.id}`}
                    name="slug"
                    aria-label={`Slug kategori ${category.name}`}
                    value={data.slug}
                    onChange={(event) => setData('slug', event.target.value)}
                    required
                />
                <InputError message={errors.slug} />
            </TableCell>
            <TableCell className="text-right text-muted-foreground tabular-nums">
                {category.templates_count}
            </TableCell>
            <TableCell>
                <div className="flex items-center justify-end gap-2">
                    <Button
                        form={formId}
                        variant="outline"
                        disabled={processing}
                        aria-label={`Simpan ${category.name}`}
                    >
                        Simpan
                    </Button>
                    <ConfirmDelete
                        action={CategoryController.destroy(category.id)}
                        itemName={category.name}
                        description={
                            category.templates_count > 0
                                ? `Kategori masih dipakai ${category.templates_count} template dan tidak bisa dihapus. Pindahkan template dulu.`
                                : 'Kategori yang dihapus tidak bisa dikembalikan.'
                        }
                    />
                </div>
            </TableCell>
        </TableRow>
    );
}

export default function CategoriesIndex({
    categories,
}: {
    categories: Category[];
}) {
    return (
        <>
            <Head title="Kategori" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <Heading
                    title="Kategori"
                    description="Kategori dipakai untuk filter katalog template."
                />

                <Form
                    {...CategoryController.store.form()}
                    resetOnSuccess
                    options={{ preserveScroll: true }}
                    className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-1.5">
                                <Label htmlFor="new-name">Nama</Label>
                                <Input
                                    id="new-name"
                                    name="name"
                                    required
                                    placeholder="Klinik"
                                />
                                <InputError message={errors.name} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="new-slug">Slug</Label>
                                <Input
                                    id="new-slug"
                                    name="slug"
                                    required
                                    placeholder="klinik"
                                />
                                <InputError message={errors.slug} />
                            </div>
                            <Button disabled={processing}>
                                Tambah kategori
                            </Button>
                        </>
                    )}
                </Form>

                <Panel
                    icon={Tags}
                    title="Semua kategori"
                    action={`${categories.length} kategori`}
                >
                    {categories.length === 0 ? (
                        <PanelEmpty>Belum ada kategori.</PanelEmpty>
                    ) : (
                        <Table className="min-w-[40rem]">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nama</TableHead>
                                    <TableHead>Slug</TableHead>
                                    <TableHead className="text-right">
                                        Template
                                    </TableHead>
                                    <TableHead className="text-right">
                                        Aksi
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {categories.map((category) => (
                                    <CategoryRow
                                        key={category.id}
                                        category={category}
                                    />
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </Panel>
            </div>
        </>
    );
}

CategoriesIndex.layout = {
    breadcrumbs: [{ title: 'Kategori', href: admin.categories.index() }],
};
