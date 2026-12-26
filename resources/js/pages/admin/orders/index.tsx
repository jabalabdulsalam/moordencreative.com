import { Form, Head, Link } from "@inertiajs/react";
import { Search, X } from "lucide-react";
import OrderStatusBadge from "@/components/order-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import admin from "@/routes/admin";

type OrderRow = {
    id: number;
    number: string;
    name: string;
    business_name: string;
    status: string;
    payment_status: string;
    created_at: string;
};

type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
};

export default function OrdersIndex({
    orders,
    filters,
    counts,
}: {
    orders: Paginated<OrderRow>;
    filters: { q: string | null; status: string | null };
    counts: Record<string, number>;
}) {
    const statusLink = (status: string | null) =>
        admin.orders.index({
            query: {
                ...(filters.q ? { q: filters.q } : {}),
                ...(status ? { status } : {}),
            },
        });
    const lastLink = orders.links.length - 1;
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

    return (
        <>
            <Head title="Pesanan" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <header className="flex flex-col gap-1">
                    <h1 className="text-title">Pesanan</h1>
                    <p className="text-sm text-muted-foreground tabular-nums">
                        {orders.total} pesanan
                        {filters.q || filters.status ? " cocok" : ""}
                    </p>
                </header>

                <div className="flex flex-col gap-4">
                    <Form
                        {...admin.orders.index.form()}
                        className="flex flex-wrap items-center gap-2"
                    >
                        {filters.status && (
                            <input
                                type="hidden"
                                name="status"
                                value={filters.status}
                            />
                        )}
                        <Input
                            name="q"
                            type="search"
                            defaultValue={filters.q ?? ""}
                            placeholder="Nomor, nama, usaha, email, atau WhatsApp"
                            aria-label="Cari pesanan"
                            className="max-w-md"
                        />
                        <Button variant="outline">
                            <Search /> Cari
                        </Button>
                        {filters.q && (
                            <Link
                                href={admin.orders.index({
                                    query: filters.status
                                        ? { status: filters.status }
                                        : {},
                                })}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <X className="size-4" /> Hapus pencarian
                            </Link>
                        )}
                    </Form>

                    <nav
                        aria-label="Filter status"
                        className="flex flex-wrap gap-1"
                    >
                        {[null, ...Object.keys(counts)].map((status) => (
                            <Link
                                key={status ?? "semua"}
                                href={statusLink(status)}
                                aria-current={
                                    filters.status === status
                                        ? "page"
                                        : undefined
                                }
                                className={cn(
                                    "inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-sm capitalize transition-colors",
                                    filters.status === status
                                        ? "border-foreground/20 bg-muted font-semibold text-foreground"
                                        : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                                )}
                            >
                                {status ?? "Semua"}
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {status ? counts[status] : total}
                                </span>
                            </Link>
                        ))}
                    </nav>
                </div>

                {orders.data.length === 0 ? (
                    <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
                        Tidak ada pesanan yang cocok
                    </p>
                ) : (
                    <div className="overflow-hidden rounded-xl border bg-card">
                        <div className="hidden grid-cols-[minmax(0,1fr)_9rem_9rem_7rem] gap-4 border-b bg-muted/40 px-5 py-2 text-xs text-muted-foreground md:grid">
                            <span>Usaha dan pemesan</span>
                            <span>Masuk</span>
                            <span>Pembayaran</span>
                            <span>Status</span>
                        </div>
                        <ul className="divide-y">
                            {orders.data.map((order) => (
                                <li key={order.id}>
                                    <Link
                                        href={admin.orders.show(order.id)}
                                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:grid-cols-[minmax(0,1fr)_9rem_9rem_7rem]"
                                    >
                                        <span className="flex min-w-0 flex-col gap-0.5">
                                            <span className="truncate font-medium text-foreground">
                                                {order.business_name}
                                            </span>
                                            <span className="truncate text-sm text-muted-foreground tabular-nums">
                                                {order.number} · {order.name}
                                            </span>
                                        </span>
                                        <span className="hidden text-sm text-muted-foreground tabular-nums md:block">
                                            {formatDate(order.created_at)}
                                        </span>
                                        <span className="hidden text-sm text-muted-foreground capitalize md:block">
                                            {order.payment_status}
                                        </span>
                                        <span>
                                            <OrderStatusBadge
                                                status={order.status}
                                            />
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {orders.links.length > 3 && (
                    <nav aria-label="Halaman" className="flex flex-wrap gap-1">
                        {orders.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    aria-current={
                                        link.active ? "page" : undefined
                                    }
                                    className={cn(
                                        "inline-flex h-8 items-center rounded-lg border px-3 text-sm tabular-nums transition-colors",
                                        link.active
                                            ? "border-foreground/20 bg-muted font-semibold"
                                            : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                                    )}
                                >
                                    {index === 0
                                        ? "‹ Sebelumnya"
                                        : index === lastLink
                                          ? "Berikutnya ›"
                                          : link.label}
                                </Link>
                            ) : null,
                        )}
                    </nav>
                )}
            </div>
        </>
    );
}

OrdersIndex.layout = {
    breadcrumbs: [{ title: "Pesanan", href: admin.orders.index() }],
};
