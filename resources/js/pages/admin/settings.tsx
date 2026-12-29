import { Form, Head } from '@inertiajs/react';
import FaqController from '@/actions/App/Http/Controllers/Admin/FaqController';
import SettingController from '@/actions/App/Http/Controllers/Admin/SettingController';
import ConfirmDelete from '@/components/confirm-delete';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import admin from '@/routes/admin';

type Faq = { id: number; question: string; answer: string; sort_order: number };

const textareaClass =
    'rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

function FaqFields({
    faq,
    errors,
}: {
    faq?: Faq;
    errors: Record<string, string | undefined>;
}) {
    const id = faq?.id ?? 'new';

    return (
        <>
            <div className="grid gap-1.5">
                <Label htmlFor={`question-${id}`}>Pertanyaan</Label>
                <Input
                    id={`question-${id}`}
                    name="question"
                    defaultValue={faq?.question}
                    required
                />
                <InputError message={errors.question} />
            </div>
            <div className="grid gap-1.5">
                <Label htmlFor={`answer-${id}`}>Jawaban</Label>
                <textarea
                    id={`answer-${id}`}
                    name="answer"
                    rows={3}
                    defaultValue={faq?.answer}
                    required
                    className={textareaClass}
                />
                <InputError message={errors.answer} />
            </div>
            <div className="grid w-32 gap-1.5">
                <Label htmlFor={`sort-${id}`}>Urutan</Label>
                <Input
                    id={`sort-${id}`}
                    name="sort_order"
                    type="number"
                    min={0}
                    defaultValue={faq?.sort_order ?? 0}
                />
            </div>
        </>
    );
}

export default function Settings({
    settings,
    faqs,
}: {
    settings: {
        whatsapp: string | null;
        email: string | null;
        hours: string | null;
        address: string | null;
        notification_email: string | null;
        promo_text: string | null;
    };
    faqs: Faq[];
}) {
    return (
        <>
            <Head title="Pengaturan" />
            <div className="flex max-w-3xl flex-col gap-8 p-6 lg:p-8">
                <section className="flex flex-col gap-4">
                    <Heading
                        title="Pengaturan"
                        description="Kontak yang tampil di situs dan penerima email pesanan baru."
                    />
                    <Form
                        {...SettingController.update.form()}
                        options={{ preserveScroll: true }}
                        className="flex flex-col gap-4 rounded-2xl border bg-card p-5"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="whatsapp">
                                        Nomor WhatsApp
                                    </Label>
                                    <Input
                                        id="whatsapp"
                                        name="whatsapp"
                                        type="tel"
                                        defaultValue={settings.whatsapp ?? ''}
                                        placeholder="081234567890"
                                    />
                                    <InputError message={errors.whatsapp} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="contact_email">
                                        Email kontak (tampil di situs)
                                    </Label>
                                    <Input
                                        id="contact_email"
                                        name="contact_email"
                                        type="email"
                                        defaultValue={settings.email ?? ''}
                                    />
                                    <InputError
                                        message={errors.contact_email}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="notification_email">
                                        Email notifikasi pesanan baru
                                    </Label>
                                    <Input
                                        id="notification_email"
                                        name="notification_email"
                                        type="email"
                                        defaultValue={
                                            settings.notification_email ?? ''
                                        }
                                    />
                                    <InputError
                                        message={errors.notification_email}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="hours">Jam layanan</Label>
                                    <Input
                                        id="hours"
                                        name="hours"
                                        defaultValue={settings.hours ?? ''}
                                        placeholder="Senin–Jumat, 09.00–17.00 WIB"
                                    />
                                    <InputError message={errors.hours} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="address">
                                        Alamat perusahaan
                                    </Label>
                                    <textarea
                                        id="address"
                                        name="address"
                                        rows={2}
                                        defaultValue={settings.address ?? ''}
                                        maxLength={255}
                                        className="rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                                    />
                                    <InputError message={errors.address} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="promo_text">
                                        Teks promo (baris berjalan di atas
                                        situs)
                                    </Label>
                                    <Input
                                        id="promo_text"
                                        name="promo_text"
                                        defaultValue={settings.promo_text ?? ''}
                                        placeholder="Kosongkan jika tidak ada promo"
                                        maxLength={200}
                                    />
                                    <InputError message={errors.promo_text} />
                                </div>
                                <Button disabled={processing} className="w-fit">
                                    Simpan pengaturan
                                </Button>
                            </>
                        )}
                    </Form>
                </section>

                <section className="flex flex-col gap-4">
                    <Heading
                        title="FAQ"
                        description="Tampil di beranda (5 teratas) dan halaman FAQ."
                    />
                    <Form
                        {...FaqController.store.form()}
                        resetOnSuccess
                        options={{ preserveScroll: true }}
                        className="flex flex-col gap-4 rounded-2xl border bg-card p-5"
                    >
                        {({ processing, errors }) => (
                            <>
                                <h3 className="text-base">Tambah pertanyaan</h3>
                                <FaqFields errors={errors} />
                                <Button disabled={processing} className="w-fit">
                                    Tambah
                                </Button>
                            </>
                        )}
                    </Form>

                    {faqs.map((faq) => (
                        <div
                            key={faq.id}
                            className="flex flex-col gap-4 rounded-2xl border bg-card p-5"
                        >
                            <Form
                                {...FaqController.update.form(faq.id)}
                                options={{ preserveScroll: true }}
                                className="flex flex-col gap-4"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <FaqFields faq={faq} errors={errors} />
                                        <Button
                                            variant="outline"
                                            disabled={processing}
                                            className="w-fit"
                                        >
                                            Simpan
                                        </Button>
                                    </>
                                )}
                            </Form>
                            <div>
                                <ConfirmDelete
                                    action={FaqController.destroy(faq.id)}
                                    itemName="pertanyaan ini"
                                />
                            </div>
                        </div>
                    ))}
                </section>
            </div>
        </>
    );
}

Settings.layout = {
    breadcrumbs: [{ title: 'Pengaturan', href: admin.settings.edit() }],
};
