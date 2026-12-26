import { Form, Head } from "@inertiajs/react";
import TemplateController from "@/actions/App/Http/Controllers/Admin/TemplateController";
import Heading from "@/components/heading";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import admin from "@/routes/admin";

type TemplateForm = {
    id: number;
    category_id: number;
    name: string;
    slug: string;
    description: string | null;
    is_visible: boolean;
    is_featured: boolean;
};

export default function TemplateFormPage({
    template,
    categories,
}: {
    template: TemplateForm | null;
    categories: { id: number; name: string }[];
}) {
    const action = template
        ? TemplateController.update.form(template.id)
        : TemplateController.store.form();

    return (
        <>
            <Head title={template ? "Ubah template" : "Tambah template"} />
            <div className="flex max-w-2xl flex-col gap-6 p-6 lg:p-8">
                <Heading
                    title={
                        template ? `Ubah ${template.name}` : "Tambah template"
                    }
                    description="ZIP hanya boleh berisi HTML, CSS, JavaScript, gambar, dan font, dengan index.html di folder utama."
                />

                <Form {...action} className="flex flex-col gap-5">
                    {({ processing, errors, progress }) => (
                        <>
                            <div className="grid gap-1.5">
                                <Label htmlFor="name">Nama</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    defaultValue={template?.name}
                                    required
                                    placeholder="Law Firm 01"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="slug">Slug</Label>
                                <Input
                                    id="slug"
                                    name="slug"
                                    defaultValue={template?.slug}
                                    required
                                    placeholder="lawfirm-01"
                                />
                                <p className="text-sm text-muted-foreground">
                                    Huruf kecil, angka, dan tanda hubung.
                                    Dipakai di alamat demo.
                                </p>
                                <InputError message={errors.slug} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="category_id">Kategori</Label>
                                <Select
                                    name="category_id"
                                    defaultValue={template?.category_id.toString()}
                                    required
                                >
                                    <SelectTrigger id="category_id">
                                        <SelectValue placeholder="Pilih kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem
                                                key={category.id}
                                                value={category.id.toString()}
                                            >
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.category_id} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="description">
                                    Deskripsi singkat (opsional)
                                </Label>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows={3}
                                    defaultValue={template?.description ?? ""}
                                    className="rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                                />
                                <InputError message={errors.description} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="preview">
                                    Gambar pratinjau{" "}
                                    {template &&
                                        "(kosongkan jika tidak diganti)"}
                                </Label>
                                <Input
                                    id="preview"
                                    name="preview"
                                    type="file"
                                    accept=".jpg,.jpeg,.webp"
                                    required={!template}
                                />
                                <p className="text-sm text-muted-foreground">
                                    JPG atau WebP, 1200 × 750 px, maksimal 200
                                    KB.
                                </p>
                                <InputError message={errors.preview} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="demo">
                                    ZIP demo{" "}
                                    {template &&
                                        "(kosongkan jika tidak diganti; ZIP baru menggantikan yang lama)"}
                                </Label>
                                <Input
                                    id="demo"
                                    name="demo"
                                    type="file"
                                    accept=".zip"
                                    required={!template}
                                />
                                <InputError message={errors.demo} />
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="is_visible"
                                    name="is_visible"
                                    value="1"
                                    defaultChecked={
                                        template?.is_visible ?? true
                                    }
                                />
                                <Label htmlFor="is_visible">
                                    Tampilkan di katalog
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="is_featured"
                                    name="is_featured"
                                    value="1"
                                    defaultChecked={template?.is_featured}
                                />
                                <Label htmlFor="is_featured">
                                    Jadikan template unggulan di beranda
                                </Label>
                            </div>

                            {progress && (
                                <progress
                                    value={progress.percentage}
                                    max="100"
                                    className="w-full"
                                />
                            )}

                            <div>
                                <Button disabled={processing}>Simpan</Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

TemplateFormPage.layout = {
    breadcrumbs: [{ title: "Template", href: admin.templates.index() }],
};
