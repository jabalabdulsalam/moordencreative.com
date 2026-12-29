import { Form, Head, Link } from '@inertiajs/react';
import { ClipboardList, Search, X } from 'lucide-react';
import OrderStatusBadge from '@/components/order-status-badge';
import { Panel, PanelEmpty } from '@/components/panel';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { daysUntil } from '@/components/expiry-date';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import admin from '@/routes/admin';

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

function PendingAge({ date }: { date: string }) {
    const days = -daysUntil(date);

    return (
        <span
            className={cn(
                'w-fit text-sm tabular-nums',
                days >= 2
                    ? 'rounded bg-light-yellow px-1.5 font-semibold text-foreground'
                    : 'text-muted-foreground',
            )}
        >
            {days < 1 ? 'Baru masuk hari ini' : `${days} hari belum dibalas`}
        </span>
    );
}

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
                        {filters.q || filters.status ? ' cocok' : ''}
                    </p>
                </header>

                <Panel
                    icon={ClipboardList}
                    title="Semua pesanan"
                    action={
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
                                defaultValue={filters.q ?? ''}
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
                    }
                >
                    <div className="border-b px-5 py-3">
                        <nav
                            aria-label="Filter status"
                            className="flex flex-wrap gap-1"
                        >
                            {[null, ...Object.keys(counts)].map((status) => (
                                <Link
                                    key={status ?? 'semua'}
                                    href={statusLink(status)}
                                    aria-current={
                                        filters.status === status
                                            ? 'page'
                                            : undefined
                                    }
                                    className={cn(
                                        'inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-sm capitalize transition-colors',
                                        filters.status === status
                                            ? 'border-foreground/20 bg-muted font-semibold text-foreground'
                                            : 'border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                                    )}
                                >
                                    {status ?? 'Semua'}
                                    <span className="text-xs text-muted-foreground tabular-nums">
                                        {status ? counts[status] : total}
                                    </span>
                                </Link>
                            ))}
                        </nav>
                    </div>

                    {orders.data.length === 0 ? (
                        <PanelEmpty>Tidak ada pesanan yang cocok</PanelEmpty>
                    ) : (
                        <Table className="min-w-[32rem]">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Pesanan</TableHead>
                                    <TableHead className="hidden md:table-cell">
                                        Pembayaran
                                    </TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Masuk
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders.data.map((order) => (
                                    <TableRow key={order.id}>
                                        <TableCell>
                                            <div className="flex flex-col gap-0.5">
                                                <Link
                                                    href={admin.orders.show(
                                                        order.id,
                                                    )}
                                                    className="w-fit font-medium text-foreground underline-offset-4 hover:underline"
                                                >
                                                    {order.business_name}
                                                </Link>
                                                <span className="text-xs text-muted-foreground tabular-nums">
                                                    {order.number} ·{' '}
                                                    {order.name}
                                                </span>
                                                {order.status === 'baru' && (
                                                    <PendingAge
                                                        date={order.created_at}
                                                    />
                                                )}
                                                <span className="text-xs text-muted-foreground capitalize md:hidden">
                                                    {order.payment_status}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden text-muted-foreground capitalize md:table-cell">
                                            {order.payment_status}
                                        </TableCell>
                                        <TableCell>
                                            <OrderStatusBadge
                                                status={order.status}
                                            />
                                        </TableCell>
                                        <TableCell className="text-right text-muted-foreground tabular-nums">
                                            {formatDate(order.created_at)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}

                    {orders.links.length > 3 && (
                        <nav
                            aria-label="Halaman"
                            className="flex flex-wrap gap-1 border-t px-5 py-3"
                        >
                            {orders.links.map((link, index) =>
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        aria-current={
                                            link.active ? 'page' : undefined
                                        }
                                        className={cn(
                                            'inline-flex h-8 items-center rounded-lg border px-3 text-sm tabular-nums transition-colors',
                                            link.active
                                                ? 'border-foreground/20 bg-muted font-semibold'
                                                : 'border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                                        )}
                                    >
                                        {index === 0
                                            ? '‹ Sebelumnya'
                                            : index === lastLink
                                              ? 'Berikutnya ›'
                                              : link.label}
                                    </Link>
                                ) : null,
                            )}
                        </nav>
                    )}
                </Panel>
            </div>
        </>
    );
}

OrdersIndex.layout = {
    breadcrumbs: [{ title: 'Pesanan', href: admin.orders.index() }],
};
