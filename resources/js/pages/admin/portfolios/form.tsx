import { Form, Head, Link, setLayoutProps } from '@inertiajs/react';
import PortfolioController from '@/actions/App/Http/Controllers/Admin/PortfolioController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import admin from '@/routes/admin';
import type { IndustryData, PortfolioData } from '@/types/public';

type FormData = PortfolioData & {
    has_consent: boolean;
    is_visible: boolean;
    sort_order: number;
};

const fieldClass =
    'rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

export default function PortfolioForm({
    portfolio,
    industries,
}: {
    portfolio: FormData | null;
    industries: Record<string, IndustryData>;
}) {
    const action = portfolio
        ? PortfolioController.update.form(portfolio.id)
        : PortfolioController.store.form();

    const title = portfolio ? 'Ubah portofolio' : 'Tambah website';

    setLayoutProps({
        breadcrumbs: [
            { title: 'Portofolio', href: admin.portfolios.index() },
            { title, href: admin.portfolios.index() },
        ],
    });

    return (
        <>
            <Head title={title} />
            <div className="flex max-w-2xl flex-col gap-6 p-6 lg:p-8">
                <Heading
                    title={
                        portfolio
                            ? `Ubah portofolio ${portfolio.name}`
                            : 'Tambah website ke portofolio'
                    }
                    description="Pastikan klien sudah mengizinkan websitenya ditampilkan."
                />
                <Form {...action} className="flex flex-col gap-5">
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-1.5">
                                <Label htmlFor="name">
                                    Nama klien atau usaha
                                </Label>
                                <Input
                                    id="name"
                                    name="name"
                                    defaultValue={portfolio?.name}
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="website_url">
                                    Alamat website
                                </Label>
                                <Input
                                    id="website_url"
                                    name="website_url"
                                    type="url"
                                    placeholder="https://"
                                    defaultValue={portfolio?.website_url}
                                    required
                                />
                                <InputError message={errors.website_url} />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="industry">
                                        Bidang usaha
                                    </Label>
                                    <select
                                        id="industry"
                                        name="industry"
                                        defaultValue={portfolio?.industry ?? ''}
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
                                    <Label htmlFor="sort_order">
                                        Urutan tampil
                                    </Label>
                                    <Input
                                        id="sort_order"
                                        name="sort_order"
                                        type="number"
                                        min={0}
                                        max={1000}
                                        defaultValue={
                                            portfolio?.sort_order ?? 0
                                        }
                                        aria-describedby="sort_order-hint"
                                    />
                                    <p
                                        id="sort_order-hint"
                                        className="text-sm text-muted-foreground"
                                    >
                                        0 sampai 1000; angka kecil tampil lebih
                                        dulu.
                                    </p>
                                    <InputError message={errors.sort_order} />
                                </div>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="description">
                                    Deskripsi website (opsional)
                                </Label>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows={2}
                                    maxLength={300}
                                    placeholder="Profil toko kue dengan katalog produk dan peta lokasi."
                                    defaultValue={portfolio?.description ?? ''}
                                    className={fieldClass}
                                />
                                <InputError message={errors.description} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="screenshot">
                                    Tangkapan layar website (opsional)
                                </Label>
                                {portfolio?.screenshot_url && (
                                    <img
                                        src={portfolio?.screenshot_url}
                                        alt="Tangkapan layar saat ini"
                                        className="h-24 w-auto rounded-lg border object-cover"
                                    />
                                )}
                                <Input
                                    id="screenshot"
                                    name="screenshot"
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                    aria-describedby="screenshot-hint"
                                />
                                <p
                                    id="screenshot-hint"
                                    className="text-sm text-muted-foreground"
                                >
                                    JPG, PNG, atau WebP, maksimal 600 KB.
                                    {portfolio?.screenshot_url &&
                                        ' Kosongkan jika tidak diganti.'}
                                </p>
                                <InputError message={errors.screenshot} />
                            </div>
                            <div className="flex items-start gap-2">
                                <Checkbox
                                    id="has_consent"
                                    name="has_consent"
                                    value="1"
                                    defaultChecked={portfolio?.has_consent}
                                    className="mt-0.5"
                                />
                                <Label
                                    htmlFor="has_consent"
                                    className="leading-snug font-normal"
                                >
                                    Klien sudah mengizinkan websitenya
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
                                        portfolio?.is_visible ?? true
                                    }
                                />
                                <Label htmlFor="is_visible">
                                    Tampilkan di halaman Portofolio
                                </Label>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Website baru tampil jika izin klien dicentang di
                                atas.
                            </p>
                            <InputError message={errors.is_visible} />
                            <div className="flex flex-wrap gap-2">
                                <Button disabled={processing}>
                                    {processing ? 'Menyimpan…' : 'Simpan'}
                                </Button>
                                <Button asChild variant="ghost">
                                    <Link href={admin.portfolios.index()}>
                                        Batal
                                    </Link>
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}
