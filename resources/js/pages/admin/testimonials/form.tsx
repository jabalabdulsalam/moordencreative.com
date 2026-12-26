import { Form, Head } from "@inertiajs/react";
import TestimonialController from "@/actions/App/Http/Controllers/Admin/TestimonialController";
import Heading from "@/components/heading";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import admin from "@/routes/admin";
import type { IndustryData, TestimonialData } from "@/types/public";

type FormData = TestimonialData & {
    has_consent: boolean;
    is_visible: boolean;
    sort_order: number;
};

const fieldClass =
    "rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

export default function TestimonialForm({
    testimonial,
    industries,
}: {
    testimonial: FormData | null;
    industries: Record<string, IndustryData>;
}) {
    const action = testimonial
        ? TestimonialController.update.form(testimonial.id)
        : TestimonialController.store.form();

    return (
        <>
            <Head title={testimonial ? "Ubah testimoni" : "Tambah testimoni"} />
            <div className="flex max-w-2xl flex-col gap-6 p-6 lg:p-8">
                <Heading
                    title={
                        testimonial
                            ? `Ubah testimoni ${testimonial.client_name}`
                            : "Tambah testimoni"
                    }
                    description="Pastikan klien sudah mengizinkan nama, kutipan, dan websitenya ditampilkan."
                />
                <Form {...action} className="flex flex-col gap-5">
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="client_name">
                                        Nama klien
                                    </Label>
                                    <Input
                                        id="client_name"
                                        name="client_name"
                                        defaultValue={testimonial?.client_name}
                                        required
                                    />
                                    <InputError message={errors.client_name} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="business_name">
                                        Nama usaha (opsional)
                                    </Label>
                                    <Input
                                        id="business_name"
                                        name="business_name"
                                        defaultValue={
                                            testimonial?.business_name ?? ""
                                        }
                                    />
                                </div>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="website_url">
                                    Alamat website yang dikerjakan
                                </Label>
                                <Input
                                    id="website_url"
                                    name="website_url"
                                    type="url"
                                    placeholder="https://"
                                    defaultValue={testimonial?.website_url}
                                    required
                                />
                                <InputError message={errors.website_url} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="industry">
                                    Bidang usaha (untuk pengelompokan di
                                    Portofolio)
                                </Label>
                                <select
                                    id="industry"
                                    name="industry"
                                    defaultValue={testimonial?.industry ?? ""}
                                    className={`${fieldClass} h-9`}
                                >
                                    <option value="">Lainnya</option>
                                    {Object.entries(industries).map(
                                        ([slug, industry]) => (
                                            <option key={slug} value={slug}>
                                                {industry.name}
                                            </option>
                                        ),
                                    )}
                                </select>
                                <InputError message={errors.industry} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="description">
                                    Deskripsi website (opsional, tampil di
                                    Portofolio)
                                </Label>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows={2}
                                    maxLength={300}
                                    placeholder="Profil toko kue dengan katalog produk dan peta lokasi."
                                    defaultValue={
                                        testimonial?.description ?? ""
                                    }
                                    className={fieldClass}
                                />
                                <InputError message={errors.description} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="quote">Kutipan testimoni</Label>
                                <textarea
                                    id="quote"
                                    name="quote"
                                    rows={4}
                                    defaultValue={testimonial?.quote ?? ""}
                                    className={fieldClass}
                                />
                                <InputError message={errors.quote} />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="rating">
                                        Rating dari klien (opsional)
                                    </Label>
                                    <select
                                        id="rating"
                                        name="rating"
                                        defaultValue={testimonial?.rating ?? ""}
                                        className={`${fieldClass} h-9`}
                                    >
                                        <option value="">Tanpa rating</option>
                                        {[5, 4, 3, 2, 1].map((r) => (
                                            <option key={r} value={r}>
                                                {r} bintang
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="sort_order">
                                        Urutan tampil
                                    </Label>
                                    <Input
                                        id="sort_order"
                                        name="sort_order"
                                        type="number"
                                        min={0}
                                        defaultValue={
                                            testimonial?.sort_order ?? 0
                                        }
                                    />
                                </div>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="photo">
                                    Foto klien (opsional, maks. 300 KB)
                                </Label>
                                <Input
                                    id="photo"
                                    name="photo"
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                />
                                <InputError message={errors.photo} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="screenshot">
                                    Tangkapan layar website (opsional, maks. 600
                                    KB)
                                </Label>
                                <Input
                                    id="screenshot"
                                    name="screenshot"
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                />
                                <InputError message={errors.screenshot} />
                            </div>
                            <div className="flex items-start gap-2">
                                <Checkbox
                                    id="has_consent"
                                    name="has_consent"
                                    value="1"
                                    defaultChecked={testimonial?.has_consent}
                                    className="mt-0.5"
                                />
                                <Label
                                    htmlFor="has_consent"
                                    className="leading-snug font-normal"
                                >
                                    Klien sudah mengizinkan testimoni ini
                                    ditampilkan di situs
                                </Label>
                            </div>
                            <InputError message={errors.has_consent} />
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="is_visible"
                                    name="is_visible"
                                    value="1"
                                    defaultChecked={
                                        testimonial?.is_visible ?? true
                                    }
                                />
                                <Label htmlFor="is_visible">
                                    Tampilkan di beranda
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

TestimonialForm.layout = {
    breadcrumbs: [
        { title: "Suara Pengguna", href: admin.testimonials.index() },
    ],
};
