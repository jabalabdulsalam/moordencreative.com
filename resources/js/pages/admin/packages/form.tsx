import { Form, Head } from "@inertiajs/react";
import PackageController from "@/actions/App/Http/Controllers/Admin/PackageController";
import Heading from "@/components/heading";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import admin from "@/routes/admin";

type PackageForm = {
    id: number;
    name: string;
    tagline: string | null;
    slug: string;
    price: number | null;
    is_starting_price: boolean;
    features: string[];
    duration: string | null;
    revisions: number | null;
    renewal_fee: number | null;
    change_fee: number | null;
    is_visible: boolean;
    is_popular: boolean;
    sort_order: number;
};

const fields = [
    { name: "name", label: "Nama paket", placeholder: "Paket Dasar" },
    {
        name: "tagline",
        label: "Cocok untuk (satu kalimat, opsional)",
        placeholder: "Untuk usaha yang butuh profil resmi.",
        optional: true,
    },
    { name: "slug", label: "Slug", placeholder: "dasar" },
    {
        name: "price",
        label: "Total tahun pertama: setup + langganan 1 tahun (Rp, kosongkan jika konsultasi)",
        type: "number",
        optional: true,
    },
    {
        name: "duration",
        label: "Lama pengerjaan (opsional)",
        placeholder: "14 hari kerja",
        optional: true,
    },
    {
        name: "revisions",
        label: "Jatah revisi (opsional)",
        type: "number",
        optional: true,
    },
    {
        name: "renewal_fee",
        label: "Langganan per tahun (Rp, opsional). Situs menampilkannya per bulan, setup = total dikurangi langganan",
        type: "number",
        optional: true,
    },
    {
        name: "change_fee",
        label: "Biaya perubahan isi (Rp, opsional)",
        type: "number",
        optional: true,
    },
    { name: "sort_order", label: "Urutan tampil", type: "number" },
] as const;

export default function PackageFormPage({
    package: pkg,
}: {
    package: PackageForm | null;
}) {
    const action = pkg
        ? PackageController.update.form(pkg.id)
        : PackageController.store.form();

    return (
        <>
            <Head title={pkg ? "Ubah paket" : "Tambah paket"} />
            <div className="flex max-w-2xl flex-col gap-6 p-6 lg:p-8">
                <Heading title={pkg ? `Ubah ${pkg.name}` : "Tambah paket"} />

                <Form {...action} className="flex flex-col gap-5">
                    {({ processing, errors }) => (
                        <>
                            {fields.map((field) => (
                                <div key={field.name} className="grid gap-1.5">
                                    <Label htmlFor={field.name}>
                                        {field.label}
                                    </Label>
                                    <Input
                                        id={field.name}
                                        name={field.name}
                                        type={
                                            "type" in field
                                                ? field.type
                                                : "text"
                                        }
                                        min={"type" in field ? 0 : undefined}
                                        placeholder={
                                            "placeholder" in field
                                                ? field.placeholder
                                                : undefined
                                        }
                                        required={!("optional" in field)}
                                        defaultValue={
                                            pkg?.[field.name] ??
                                            (field.name === "sort_order"
                                                ? 0
                                                : undefined)
                                        }
                                    />
                                    <InputError message={errors[field.name]} />
                                </div>
                            ))}

                            <div className="grid gap-1.5">
                                <Label htmlFor="features">
                                    Isi paket (satu poin per baris)
                                </Label>
                                <textarea
                                    id="features"
                                    name="features"
                                    rows={6}
                                    required
                                    defaultValue={pkg?.features.join("\n")}
                                    className="rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                                />
                                <InputError message={errors.features} />
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="is_visible"
                                    name="is_visible"
                                    value="1"
                                    defaultChecked={pkg?.is_visible ?? true}
                                />
                                <Label htmlFor="is_visible">
                                    Tampilkan di situs
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="is_popular"
                                    name="is_popular"
                                    value="1"
                                    defaultChecked={pkg?.is_popular}
                                />
                                <Label htmlFor="is_popular">
                                    Tandai sebagai paket rekomendasi
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="is_starting_price"
                                    name="is_starting_price"
                                    value="1"
                                    defaultChecked={pkg?.is_starting_price}
                                />
                                <Label htmlFor="is_starting_price">
                                    Tampilkan harga sebagai "Mulai dari"
                                </Label>
                            </div>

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

PackageFormPage.layout = {
    breadcrumbs: [{ title: "Paket", href: admin.packages.index() }],
};
