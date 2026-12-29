import { Head, Link } from '@inertiajs/react';
import {
    ArrowDownRight,
    ArrowUpRight,
    CalendarClock,
    ChartColumn,
    Inbox,
    ListOrdered,
    MessageSquareText,
    Receipt,
    Wallet,
    Workflow,
} from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import CashflowChart from '@/components/dashboard/cashflow-chart';
import type {
    CashflowPoint,
    CashflowRange,
} from '@/components/dashboard/cashflow-chart';
import PipelineRing from '@/components/dashboard/pipeline-ring';
import { Panel as Card, PanelEmpty as Empty } from '@/components/panel';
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

type Trend = {
    current: number;
    previous: number;
    change: number | null;
    series: { label: string; value: number }[];
};

type Stats = {
    received: Trend;
    orders: Trend;
    oldest_new_days: number | null;
    cashflow: Record<CashflowRange, CashflowPoint[]>;
};

const pipeline = [
    { status: 'baru', dot: 'bg-primary', stroke: 'stroke-primary' },
    {
        status: 'dibahas',
        dot: 'bg-foreground/75',
        stroke: 'stroke-foreground/75',
    },
    { status: 'deal', dot: 'bg-foreground/50', stroke: 'stroke-foreground/50' },
    {
        status: 'dikerjakan',
        dot: 'bg-foreground/30',
        stroke: 'stroke-foreground/30',
    },
    {
        status: 'selesai',
        dot: 'bg-foreground/15',
        stroke: 'stroke-foreground/15',
    },
];

const focusRing =
    'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';

const month = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
}).format(new Date());

const monthName = (label: string) =>
    new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(
        new Date(`${label}T00:00:00`),
    );

export default function Dashboard({
    counts,
    money,
    stats,
    expiring,
    latest,
}: {
    counts: Record<string, number>;
    money: { outstanding: number; outstanding_orders: number };
    stats: Stats;
    expiring: Expiring[];
    latest: LatestOrder[];
}) {
    const active = pipeline.reduce(
        (sum, { status }) => sum + (counts[status] ?? 0),
        0,
    );
    const waiting = counts.baru ?? 0;

    return (
        <>
            <Head title="Ringkasan" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-title">Ringkasan</h1>
                        <p className="text-sm text-muted-foreground">
                            Uang masuk, pesanan, dan tenggat yang perlu Anda
                            perhatikan.
                        </p>
                    </div>
                    <p className="flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-sm font-medium text-foreground">
                        <CalendarClock className="size-4 text-muted-foreground" />
                        {month}
                    </p>
                </header>

                <section
                    aria-label="Statistik bulan ini"
                    className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 xl:grid-cols-4"
                >
                    <StatCard
                        icon={Wallet}
                        label="Uang masuk"
                        value={formatRupiah(stats.received.current)}
                        note={<Delta trend={stats.received} />}
                        chart={
                            <SparkBars
                                series={stats.received.series}
                                format={formatRupiah}
                            />
                        }
                    />
                    <StatCard
                        icon={Inbox}
                        label="Pesanan masuk"
                        value={stats.orders.current}
                        note={<Delta trend={stats.orders} />}
                        chart={<SparkLine series={stats.orders.series} />}
                    />
                    <StatCard
                        icon={Receipt}
                        label="Sisa tagihan"
                        value={formatRupiah(money.outstanding)}
                        note={`dari ${money.outstanding_orders} pesanan`}
                    />
                    <Link
                        href={admin.orders.index({ query: { status: 'baru' } })}
                        className={cn(
                            'bg-card transition-colors hover:bg-muted/50',
                            focusRing,
                            'focus-visible:ring-offset-0 focus-visible:ring-inset',
                        )}
                    >
                        <StatCard
                            icon={MessageSquareText}
                            label="Perlu dibalas"
                            value={waiting}
                            accent={waiting > 0}
                            note={
                                stats.oldest_new_days === null
                                    ? 'Tidak ada yang menunggu'
                                    : `terlama ${stats.oldest_new_days} hari`
                            }
                        />
                    </Link>
                </section>

                <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <Card
                        icon={ChartColumn}
                        title="Arus kas"
                        action="Uang muka dan pelunasan"
                    >
                        <CashflowChart series={stats.cashflow} />
                    </Card>

                    <Card
                        icon={Workflow}
                        title="Alur pesanan"
                        action={`${counts.batal ?? 0} batal tidak dihitung`}
                    >
                        <div className="flex flex-col gap-4 p-5">
                            <PipelineRing
                                total={active}
                                segments={pipeline.map(
                                    ({ status, stroke }) => ({
                                        value: counts[status] ?? 0,
                                        stroke,
                                    }),
                                )}
                            />
                            <ul className="flex flex-col">
                                {pipeline.map(({ status, dot }) => (
                                    <li key={status}>
                                        <Link
                                            href={admin.orders.index({
                                                query: { status },
                                            })}
                                            className={cn(
                                                '-mx-2 flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted/60',
                                                focusRing,
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'h-3 w-1 rounded-full',
                                                    dot,
                                                )}
                                            />
                                            <span className="flex-1 text-foreground capitalize">
                                                {status}
                                            </span>
                                            <span className="font-semibold text-foreground tabular-nums">
                                                {counts[status] ?? 0}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </Card>
                </div>

                <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <Card
                        icon={ListOrdered}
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
                    >
                        {latest.length === 0 ? (
                            <Empty>Belum ada pesanan</Empty>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[520px] text-sm">
                                    <thead>
                                        <tr className="border-b text-left text-xs text-muted-foreground">
                                            <th className="px-5 py-2.5 font-medium">
                                                Nomor
                                            </th>
                                            <th className="px-3 py-2.5 font-medium">
                                                Nama/usaha
                                            </th>
                                            <th className="px-3 py-2.5 font-medium">
                                                Status
                                            </th>
                                            <th className="px-5 py-2.5 text-right font-medium">
                                                Tanggal
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {latest.map((order) => (
                                            <tr
                                                key={order.id}
                                                className="relative transition-colors hover:bg-muted/50"
                                            >
                                                <td className="px-5 py-3">
                                                    {/* Tautan direntangkan ke seluruh baris. */}
                                                    <Link
                                                        href={admin.orders.show(
                                                            order.id,
                                                        )}
                                                        className={cn(
                                                            'rounded-sm font-mono text-muted-foreground tabular-nums after:absolute after:inset-0',
                                                            focusRing,
                                                        )}
                                                    >
                                                        {order.number}
                                                    </Link>
                                                </td>
                                                <td className="max-w-0 px-3 py-3">
                                                    <span className="block truncate font-medium text-foreground">
                                                        {order.business_name}
                                                    </span>
                                                    <span className="block truncate text-xs text-muted-foreground">
                                                        {order.name}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-3">
                                                    <OrderStatusBadge
                                                        status={order.status}
                                                    />
                                                </td>
                                                <td className="px-5 py-3 text-right whitespace-nowrap text-muted-foreground tabular-nums">
                                                    {formatDate(
                                                        order.created_at,
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>

                    <Card
                        icon={CalendarClock}
                        title="Segera habis"
                        action="30 hari ke depan"
                    >
                        {expiring.length === 0 ? (
                            <Empty>
                                Tidak ada domain atau hosting yang habis atau
                                lewat tenggat
                            </Empty>
                        ) : (
                            <ul className="divide-y">
                                {expiring.map((item) => {
                                    const days = daysUntil(item.expires_at);

                                    return (
                                        <li
                                            key={`${item.website_id}-${item.kind}`}
                                        >
                                            <Link
                                                href={admin.clients.edit(
                                                    item.client_id,
                                                )}
                                                className={cn(
                                                    'flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-muted/50',
                                                    focusRing,
                                                    'focus-visible:ring-offset-0 focus-visible:ring-inset',
                                                )}
                                            >
                                                <span className="flex min-w-0 flex-col gap-0.5">
                                                    <span className="truncate text-sm font-medium text-foreground">
                                                        {item.domain}
                                                    </span>
                                                    <span className="truncate text-xs text-muted-foreground">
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
                                                    title={formatDate(
                                                        item.expires_at,
                                                    )}
                                                >
                                                    {days < 0
                                                        ? `lewat ${-days} hari`
                                                        : days === 0
                                                          ? 'hari ini'
                                                          : `${days} hari`}
                                                </span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </Card>
                </div>
            </div>
        </>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
    note,
    chart,
    accent = false,
}: {
    icon: ComponentType<{ className?: string }>;
    label: string;
    value: ReactNode;
    note: ReactNode;
    chart?: ReactNode;
    accent?: boolean;
}) {
    return (
        <div className="flex h-full flex-col bg-card">
            <div className="flex items-center gap-2 border-b px-5 py-3 text-sm font-semibold text-foreground">
                <Icon className="size-4 text-muted-foreground" />
                {label}
            </div>
            <div className="flex flex-1 items-end justify-between gap-4 px-5 py-4">
                <div className="flex min-w-0 flex-col gap-1">
                    <span
                        className={cn(
                            'truncate text-2xl font-semibold tabular-nums',
                            accent ? 'text-primary-hover' : 'text-foreground',
                        )}
                    >
                        {value}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {note}
                    </span>
                </div>
                {chart}
            </div>
        </div>
    );
}

function Delta({ trend }: { trend: Trend }) {
    if (trend.change === null) {
        return trend.current > 0 ? (
            <>
                <span className="font-semibold text-jade">baru</span> bulan lalu
                kosong
            </>
        ) : (
            'Belum ada bulan ini dan lalu'
        );
    }

    const up = trend.change >= 0;
    const Arrow = up ? ArrowUpRight : ArrowDownRight;

    return (
        <>
            <span
                className={cn(
                    'inline-flex items-center font-semibold tabular-nums',
                    up ? 'text-jade' : 'text-destructive',
                )}
            >
                <Arrow className="size-3.5" aria-hidden />
                {up ? '+' : '−'}
                {Math.abs(trend.change).toLocaleString('id-ID')}%
            </span>{' '}
            dibanding bulan lalu
        </>
    );
}

function SparkBars({
    series,
    format,
}: {
    series: Trend['series'];
    format: (value: number) => string;
}) {
    const max = Math.max(1, ...series.map((p) => p.value));

    return (
        <div className="flex h-10 shrink-0 items-end gap-1" aria-hidden>
            {series.map((p, i) => (
                <span
                    key={p.label}
                    title={`${monthName(p.label)}: ${format(p.value)}`}
                    className={cn(
                        'w-1 rounded-full',
                        i === series.length - 1
                            ? 'bg-foreground'
                            : 'bg-foreground/20',
                    )}
                    style={{ height: `${Math.max(8, (p.value / max) * 100)}%` }}
                />
            ))}
        </div>
    );
}

function SparkLine({ series }: { series: Trend['series'] }) {
    const max = Math.max(1, ...series.map((p) => p.value));
    const points = series
        .map(
            (p, i) =>
                `${(i / (series.length - 1)) * 56 + 2},${38 - (p.value / max) * 34}`,
        )
        .join(' ');

    return (
        <svg
            viewBox="0 0 60 40"
            className="h-10 w-16 shrink-0 text-foreground"
            aria-hidden
        >
            <polyline
                points={points}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Ringkasan', href: dashboard() }],
};
