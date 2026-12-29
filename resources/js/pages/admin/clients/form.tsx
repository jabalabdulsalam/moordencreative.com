import { Form, Head, Link, setLayoutProps } from "@inertiajs/react";
import ClientController from "@/actions/App/Http/Controllers/Admin/ClientController";
import WebsiteController from "@/actions/App/Http/Controllers/Admin/WebsiteController";
import ConfirmDelete from "@/components/confirm-delete";
import ExpiryDate from "@/components/expiry-date";
import Heading from "@/components/heading";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import admin from "@/routes/admin";
import type { Website } from "./index";

type ClientForm = {
    id: number;
    name: string;
    email: string | null;
    whatsapp: string | null;
    notes: string | null;
    websites: Website[];
};

const textareaClass =
    "rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

function WebsiteFields({
    website,
    errors,
}: {
    website?: Website;
    errors: Record<string, string | undefined>;
}) {
    const id = website?.id ?? "new";

    return (
        <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
                <Label htmlFor={`domain-${id}`}>Alamat website</Label>
                <Input
                    id={`domain-${id}`}
                    name="domain"
                    defaultValue={website?.domain}
                    required
                    placeholder="contoh.com"
                />
                <InputError message={errors.domain} />
            </div>
            <div className="grid gap-1.5">
                <Label htmlFor={`package-${id}`}>Paket</Label>
                <Input
                    id={`package-${id}`}
                    name="package"
                    defaultValue={website?.package ?? ""}
                />
                <InputError message={errors.package} />
            </div>
            <div className="grid gap-1.5">
                <Label htmlFor={`domain-exp-${id}`}>Domain habis</Label>
                <Input
                    id={`domain-exp-${id}`}
                    name="domain_expires_at"
                    type="date"
                    defaultValue={
                        website?.domain_expires_at?.slice(0, 10) ?? ""
                    }
                />
                <InputError message={errors.domain_expires_at} />
            </div>
            <div className="grid gap-1.5">
                <Label htmlFor={`hosting-exp-${id}`}>Hosting habis</Label>
                <Input
                    id={`hosting-exp-${id}`}
                    name="hosting_expires_at"
                    type="date"
                    defaultValue={
                        website?.hosting_expires_at?.slice(0, 10) ?? ""
                    }
                />
                <InputError message={errors.hosting_expires_at} />
            </div>
        </div>
    );
}

export default function ClientFormPage({
    client,
}: {
    client: ClientForm | null;
}) {
    const action = client
        ? ClientController.update.form(client.id)
        : ClientController.store.form();

    const title = client ? client.name : "Tambah klien";

    setLayoutProps({
        breadcrumbs: [
            { title: "Klien", href: admin.clients.index() },
            { title, href: admin.clients.index() },
        ],
    });

    return (
        <>
            <Head title={title} />
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6 lg:p-8">
                <section className="flex flex-col gap-4">
                    <Heading title={client ? client.name : "Tambah klien"} />
                    <Form
                        {...action}
                        options={{ preserveScroll: true }}
                        className="flex flex-col gap-4 rounded-2xl border bg-card p-5"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="name">
                                        Nama klien atau usaha
                                    </Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        defaultValue={client?.name}
                                        required
                                    />
                                    <InputError message={errors.name} />
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="email">
                                            Email (untuk pengingat)
                                        </Label>
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            defaultValue={client?.email ?? ""}
                                        />
                                        <InputError message={errors.email} />
                                    </div>
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="whatsapp">
                                            WhatsApp
                                        </Label>
                                        <Input
                                            id="whatsapp"
                                            name="whatsapp"
                                            type="tel"
                                            defaultValue={
                                                client?.whatsapp ?? ""
                                            }
                                            aria-describedby="whatsapp-hint"
                                        />
                                        <p
                                            id="whatsapp-hint"
                                            className="text-sm text-muted-foreground"
                                        >
                                            Awali 62, tanpa spasi. Contoh:
                                            6281234567890. Awalan 0 diubah
                                            otomatis jadi 62.
                                        </p>
                                        <InputError message={errors.whatsapp} />
                                    </div>
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="notes">Catatan</Label>
                                    <textarea
                                        id="notes"
                                        name="notes"
                                        rows={3}
                                        defaultValue={client?.notes ?? ""}
                                        className={textareaClass}
                                    />
                                    <InputError message={errors.notes} />
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Button disabled={processing}>
                                        Simpan
                                    </Button>
                                    <Button asChild variant="ghost">
                                        <Link href={admin.clients.index()}>
                                            Batal
                                        </Link>
                                    </Button>
                                    {client && (
                                        <ConfirmDelete
                                            action={ClientController.destroy(
                                                client.id,
                                            )}
                                            itemName={client.name}
                                            description="Semua website milik klien ini ikut terhapus, termasuk data masa aktif domain dan hosting. Data yang dihapus tidak bisa dikembalikan."
                                        />
                                    )}
                                </div>
                            </>
                        )}
                    </Form>
                </section>

                {client && (
                    <section className="flex flex-col gap-4">
                        <Heading
                            title="Website"
                            description="Pengingat email dikirim 30 dan 7 hari sebelum domain atau hosting habis."
                        />
                        {client.websites.map((website) => (
                            <div
                                key={website.id}
                                className="flex flex-col gap-3 rounded-2xl border bg-card p-5"
                            >
                                <div className="flex flex-wrap gap-x-4 gap-y-1">
                                    <ExpiryDate
                                        label="Domain"
                                        date={website.domain_expires_at}
                                    />
                                    <ExpiryDate
                                        label="Hosting"
                                        date={website.hosting_expires_at}
                                    />
                                </div>
                                <Form
                                    {...WebsiteController.update.form(
                                        website.id,
                                    )}
                                    options={{ preserveScroll: true }}
                                    className="flex flex-col gap-3"
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <WebsiteFields
                                                website={website}
                                                errors={errors}
                                            />
                                            <Button
                                                variant="outline"
                                                disabled={processing}
                                                className="w-fit"
                                            >
                                                Simpan website
                                            </Button>
                                        </>
                                    )}
                                </Form>
                                <div>
                                    <ConfirmDelete
                                        action={WebsiteController.destroy(
                                            website.id,
                                        )}
                                        itemName={website.domain}
                                    />
                                </div>
                            </div>
                        ))}
                        <Form
                            {...WebsiteController.store.form(client.id)}
                            resetOnSuccess
                            options={{ preserveScroll: true }}
                            className="flex flex-col gap-3 rounded-2xl border border-dashed bg-card p-5"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <h3 className="text-base">
                                        Tambah website
                                    </h3>
                                    <WebsiteFields errors={errors} />
                                    <Button
                                        disabled={processing}
                                        className="w-fit"
                                    >
                                        Tambah website
                                    </Button>
                                </>
                            )}
                        </Form>
                    </section>
                )}
            </div>
        </>
    );
}
