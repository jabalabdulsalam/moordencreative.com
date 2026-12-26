import { Form, Head, Link, usePage } from "@inertiajs/react";
import { Pencil, Plus, Search, Upload, X } from "lucide-react";
import ClientController from "@/actions/App/Http/Controllers/Admin/ClientController";
import ExpiryDate from "@/components/expiry-date";
import Heading from "@/components/heading";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import admin from "@/routes/admin";

export type Website = {
    id: number;
    domain: string;
    package: string | null;
    domain_expires_at: string | null;
    hosting_expires_at: string | null;
};

type Client = {
    id: number;
    name: string;
    email: string | null;
    whatsapp: string | null;
    websites: Website[];
};

type ImportReport = {
    imported: number;
    errors: { line: number; message: string }[];
};

export default function ClientsIndex({
    clients,
    filters,
    columns,
    importReport,
}: {
    clients: Client[];
    filters: { q: string | null };
    columns: string[];
    importReport: ImportReport | null;
}) {
    const { errors } = usePage().props;

    return (
        <>
            <Head title="Klien" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 p-6 lg:p-8">
                <Collapsible
                    defaultOpen={Boolean(importReport || errors.file)}
                    className="flex flex-col gap-4"
                >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <Heading
                            title="Klien"
                            description="Klien dan website yang masa aktifnya dipantau."
                        />
                        <div className="flex flex-wrap gap-2">
                            <CollapsibleTrigger asChild>
                                <Button variant="outline">
                                    <Upload /> Impor CSV
                                </Button>
                            </CollapsibleTrigger>
                            <Button asChild>
                                <Link href={ClientController.create()}>
                                    <Plus /> Tambah klien
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <CollapsibleContent>
                        <Form
                            {...ClientController.import.form()}
                            resetOnSuccess
                            className="flex flex-col gap-3 rounded-xl border bg-card p-5"
                        >
                            {({ processing }) => (
                                <>
                                    <Label htmlFor="file">
                                        Impor klien lama dari CSV
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Baris pertama berisi kolom:{" "}
                                        <code>{columns.join(",")}</code>.
                                        Tanggal habis dipakai untuk domain dan
                                        hosting, format YYYY-MM-DD atau
                                        DD/MM/YYYY.
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        <Input
                                            id="file"
                                            name="file"
                                            type="file"
                                            accept=".csv,text/csv"
                                            required
                                            className="max-w-sm"
                                        />
                                        <Button disabled={processing}>
                                            <Upload /> Impor
                                        </Button>
                                    </div>
                                    <InputError message={errors.file} />
                                </>
                            )}
                        </Form>
                    </CollapsibleContent>
                </Collapsible>

                {importReport && (
                    <div
                        role="status"
                        className="flex flex-col gap-2 rounded-xl border bg-card p-4"
                    >
                        <p className="font-semibold">
                            {importReport.imported} baris berhasil diimpor.
                        </p>
                        {importReport.errors.length > 0 && (
                            <>
                                <p className="font-semibold text-primary-hover">
                                    {importReport.errors.length} baris ditolak:
                                </p>
                                <ul className="list-inside list-disc text-sm">
                                    {importReport.errors.map((error) => (
                                        <li key={error.line}>
                                            Baris {error.line}: {error.message}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>
                )}

                <Form
                    {...admin.clients.index.form()}
                    className="flex flex-wrap items-center gap-2"
                >
                    <Input
                        name="q"
                        type="search"
                        defaultValue={filters.q ?? ""}
                        placeholder="Cari nama, email, atau domain"
                        aria-label="Cari klien"
                        className="max-w-md"
                    />
                    <Button variant="outline">
                        <Search /> Cari
                    </Button>
                    {filters.q && (
                        <Link
                            href={admin.clients.index()}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <X className="size-4" /> Hapus pencarian
                        </Link>
                    )}
                </Form>

                {clients.length === 0 ? (
                    <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                        {filters.q
                            ? `Tidak ada klien yang cocok dengan "${filters.q}".`
                            : "Belum ada klien."}
                    </p>
                ) : (
                    <ul className="divide-y rounded-xl border bg-card">
                        {clients.map((client) => (
                            <li
                                key={client.id}
                                className="flex flex-wrap items-start justify-between gap-3 p-4"
                            >
                                <div className="flex flex-col gap-1">
                                    <span className="font-semibold text-foreground">
                                        {client.name}
                                    </span>
                                    {(client.email || client.whatsapp) && (
                                        <span className="text-sm text-muted-foreground">
                                            {[
                                                client.email,
                                                client.whatsapp &&
                                                    `+${client.whatsapp}`,
                                            ]
                                                .filter(Boolean)
                                                .join(" · ")}
                                        </span>
                                    )}
                                    {client.websites.map((website) => (
                                        <div
                                            key={website.id}
                                            className="mt-1 flex flex-col gap-0.5"
                                        >
                                            <span className="text-sm font-semibold">
                                                {website.domain}
                                                {website.package && (
                                                    <span className="font-normal text-muted-foreground">
                                                        {" "}
                                                        · {website.package}
                                                    </span>
                                                )}
                                            </span>
                                            <ExpiryDate
                                                label="Domain"
                                                date={website.domain_expires_at}
                                            />
                                            <ExpiryDate
                                                label="Hosting"
                                                date={
                                                    website.hosting_expires_at
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>
                                <Button asChild variant="outline" size="sm">
                                    <Link
                                        href={ClientController.edit(client.id)}
                                    >
                                        <Pencil /> Ubah
                                    </Link>
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

ClientsIndex.layout = {
    breadcrumbs: [{ title: "Klien", href: admin.clients.index() }],
};
