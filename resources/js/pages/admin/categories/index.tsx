import { Form, Head } from "@inertiajs/react";
import CategoryController from "@/actions/App/Http/Controllers/Admin/CategoryController";
import Heading from "@/components/heading";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import admin from "@/routes/admin";

type Category = {
    id: number;
    name: string;
    slug: string;
    templates_count: number;
};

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

                <ul className="divide-y rounded-xl border bg-card">
                    {categories.map((category) => (
                        <li key={category.id} className="p-4">
                            <Form
                                {...CategoryController.update.form(category.id)}
                                options={{ preserveScroll: true }}
                                className="flex flex-wrap items-end gap-3"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-1.5">
                                            <Label
                                                htmlFor={`name-${category.id}`}
                                            >
                                                Nama
                                            </Label>
                                            <Input
                                                id={`name-${category.id}`}
                                                name="name"
                                                defaultValue={category.name}
                                                required
                                            />
                                            <InputError message={errors.name} />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label
                                                htmlFor={`slug-${category.id}`}
                                            >
                                                Slug
                                            </Label>
                                            <Input
                                                id={`slug-${category.id}`}
                                                name="slug"
                                                defaultValue={category.slug}
                                                required
                                            />
                                            <InputError message={errors.slug} />
                                        </div>
                                        <Button
                                            variant="outline"
                                            disabled={processing}
                                        >
                                            Simpan
                                        </Button>
                                        <span className="text-sm text-muted-foreground">
                                            {category.templates_count} template
                                        </span>
                                    </>
                                )}
                            </Form>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}

CategoriesIndex.layout = {
    breadcrumbs: [{ title: "Kategori", href: admin.categories.index() }],
};
