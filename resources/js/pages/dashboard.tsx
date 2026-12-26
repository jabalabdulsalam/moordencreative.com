import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { daysUntil } from '@/components/expiry-date';
import OrderStatusBadge from '@/components/order-status-badge';
import { formatDate, formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import admin from '@/routes/admin';

type LatestOrder = {
    id: number;
    number: string;
    name: string;
    business_name: string;
    status: string;
    created_at: string;
};

type Expiring = {
    website_id: number;
    client_id: number;
    client_name: string;
    domain: string;
    kind: 'domain' | 'hosting';
    expires_at: string;
};

const pipeline = [
    { status: 'baru', bar: 'bg-primary' },
    { status: 'dibahas', bar: 'bg-foreground/60' },
    { status: 'deal', bar: 'bg-foreground/40' },
    { status: 'dikerjakan', bar: 'bg-foreground/25' },
    { status: 'selesai', bar: 'bg-foreground/12' },
];

const focusRing =
    'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';

const month = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
}).format(new Date());

export default function Dashboard({
    counts,
    money,
    expiring,
    latest,
}: {
    counts: Record<string, number>;
    money: { outstanding: number; received_this_month: number };
    expiring: Expiring[];
    latest: LatestOrder[];
}) {
    const active = pipeline.reduce(
        (sum, { status }) => sum + counts[status],
        0,
    );

    return (
        <>
            <Head title="Ringkasan" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 p-6 lg:p-8">
                <header className="flex flex-col gap-1">
                    <h1 className="text-title">Ringkasan</h1>
                    <p className="text-sm text-muted-foreground">{month}</p>
                </header>

                <section className="grid gap-4 sm:grid-cols-3">
                    <Link
                        href={admin.orders.index({ query: { status: 'baru' } })}
                        className={cn(
                            'rounded-xl border bg-card p-5 transition-colors hover:bg-muted/50',
                            focusRing,
                        )}
                    >
                        <Stat
                            label="Perlu dibalas"
                            value={counts.baru}
                            note="Pesanan baru yang belum dibahas"
                            accent={counts.baru > 0}
                        />
                    </Link>
                    <div className="rounded-xl border bg-card p-5">
                        <Stat
                            label="Sisa tagihan"
                            value={formatRupiah(money.outstanding)}
                            note="Harga disepakati dikurangi yang sudah dibayar"
                        />
                    </div>
                    <div className="rounded-xl border bg-card p-5">
                        <Stat
                            label="Masuk bulan ini"
                            value={formatRupiah(money.received_this_month)}
                            note="Uang muka dan pelunasan"
                        />
                    </div>
                </section>

                <section className="flex flex-col gap-5 rounded-xl border bg-card p-6">
                    <div className="flex items-baseline justify-between gap-4">
                        <h2 className="text-lead">Alur pesanan</h2>
                        <p className="text-sm text-muted-foreground tabular-nums">
                            {active} berjalan · {counts.batal} batal
                        </p>
                    </div>

                    <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-muted">
                        {pipeline.map(({ status, bar }) =>
                            counts[status] > 0 ? (
                                <span
                                    key={status}
                                    className={bar}
                                    style={{ flexGrow: counts[status] }}
                                />
                            ) : null,
                        )}
                    </div>

                    <ul className="grid grid-cols-2 gap-1 sm:grid-cols-5">
                        {pipeline.map(({ status, bar }) => (
                            <li key={status}>
                                <Link
                                    href={admin.orders.index({
                                        query: { status },
                                    })}
                                    className={cn(
                                        '-mx-2 flex flex-col gap-1 rounded-lg px-2 py-2 transition-colors hover:bg-muted/60',
                                        focusRing,
                                    )}
                                >
                                    <span className="flex items-center gap-2 text-sm text-muted-foreground capitalize">
                                        <span
                                            className={cn(
                                                'size-2 rounded-full',
                                                bar,
                                            )}
                                        />
                                        {status}
                                    </span>
                                    <span className="text-2xl font-semibold text-foreground tabular-nums">
                                        {counts[status]}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <Panel
                        title="Pesanan terbaru"
                        action={
                            <Link
                                href={admin.orders.index()}
                                className={cn(
                                    'rounded-md text-sm font-semibold text-primary-hover hover:underline',
                                    focusRing,
                                )}
                            >
                                Lihat semua
                            </Link>
                        }
                        empty={latest.length === 0 && 'Belum ada pesanan'}
                    >
                        {latest.map((order) => (
                            <li key={order.id}>
                                <Link
                                    href={admin.orders.show(order.id)}
                                    className={cn(
                                        'flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-muted/50',
                                        focusRing,
                                    )}
                                >
                                    <span className="flex min-w-0 flex-col gap-0.5">
                                        <span className="truncate font-medium text-foreground">
                                            {order.business_name}
                                        </span>
                                        <span className="truncate text-sm text-muted-foreground tabular-nums">
                                            {order.number} · {order.name} ·{' '}
                                            {formatDate(order.created_at)}
                                        </span>
                                    </span>
                                    <OrderStatusBadge status={order.status} />
                                </Link>
                            </li>
                        ))}
                    </Panel>

                    <Panel
                        title="Segera habis"
                        action={
                            <span className="text-sm text-muted-foreground">
                                30 hari ke depan
                            </span>
                        }
                        empty={
                            expiring.length === 0 &&
                            'Tidak ada domain atau hosting yang habis dalam 30 hari'
                        }
                    >
                        {expiring.map((item) => {
                            const days = daysUntil(item.expires_at);

                            return (
                                <li key={`${item.website_id}-${item.kind}`}>
                                    <Link
                                        href={admin.clients.edit(
                                            item.client_id,
                                        )}
                                        className={cn(
                                            'flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-muted/50',
                                            focusRing,
                                        )}
                                    >
                                        <span className="flex min-w-0 flex-col gap-0.5">
                                            <span className="truncate font-medium text-foreground">
                                                {item.domain}
                                            </span>
                                            <span className="truncate text-sm text-muted-foreground">
                                                {item.kind === 'domain'
                                                    ? 'Domain'
                                                    : 'Hosting'}{' '}
                                                · {item.client_name}
                                            </span>
                                        </span>
                                        <span
                                            className={cn(
                                                'shrink-0 font-mono text-sm tabular-nums',
                                                days <= 7
                                                    ? 'text-primary-hover'
                                                    : 'text-muted-foreground',
                                            )}
                                            title={formatDate(item.expires_at)}
                                        >
                                            {days === 0
                                                ? 'hari ini'
                                                : `${days} hari`}
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </Panel>
                </div>
            </div>
        </>
    );
}

function Stat({
    label,
    value,
    note,
    accent = false,
}: {
    label: string;
    value: ReactNode;
    note: string;
    accent?: boolean;
}) {
    return (
        <div className="flex flex-col gap-2">
            <span className="text-sm text-muted-foreground">{label}</span>
            <span
                className={cn(
                    'text-3xl font-semibold tabular-nums',
                    accent ? 'text-primary-hover' : 'text-foreground',
                )}
            >
                {value}
            </span>
            <span className="text-sm text-muted-foreground">{note}</span>
        </div>
    );
}

function Panel({
    title,
    action,
    empty,
    children,
}: {
    title: string;
    action: ReactNode;
    empty: string | false;
    children: ReactNode;
}) {
    return (
        <section className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-lead">{title}</h2>
                {action}
            </div>
            {empty ? (
                <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
                    {empty}
                </p>
            ) : (
                <ul className="divide-y overflow-hidden rounded-xl border bg-card">
                    {children}
                </ul>
            )}
        </section>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Ringkasan', href: dashboard() }],
};
