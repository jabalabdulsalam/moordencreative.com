import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, Check, Printer } from "lucide-react";
import type { ReactNode } from "react";
import AdminOrderController from "@/actions/App/Http/Controllers/Admin/OrderController";
import AppLogoIcon from "@/components/app-logo-icon";
import { Button } from "@/components/ui/button";
import { formatDate, formatRupiah } from "@/lib/format";

type InvoicePackage = {
    name: string;
    tagline: string | null;
    features: string[];
    duration: string | null;
    revisions: number | null;
    renewal_fee: number | null;
    change_fee: number | null;
};

type InvoiceOrder = {
    id: number;
    number: string;
    name: string;
    whatsapp: string;
    email: string;
    business_name: string;
    package: InvoicePackage | null;
    agreed_price: number;
    down_payment: number | null;
    down_payment_paid_at: string | null;
    final_payment: number | null;
    final_payment_paid_at: string | null;
    remaining_balance: number;
    payment_status: string;
    created_at: string;
};

type Contact = {
    whatsapp: string | null;
    email: string | null;
    address: string | null;
};

const statusStyle: Record<string, string> = {
    lunas: "bg-light-green text-jade",
    "uang muka": "bg-light-yellow text-neutral-900",
    "belum bayar": "bg-primary-soft text-logo",
};

function Info({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="font-medium">{children}</p>
        </div>
    );
}

export default function OrderInvoice({
    order,
    contact,
    website,
}: {
    order: InvoiceOrder;
    contact: Contact;
    website: string | null;
}) {
    const payments = [
        ["Uang muka", order.down_payment, order.down_payment_paid_at],
        ["Pelunasan", order.final_payment, order.final_payment_paid_at],
    ] as const;
    const paid = payments.filter(([, amount]) => amount);
    const pkg = order.package;
    const terms = pkg
        ? [
              pkg.duration && ["Lama pengerjaan", pkg.duration],
              pkg.revisions !== null && ["Revisi", `${pkg.revisions} kali`],
              pkg.change_fee !== null && [
                  "Perubahan isi",
                  formatRupiah(pkg.change_fee),
              ],
              pkg.renewal_fee !== null && [
                  "Perpanjangan",
                  `${formatRupiah(pkg.renewal_fee)} / tahun`,
              ],
          ].filter((row) => !!row)
        : [];

    return (
        <div className="min-h-screen bg-muted py-6 print:bg-white print:py-0">
            <Head title={`Invoice ${order.number}`} />
            <style>{"@page { margin: 16mm }"}</style>
            <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 print:max-w-none print:px-0">
                <div className="flex justify-between gap-2 print:hidden">
                    <Button asChild variant="outline">
                        <Link href={AdminOrderController.show(order.id)}>
                            <ArrowLeft /> Kembali
                        </Link>
                    </Button>
                    <Button onClick={() => window.print()}>
                        <Printer /> Cetak / simpan PDF
                    </Button>
                </div>

                <article className="overflow-hidden rounded-2xl bg-card text-sm text-card-foreground shadow-sm [print-color-adjust:exact] print:rounded-none print:shadow-none">
                    <div className="h-2 bg-logo" />

                    <div className="flex flex-col gap-10 p-8 sm:p-10">
                        <header className="flex flex-wrap items-start justify-between gap-6">
                            <div className="flex items-center gap-3">
                                <AppLogoIcon className="size-12 text-logo" />
                                <div>
                                    <p className="font-heading text-lg font-semibold">
                                        Moorden Creative
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Jasa pembuatan website
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <h1 className="font-heading text-3xl font-semibold tracking-tight text-deep">
                                    INVOICE
                                </h1>
                                <p className="mt-1 text-muted-foreground">
                                    {order.number}
                                </p>
                            </div>
                        </header>

                        <section className="grid gap-8 sm:grid-cols-2">
                            <div className="flex flex-col gap-1">
                                <p className="text-sm font-semibold text-logo">
                                    Dari
                                </p>
                                <p className="font-semibold">
                                    Moorden Creative
                                </p>
                                {contact.address && (
                                    <p className="whitespace-pre-line text-muted-foreground">
                                        {contact.address}
                                    </p>
                                )}
                                {contact.whatsapp && <p>+{contact.whatsapp}</p>}
                                {contact.email && <p>{contact.email}</p>}
                                {website && <p>{website}</p>}
                            </div>
                            <div className="flex flex-col gap-1">
                                <p className="text-sm font-semibold text-logo">
                                    Ditagihkan kepada
                                </p>
                                <p className="font-semibold">
                                    {order.business_name}
                                </p>
                                <p>{order.name}</p>
                                <p>+{order.whatsapp}</p>
                                <p>{order.email}</p>
                            </div>
                        </section>

                        <section className="grid grid-cols-2 gap-4 rounded-xl bg-muted p-4 sm:grid-cols-3">
                            <Info label="Tanggal pesanan">
                                {formatDate(order.created_at)}
                            </Info>
                            <Info label="Paket">{pkg?.name ?? "-"}</Info>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Status
                                </p>
                                <span
                                    className={`mt-0.5 inline-block rounded-full px-2.5 py-0.5 text-sm font-semibold capitalize ${statusStyle[order.payment_status] ?? "bg-muted"}`}
                                >
                                    {order.payment_status}
                                </span>
                            </div>
                        </section>

                        <table className="w-full">
                            <thead>
                                <tr className="border-b-2 border-deep text-left text-sm text-muted-foreground">
                                    <th className="pb-2 font-medium">
                                        Keterangan
                                    </th>
                                    <th className="pb-2 text-right font-medium">
                                        Jumlah
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b print:break-inside-avoid">
                                    <td className="py-3">
                                        <p className="font-medium">
                                            Pembuatan website
                                        </p>
                                        {pkg && (
                                            <p className="text-sm text-muted-foreground">
                                                Paket {pkg.name}
                                                {pkg.tagline &&
                                                    ` · ${pkg.tagline}`}
                                            </p>
                                        )}
                                        {pkg && pkg.features.length > 0 && (
                                            <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                                                {pkg.features.map((feature) => (
                                                    <li
                                                        key={feature}
                                                        className="flex gap-2"
                                                    >
                                                        <Check
                                                            className="mt-0.5 size-3.5 shrink-0 text-logo"
                                                            strokeWidth={2.5}
                                                            aria-hidden
                                                        />
                                                        {feature}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                        {terms.length > 0 && (
                                            <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                                                {terms.map(([label, value]) => (
                                                    <div key={label}>
                                                        <dt className="inline text-muted-foreground">
                                                            {label}:{" "}
                                                        </dt>
                                                        <dd className="inline font-medium">
                                                            {value}
                                                        </dd>
                                                    </div>
                                                ))}
                                            </dl>
                                        )}
                                    </td>
                                    <td className="py-3 text-right align-top tabular-nums">
                                        {formatRupiah(order.agreed_price)}
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        <section className="ml-auto flex w-full max-w-xs flex-col gap-2 print:break-inside-avoid">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Total
                                </span>
                                <span className="tabular-nums">
                                    {formatRupiah(order.agreed_price)}
                                </span>
                            </div>
                            {paid.map(([label, amount, at]) => (
                                <div
                                    key={label}
                                    className="flex justify-between"
                                >
                                    <span className="text-muted-foreground">
                                        Dikurangi {label.toLowerCase()}
                                        {at && ` (${formatDate(at)})`}
                                    </span>
                                    <span className="text-jade tabular-nums">
                                        −{formatRupiah(amount ?? 0)}
                                    </span>
                                </div>
                            ))}
                            <div className="mt-1 flex justify-between rounded-lg bg-deep px-3 py-2.5 font-semibold text-white">
                                <span>Sisa tagihan</span>
                                <span className="tabular-nums">
                                    {formatRupiah(order.remaining_balance)}
                                </span>
                            </div>
                        </section>

                        <footer className="border-t pt-6 text-sm text-muted-foreground">
                            Terima kasih telah mempercayakan website Anda kepada
                            Moorden Creative.
                            {contact.whatsapp &&
                                ` Pertanyaan seputar tagihan: WhatsApp +${contact.whatsapp}.`}
                        </footer>
                    </div>
                </article>
            </div>
        </div>
    );
}
