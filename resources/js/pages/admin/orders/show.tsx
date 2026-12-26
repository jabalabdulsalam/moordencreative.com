import { Form, Head, Link } from "@inertiajs/react";
import { Check, Copy, FileText, MessageCircle } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";
import AdminOrderController from "@/actions/App/Http/Controllers/Admin/OrderController";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useClipboard } from "@/hooks/use-clipboard";
import { formatDate, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";
import admin from "@/routes/admin";

type OrderDetail = {
    id: number;
    number: string;
    status: string;
    name: string;
    whatsapp: string;
    email: string;
    business_name: string;
    category: string | null;
    template: string | null;
    package: string | null;
    business_profile: string;
    goals: string;
    pages: string[];
    pages_note: string | null;
    domain: string | null;
    style_preferences: string | null;
    materials_url: string | null;
    timeline: string | null;
    notes: string | null;
    internal_notes: string | null;
    agreed_price: number | null;
    down_payment: number | null;
    down_payment_paid_at: string | null;
    final_payment: number | null;
    final_payment_paid_at: string | null;
    remaining_balance: number | null;
    payment_status: string;
    created_at: string;
};

function brief(order: OrderDetail): string {
    const line = (label: string, value: string | null) =>
        `- **${label}:** ${value || "-"}`;

    return [
        `# PRD website ${order.business_name}`,
        "",
        `Pesanan ${order.number}, ${formatDate(order.created_at)}`,
        "",
        "## Klien",
        line("Nama", order.name),
        line("WhatsApp", `+${order.whatsapp}`),
        line("Email", order.email),
        line("Kategori", order.category),
        line("Demo", order.template ?? "Belum memilih"),
        line("Paket", order.package),
        "",
        "## Profil usaha dan target pengunjung",
        order.business_profile,
        "",
        "## Tujuan website",
        order.goals,
        "",
        "## Halaman dan fitur",
        ...order.pages.map((page) => `- ${page}`),
        ...(order.pages_note ? ["", order.pages_note] : []),
        "",
        "## Lainnya",
        line("Domain", order.domain),
        line("Warna dan referensi", order.style_preferences),
        line("Materi", order.materials_url),
        line("Target waktu", order.timeline),
        line("Catatan", order.notes),
    ].join("\n");
}

const stages = ["baru", "dibahas", "deal", "dikerjakan", "selesai"];

const nextSteps: Record<string, { hint: string; next: string; label: string }> =
    {
        baru: {
            hint: "Balas pemesan lewat WhatsApp untuk membahas kebutuhannya",
            next: "dibahas",
            label: "Tandai dibahas",
        },
        dibahas: {
            hint: "Isi harga yang disepakati di bawah, lalu tandai deal",
            next: "deal",
            label: "Tandai deal",
        },
        deal: {
            hint: "Catat uang muka di bawah, lalu mulai pengerjaan",
            next: "dikerjakan",
            label: "Mulai dikerjakan",
        },
        dikerjakan: {
            hint: "Setelah website diserahkan ke klien, tandai selesai",
            next: "selesai",
            label: "Tandai selesai",
        },
    };

function StageTrack({ status }: { status: string }) {
    if (status === "batal") {
        return (
            <p className="text-sm text-muted-foreground">Pesanan dibatalkan</p>
        );
    }

    const current = stages.indexOf(status);

    return (
        <ol
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm"
            aria-label="Tahap pesanan"
        >
            {stages.map((stage, index) => (
                <li
                    key={stage}
                    aria-current={index === current ? "step" : undefined}
                    className="flex items-center gap-2"
                >
                    {index > 0 && (
                        <span
                            className={cn(
                                "h-px w-6",
                                index <= current
                                    ? "bg-foreground/40"
                                    : "bg-border",
                            )}
                        />
                    )}
                    <span
                        className={cn(
                            "size-2 rounded-full",
                            index === current
                                ? "bg-primary"
                                : index < current
                                  ? "bg-foreground/40"
                                  : "border border-foreground/25",
                        )}
                    />
                    <span
                        className={cn(
                            "capitalize",
                            index === current
                                ? "font-semibold text-foreground"
                                : index < current
                                  ? "text-foreground/70"
                                  : "text-muted-foreground",
                        )}
                    >
                        {stage}
                    </span>
                </li>
            ))}
        </ol>
    );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-4 p-5">
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            <dl className="flex flex-col gap-3">{children}</dl>
        </section>
    );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="grid gap-1 sm:grid-cols-[12rem_1fr] sm:gap-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="break-words whitespace-pre-line">
                {children || "-"}
            </dd>
        </div>
    );
}

const textareaClass =
    "rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

const linkClass = "text-primary-hover underline-offset-4 hover:underline";

export default function OrderShow({
    order,
    statuses,
}: {
    order: OrderDetail;
    statuses: string[];
}) {
    const [copied, copy] = useClipboard();
    const [status, setStatus] = useState(order.status);
    const step = nextSteps[order.status];
    const replyUrl = whatsappUrl(
        order.whatsapp,
        `Halo ${order.name}, terima kasih sudah memesan di Moorden Creative (nomor ${order.number}).`,
    );

    return (
        <>
            <Head title={`Pesanan ${order.number}`} />
            <div className="mx-auto grid w-full max-w-[1440px] gap-6 p-6 lg:p-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
                <section className="flex flex-col gap-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <header className="flex flex-col gap-3">
                            <div className="flex flex-col gap-1">
                                <h1 className="text-title">
                                    {order.business_name}
                                </h1>
                                <p className="text-sm text-muted-foreground tabular-nums">
                                    {order.number} · masuk{" "}
                                    {formatDate(order.created_at)}
                                </p>
                            </div>
                            <StageTrack status={order.status} />
                        </header>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant="outline"
                                onClick={() =>
                                    void copy(brief(order)).then(
                                        (ok) =>
                                            ok ||
                                            toast.error(
                                                "Gagal menyalin. Penyalinan butuh HTTPS.",
                                            ),
                                    )
                                }
                            >
                                {copied ? <Check /> : <Copy />}
                                {copied ? "Tersalin" : "Salin detail untuk PRD"}
                            </Button>
                            {order.agreed_price !== null && (
                                <Button asChild variant="outline">
                                    <Link
                                        href={AdminOrderController.invoice(
                                            order.id,
                                        )}
                                    >
                                        <FileText /> Invoice
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>

                    <div className="divide-y rounded-xl border bg-card">
                        <Group title="Kontak">
                            <Row label="Nama pemesan">{order.name}</Row>
                            <Row label="WhatsApp">
                                <a
                                    href={replyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={cn(linkClass, "tabular-nums")}
                                >
                                    +{order.whatsapp}
                                </a>
                            </Row>
                            <Row label="Email">
                                <a
                                    href={`mailto:${order.email}`}
                                    className={linkClass}
                                >
                                    {order.email}
                                </a>
                            </Row>
                        </Group>
                        <Group title="Usaha">
                            <Row label="Kategori">{order.category}</Row>
                            <Row label="Demo">
                                {order.template ?? "Belum memilih"}
                            </Row>
                            <Row label="Paket">{order.package}</Row>
                            <Row label="Profil dan target">
                                {order.business_profile}
                            </Row>
                            <Row label="Tujuan website">{order.goals}</Row>
                        </Group>
                        <Group title="Kebutuhan website">
                            <Row label="Halaman">{order.pages.join(", ")}</Row>
                            <Row label="Fitur lain">{order.pages_note}</Row>
                            <Row label="Domain">{order.domain}</Row>
                            <Row label="Warna dan referensi">
                                {order.style_preferences}
                            </Row>
                            <Row label="Materi">
                                {order.materials_url && (
                                    <a
                                        href={order.materials_url}
                                        target="_blank"
                                        rel="noopener noreferrer nofollow"
                                        className={linkClass}
                                    >
                                        {order.materials_url}
                                    </a>
                                )}
                            </Row>
                            <Row label="Target waktu">{order.timeline}</Row>
                            <Row label="Catatan">{order.notes}</Row>
                        </Group>
                    </div>
                </section>

                <Form
                    {...AdminOrderController.update.form(order.id)}
                    options={{ preserveScroll: true }}
                    className="flex h-fit flex-col gap-4"
                >
                    {({ processing, errors, submit }) => (
                        <>
                            {step && (
                                <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
                                    <h2 className="text-sm font-semibold text-foreground">
                                        Langkah berikutnya
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        {step.hint}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {order.status === "baru" && (
                                            <Button asChild>
                                                <a
                                                    href={replyUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <MessageCircle /> Balas di
                                                    WhatsApp
                                                </a>
                                            </Button>
                                        )}
                                        <Button
                                            type="button"
                                            variant={
                                                order.status === "baru"
                                                    ? "outline"
                                                    : "default"
                                            }
                                            disabled={processing}
                                            onClick={() => {
                                                flushSync(() =>
                                                    setStatus(step.next),
                                                );
                                                submit();
                                            }}
                                        >
                                            {step.label}
                                        </Button>
                                    </div>
                                </section>
                            )}

                            <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
                                <h2 className="text-sm font-semibold text-foreground">
                                    Kelola pesanan
                                </h2>
                                <dl className="grid grid-cols-2 gap-2 rounded-lg bg-muted/60 p-3 text-sm">
                                    <dt className="text-muted-foreground">
                                        Status bayar
                                    </dt>
                                    <dd className="font-medium capitalize">
                                        {order.payment_status}
                                    </dd>
                                    <dt className="text-muted-foreground">
                                        Sisa tagihan
                                    </dt>
                                    <dd className="font-medium tabular-nums">
                                        {order.remaining_balance === null
                                            ? "-"
                                            : formatRupiah(
                                                  order.remaining_balance,
                                              )}
                                    </dd>
                                </dl>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="status">Status</Label>
                                    <select
                                        id="status"
                                        name="status"
                                        value={status}
                                        onChange={(e) =>
                                            setStatus(e.target.value)
                                        }
                                        className={`${textareaClass} h-9 capitalize`}
                                    >
                                        {statuses.map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.status} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="agreed_price">
                                        Harga disepakati (Rp)
                                    </Label>
                                    <Input
                                        id="agreed_price"
                                        name="agreed_price"
                                        type="number"
                                        min={0}
                                        defaultValue={order.agreed_price ?? ""}
                                    />
                                    <InputError message={errors.agreed_price} />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="down_payment">
                                            Uang muka (Rp)
                                        </Label>
                                        <Input
                                            id="down_payment"
                                            name="down_payment"
                                            type="number"
                                            min={0}
                                            defaultValue={
                                                order.down_payment ?? ""
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="down_payment_paid_at">
                                            Tanggal
                                        </Label>
                                        <Input
                                            id="down_payment_paid_at"
                                            name="down_payment_paid_at"
                                            type="date"
                                            defaultValue={
                                                order.down_payment_paid_at ?? ""
                                            }
                                        />
                                    </div>
                                </div>
                                <InputError
                                    message={
                                        errors.down_payment ??
                                        errors.down_payment_paid_at
                                    }
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="final_payment">
                                            Pelunasan (Rp)
                                        </Label>
                                        <Input
                                            id="final_payment"
                                            name="final_payment"
                                            type="number"
                                            min={0}
                                            defaultValue={
                                                order.final_payment ?? ""
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="final_payment_paid_at">
                                            Tanggal
                                        </Label>
                                        <Input
                                            id="final_payment_paid_at"
                                            name="final_payment_paid_at"
                                            type="date"
                                            defaultValue={
                                                order.final_payment_paid_at ??
                                                ""
                                            }
                                        />
                                    </div>
                                </div>
                                <InputError
                                    message={
                                        errors.final_payment ??
                                        errors.final_payment_paid_at
                                    }
                                />
                                <div className="grid gap-1.5">
                                    <Label htmlFor="internal_notes">
                                        Catatan internal
                                    </Label>
                                    <textarea
                                        id="internal_notes"
                                        name="internal_notes"
                                        rows={5}
                                        defaultValue={
                                            order.internal_notes ?? ""
                                        }
                                        className={textareaClass}
                                    />
                                    <InputError
                                        message={errors.internal_notes}
                                    />
                                </div>
                                <Button
                                    variant={step ? "outline" : "default"}
                                    disabled={processing}
                                >
                                    Simpan
                                </Button>
                            </section>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

OrderShow.layout = {
    breadcrumbs: [{ title: "Pesanan", href: admin.orders.index() }],
};
