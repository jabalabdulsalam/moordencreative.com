import { Form } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import OrderController from '@/actions/App/Http/Controllers/OrderController';
import InputError from '@/components/input-error';
import PageMeta from '@/components/public/page-meta';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    formatPackagePrice,
    formatRupiah,
    packageSubscription,
} from '@/lib/format';
import type { PageMetaData } from '@/types/public';

type Option = { id: number; name: string };

const fieldClass =
    'w-full rounded-xl border border-input bg-background px-3 py-2 text-base shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none aria-invalid:border-destructive';

function Field({
    id,
    label,
    hint,
    error,
    optional,
    children,
}: {
    id: string;
    label: string;
    hint?: string;
    error?: string;
    optional?: boolean;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id} className="text-base text-foreground">
                {label}
                {optional && (
                    <span className="font-normal text-muted-foreground">
                        {' '}
                        (opsional)
                    </span>
                )}
            </Label>
            {hint && <p className="text-sm">{hint}</p>}
            {children}
            <InputError message={error} />
        </div>
    );
}

function Fieldset({
    legend,
    children,
}: {
    legend: string;
    children: ReactNode;
}) {
    return (
        <fieldset className="flex flex-col gap-5 rounded-2xl border bg-card p-5 md:p-6">
            <legend className="float-left mb-1 w-full font-heading text-lead font-semibold text-foreground">
                {legend}
            </legend>
            {children}
        </fieldset>
    );
}

const failedMessage =
    'Pesanan belum terkirim karena koneksi bermasalah. Isian Anda masih ada, silakan kirim ulang.';

export default function Order({
    meta,
    categories,
    templates,
    packages,
    pageOptions,
    defaults,
    startedAt,
}: {
    meta: PageMetaData;
    categories: Option[];
    templates: (Option & { category_id: number; preview_url: string | null })[];
    packages: (Option & {
        price: number | null;
        is_starting_price: boolean;
        renewal_fee: number | null;
        duration: string | null;
        revisions: number | null;
    })[];
    pageOptions: string[];
    defaults: {
        template_id: number | null;
        category_id: number | null;
        package_id: number | null;
        domain: string | null;
    };
    startedAt: string;
}) {
    const [categoryId, setCategoryId] = useState(
        defaults.category_id?.toString() ?? '',
    );
    const [templateId, setTemplateId] = useState(
        defaults.template_id?.toString() ?? '',
    );
    const [packageId, setPackageId] = useState(
        defaults.package_id?.toString() ?? '',
    );
    const pickedTemplate = templates.find(
        (t) => t.id.toString() === templateId,
    );
    const pickedPackage = packages.find((p) => p.id.toString() === packageId);
    const pickedSubscription = pickedPackage
        ? packageSubscription(pickedPackage)
        : null;

    return (
        <>
            <PageMeta meta={meta} />
            <div className="bg-surface">
                <div className="mx-auto grid max-w-300 items-start gap-8 px-4 py-12 md:py-16 lg:grid-cols-[1fr_22rem]">
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-2">
                            <h1>Formulir pesanan</h1>
                            <p>
                                Ceritakan usaha dan kebutuhan Anda. Formulir ini
                                tidak meminta kata sandi atau data pembayaran.
                            </p>
                        </div>

                        <Form
                            {...OrderController.store.form()}
                            className="flex flex-col gap-6"
                            onError={() => {
                                toast.error(
                                    'Periksa kembali isian yang ditandai.',
                                );
                                document
                                    .getElementById('order-form-top')
                                    ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            onNetworkError={() => {
                                toast.error(failedMessage);
                            }}
                            onHttpException={() => {
                                toast.error(failedMessage);

                                return false;
                            }}
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div
                                        id="order-form-top"
                                        aria-live="polite"
                                        className="scroll-mt-24"
                                    >
                                        {Object.keys(errors).length > 0 && (
                                            <p
                                                role="alert"
                                                className="rounded-lg border border-primary/40 bg-primary-soft p-4 font-semibold text-primary-hover"
                                            >
                                                {errors.form ??
                                                    'Ada isian yang perlu diperbaiki. Isian Anda tidak hilang.'}
                                            </p>
                                        )}
                                    </div>

                                    <input
                                        type="hidden"
                                        name="started_at"
                                        value={startedAt}
                                    />
                                    <div
                                        aria-hidden
                                        className="absolute -left-[9999px] h-px w-px overflow-hidden"
                                    >
                                        <label htmlFor="website">
                                            Jangan isi kolom ini
                                        </label>
                                        <input
                                            id="website"
                                            name="website"
                                            type="text"
                                            tabIndex={-1}
                                            autoComplete="off"
                                        />
                                    </div>

                                    <Fieldset legend="Data pemesan">
                                        <Field
                                            id="name"
                                            label="Nama pemesan"
                                            error={errors.name}
                                        >
                                            <Input
                                                id="name"
                                                name="name"
                                                required
                                                autoComplete="name"
                                                aria-invalid={!!errors.name}
                                            />
                                        </Field>
                                        <Field
                                            id="whatsapp"
                                            label="Nomor WhatsApp"
                                            hint="Contoh: 081234567890"
                                            error={errors.whatsapp}
                                        >
                                            <Input
                                                id="whatsapp"
                                                name="whatsapp"
                                                type="tel"
                                                inputMode="tel"
                                                required
                                                autoComplete="tel"
                                                aria-invalid={!!errors.whatsapp}
                                            />
                                        </Field>
                                        <Field
                                            id="email"
                                            label="Email"
                                            error={errors.email}
                                        >
                                            <Input
                                                id="email"
                                                name="email"
                                                type="email"
                                                required
                                                autoComplete="email"
                                                aria-invalid={!!errors.email}
                                            />
                                        </Field>
                                    </Fieldset>

                                    <Fieldset legend="Usaha dan desain">
                                        <Field
                                            id="business_name"
                                            label="Nama usaha atau lembaga"
                                            error={errors.business_name}
                                        >
                                            <Input
                                                id="business_name"
                                                name="business_name"
                                                required
                                                autoComplete="organization"
                                                aria-invalid={
                                                    !!errors.business_name
                                                }
                                            />
                                        </Field>
                                        <Field
                                            id="category_id"
                                            label="Kategori"
                                            error={errors.category_id}
                                        >
                                            <select
                                                id="category_id"
                                                name="category_id"
                                                required
                                                value={categoryId}
                                                onChange={(e) =>
                                                    setCategoryId(
                                                        e.target.value,
                                                    )
                                                }
                                                className={fieldClass}
                                                aria-invalid={
                                                    !!errors.category_id
                                                }
                                            >
                                                <option value="" disabled>
                                                    Pilih kategori
                                                </option>
                                                {categories.map((c) => (
                                                    <option
                                                        key={c.id}
                                                        value={c.id}
                                                    >
                                                        {c.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </Field>
                                        <Field
                                            id="template_id"
                                            label="Demo yang dipilih"
                                            error={errors.template_id}
                                        >
                                            <select
                                                id="template_id"
                                                name="template_id"
                                                value={templateId}
                                                onChange={(e) => {
                                                    setTemplateId(
                                                        e.target.value,
                                                    );
                                                    const picked =
                                                        templates.find(
                                                            (t) =>
                                                                t.id.toString() ===
                                                                e.target.value,
                                                        );
                                                    if (picked) {
                                                        setCategoryId(
                                                            picked.category_id.toString(),
                                                        );
                                                    }
                                                }}
                                                className={fieldClass}
                                                aria-invalid={
                                                    !!errors.template_id
                                                }
                                            >
                                                <option value="">
                                                    Belum memilih, bantu saya
                                                    memilih
                                                </option>
                                                {templates.map((t) => (
                                                    <option
                                                        key={t.id}
                                                        value={t.id}
                                                    >
                                                        {t.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </Field>
                                        {packages.length > 0 && (
                                            <Field
                                                id="package_id"
                                                label="Paket"
                                                optional
                                                error={errors.package_id}
                                            >
                                                <select
                                                    id="package_id"
                                                    name="package_id"
                                                    value={packageId}
                                                    onChange={(e) =>
                                                        setPackageId(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className={fieldClass}
                                                >
                                                    <option value="">
                                                        Belum memilih
                                                    </option>
                                                    {packages.map((p) => (
                                                        <option
                                                            key={p.id}
                                                            value={p.id}
                                                        >
                                                            {p.name} (
                                                            {formatPackagePrice(
                                                                p.price,
                                                                p.is_starting_price,
                                                            )}
                                                            )
                                                        </option>
                                                    ))}
                                                </select>
                                            </Field>
                                        )}
                                    </Fieldset>

                                    <Fieldset legend="Kebutuhan website">
                                        <Field
                                            id="business_profile"
                                            label="Profil singkat usaha dan target pengunjung"
                                            hint="Apa yang Anda jual atau kerjakan, dan siapa yang ingin Anda jangkau."
                                            error={errors.business_profile}
                                        >
                                            <textarea
                                                id="business_profile"
                                                name="business_profile"
                                                rows={4}
                                                required
                                                className={fieldClass}
                                                aria-invalid={
                                                    !!errors.business_profile
                                                }
                                            />
                                        </Field>
                                        <Field
                                            id="goals"
                                            label="Tujuan website"
                                            hint="Misalnya: agar calon pembeli mudah menghubungi Anda."
                                            error={errors.goals}
                                        >
                                            <textarea
                                                id="goals"
                                                name="goals"
                                                rows={3}
                                                required
                                                className={fieldClass}
                                                aria-invalid={!!errors.goals}
                                            />
                                        </Field>
                                        <div className="grid gap-2">
                                            <p
                                                id="pages-label"
                                                className="text-base font-medium text-foreground"
                                            >
                                                Halaman yang diinginkan
                                            </p>
                                            <div
                                                role="group"
                                                aria-labelledby="pages-label"
                                                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
                                            >
                                                {pageOptions.map((option) => (
                                                    <div
                                                        key={option}
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Checkbox
                                                            id={`page-${option}`}
                                                            name="pages[]"
                                                            value={option}
                                                        />
                                                        <Label
                                                            htmlFor={`page-${option}`}
                                                            className="font-normal"
                                                        >
                                                            {option}
                                                        </Label>
                                                    </div>
                                                ))}
                                            </div>
                                            <InputError
                                                message={
                                                    errors.pages ??
                                                    errors['pages.0']
                                                }
                                            />
                                        </div>
                                        <Field
                                            id="pages_note"
                                            label="Fitur atau halaman lain"
                                            optional
                                            error={errors.pages_note}
                                        >
                                            <textarea
                                                id="pages_note"
                                                name="pages_note"
                                                rows={2}
                                                className={fieldClass}
                                            />
                                        </Field>
                                    </Fieldset>

                                    <Fieldset legend="Tambahan">
                                        <Field
                                            id="domain"
                                            label="Nama domain yang diinginkan"
                                            optional
                                            hint="Contoh: pipajaya.com"
                                            error={errors.domain}
                                        >
                                            <Input
                                                id="domain"
                                                name="domain"
                                                defaultValue={
                                                    defaults.domain ?? ''
                                                }
                                            />
                                        </Field>
                                        <Field
                                            id="style_preferences"
                                            label="Warna atau contoh website yang Anda sukai"
                                            optional
                                            error={errors.style_preferences}
                                        >
                                            <textarea
                                                id="style_preferences"
                                                name="style_preferences"
                                                rows={2}
                                                className={fieldClass}
                                            />
                                        </Field>
                                        <Field
                                            id="materials_url"
                                            label="Tautan logo, foto, dan materi"
                                            optional
                                            hint="Misalnya folder Google Drive yang bisa dibuka siapa saja yang punya tautan."
                                            error={errors.materials_url}
                                        >
                                            <Input
                                                id="materials_url"
                                                name="materials_url"
                                                type="url"
                                                inputMode="url"
                                                placeholder="https://"
                                                aria-invalid={
                                                    !!errors.materials_url
                                                }
                                            />
                                        </Field>
                                        <Field
                                            id="timeline"
                                            label="Target waktu"
                                            optional
                                            hint="Contoh: sebelum akhir Januari"
                                            error={errors.timeline}
                                        >
                                            <Input
                                                id="timeline"
                                                name="timeline"
                                            />
                                        </Field>
                                        <Field
                                            id="notes"
                                            label="Catatan"
                                            optional
                                            error={errors.notes}
                                        >
                                            <textarea
                                                id="notes"
                                                name="notes"
                                                rows={3}
                                                className={fieldClass}
                                            />
                                        </Field>
                                    </Fieldset>

                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-start gap-3">
                                            <Checkbox
                                                id="consent"
                                                name="consent"
                                                value="1"
                                                required
                                                className="mt-1"
                                                aria-invalid={!!errors.consent}
                                            />
                                            <Label
                                                htmlFor="consent"
                                                className="leading-relaxed font-normal"
                                            >
                                                Saya setuju data di formulir ini
                                                dipakai Moorden Creative untuk
                                                menghubungi saya dan mengerjakan
                                                pesanan, dan tidak dibagikan ke
                                                pihak lain.
                                            </Label>
                                        </div>
                                        <InputError message={errors.consent} />
                                    </div>

                                    <Button
                                        size="lg"
                                        disabled={processing}
                                        className="w-full sm:w-fit"
                                    >
                                        {processing && <Spinner />}
                                        Kirim pesanan
                                    </Button>
                                </>
                            )}
                        </Form>
                    </div>

                    <aside className="flex flex-col gap-5 rounded-2xl border bg-card p-6 shadow-card lg:sticky lg:top-24">
                        <h2 className="text-lead">Ringkasan pesanan</h2>
                        {pickedTemplate?.preview_url && (
                            <img
                                src={pickedTemplate.preview_url}
                                alt={`Pratinjau ${pickedTemplate.name}`}
                                className="aspect-[1200/750] w-full rounded-lg border object-cover"
                            />
                        )}
                        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                            <dt>Demo</dt>
                            <dd className="text-right font-semibold text-foreground">
                                {pickedTemplate?.name ?? 'Belum memilih'}
                            </dd>
                            <dt>Paket</dt>
                            <dd className="text-right font-semibold text-foreground">
                                {pickedPackage?.name ?? 'Belum memilih'}
                            </dd>
                            {pickedPackage && (
                                <>
                                    {pickedPackage.duration && (
                                        <>
                                            <dt>Lama pengerjaan</dt>
                                            <dd className="text-right text-foreground">
                                                {pickedPackage.duration}
                                            </dd>
                                        </>
                                    )}
                                    {pickedPackage.revisions !== null && (
                                        <>
                                            <dt>Jatah revisi</dt>
                                            <dd className="text-right text-foreground">
                                                {pickedPackage.revisions}×
                                            </dd>
                                        </>
                                    )}
                                    {pickedSubscription && (
                                        <>
                                            <dt>Biaya pembuatan</dt>
                                            <dd className="text-right text-foreground">
                                                {formatRupiah(
                                                    pickedSubscription.setup,
                                                )}
                                            </dd>
                                            <dt>Langganan</dt>
                                            <dd className="text-right text-foreground">
                                                {formatRupiah(
                                                    pickedSubscription.monthly,
                                                )}{' '}
                                                / bulan, minimal 1 tahun
                                            </dd>
                                        </>
                                    )}
                                </>
                            )}
                        </dl>
                        <div className="flex items-baseline justify-between border-t pt-4">
                            <span className="font-semibold text-foreground">
                                {pickedSubscription
                                    ? 'Tahun pertama'
                                    : 'Harga paket'}
                            </span>
                            <span className="font-heading text-title font-medium text-foreground tabular-nums">
                                {pickedPackage
                                    ? formatPackagePrice(
                                          pickedPackage.price,
                                          pickedPackage.is_starting_price,
                                      )
                                    : '-'}
                            </span>
                        </div>
                        <div className="rounded-lg bg-surface p-4 text-sm">
                            <p className="font-semibold text-foreground">
                                Pembayaran
                            </p>
                            <p>
                                Transfer bank setelah detail dan harga akhir
                                disepakati lewat WhatsApp. Tidak ada pembayaran
                                di formulir ini.
                            </p>
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
}
