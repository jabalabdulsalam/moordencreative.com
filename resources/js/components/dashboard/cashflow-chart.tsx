import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatRupiah, formatRupiahShort } from "@/lib/format";
import { cn } from "@/lib/utils";

export type CashflowPoint = {
    label: string;
    down_payment: number;
    final_payment: number;
};

export type CashflowRange = "30d" | "90d" | "1y";

const ranges: Record<
    CashflowRange,
    {
        short: string;
        long: string;
        every: number;
        date: Intl.DateTimeFormatOptions;
    }
> = {
    "30d": {
        short: "30H",
        long: "30 hari terakhir",
        every: 4,
        date: { day: "numeric", month: "short" },
    },
    "90d": {
        short: "90H",
        long: "13 minggu terakhir",
        every: 2,
        date: { day: "numeric", month: "short" },
    },
    "1y": {
        short: "1T",
        long: "12 bulan terakhir",
        every: 1,
        date: { month: "short" },
    },
};

// Garis horizontal di dalam batang, meniru batang bergaris di referensi.
const stripes =
    "repeating-linear-gradient(to top, currentColor 0 2px, transparent 2px 4px)";

function niceMax(value: number): number {
    if (value <= 0) {
        return 1_000_000;
    }

    const magnitude = 10 ** Math.floor(Math.log10(value));

    return (
        [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((v) => v >= value) ??
        value
    );
}

function formatLabel(label: string, range: CashflowRange): string {
    return new Intl.DateTimeFormat("id-ID", ranges[range].date).format(
        new Date(`${label}T00:00:00`),
    );
}

export default function CashflowChart({
    series,
}: {
    series: Record<CashflowRange, CashflowPoint[]>;
}) {
    const [range, setRange] = useState<CashflowRange>("30d");
    const points = series[range];
    const total = points.reduce(
        (sum, p) => sum + p.down_payment + p.final_payment,
        0,
    );
    const max = niceMax(
        Math.max(
            0,
            ...points.flatMap((p) => [p.down_payment, p.final_payment]),
        ),
    );
    const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => f * max);

    return (
        <div className="flex flex-col gap-5 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <span className="text-sm text-muted-foreground">
                        Total {ranges[range].long}
                    </span>
                    <span className="text-3xl font-semibold text-foreground tabular-nums">
                        {formatRupiah(total)}
                    </span>
                </div>
                <div className="flex flex-col items-end gap-3">
                    <ToggleGroup
                        type="single"
                        value={range}
                        onValueChange={(value) =>
                            value && setRange(value as CashflowRange)
                        }
                        aria-label="Rentang waktu"
                        className="rounded-lg bg-muted p-1"
                    >
                        {(Object.keys(ranges) as CashflowRange[]).map((key) => (
                            <ToggleGroupItem
                                key={key}
                                value={key}
                                size="sm"
                                aria-label={ranges[key].long}
                                className="rounded-md! px-3 text-xs font-semibold text-muted-foreground data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-xs"
                            >
                                {ranges[key].short}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                    <ul className="flex gap-4 text-xs text-muted-foreground">
                        <li className="flex items-center gap-1.5">
                            <span className="size-2 rounded-full bg-foreground" />
                            Uang muka
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="size-2 rounded-full bg-foreground/30" />
                            Pelunasan
                        </li>
                    </ul>
                </div>
            </div>

            <div className="overflow-x-auto">
                <div
                    className="grid min-w-[560px] grid-cols-[3.5rem_minmax(0,1fr)]"
                    aria-hidden
                >
                    <div className="relative h-56">
                        {ticks.map((value, i) => (
                            <span
                                key={i}
                                className="absolute right-2 -translate-y-1/2 text-xs text-subtle tabular-nums"
                                style={{
                                    top: `${(i / (ticks.length - 1)) * 100}%`,
                                }}
                            >
                                {value === 0
                                    ? "0"
                                    : formatRupiahShort(value).replace(
                                          "Rp",
                                          "",
                                      )}
                            </span>
                        ))}
                    </div>
                    <div className="relative h-56">
                        {ticks.map((_, i) => (
                            <span
                                key={i}
                                className={cn(
                                    "absolute inset-x-0 border-t",
                                    i === ticks.length - 1
                                        ? "border-border"
                                        : "border-dashed border-border/70",
                                )}
                                style={{
                                    top: `${(i / (ticks.length - 1)) * 100}%`,
                                }}
                            />
                        ))}
                        <div className="absolute inset-0 flex items-end gap-1">
                            {points.map((p) => (
                                <div
                                    key={p.label}
                                    title={`${formatLabel(p.label, range)}: uang muka ${formatRupiah(p.down_payment)}, pelunasan ${formatRupiah(p.final_payment)}`}
                                    className="flex h-full flex-1 items-end justify-center gap-0.5 hover:bg-muted/60"
                                >
                                    {(
                                        [
                                            "down_payment",
                                            "final_payment",
                                        ] as const
                                    ).map((field) => (
                                        <span
                                            key={field}
                                            className={cn(
                                                "w-full max-w-3",
                                                field === "down_payment"
                                                    ? "text-foreground"
                                                    : "text-foreground/30",
                                            )}
                                            style={{
                                                height: `${(p[field] / max) * 100}%`,
                                                backgroundImage: stripes,
                                            }}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                    <span />
                    <div className="mt-2 flex gap-1">
                        {points.map((p, i) => (
                            <span
                                key={p.label}
                                className="flex-1 text-center text-xs whitespace-nowrap text-subtle"
                            >
                                {i % ranges[range].every === 0
                                    ? formatLabel(p.label, range)
                                    : ""}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            <table className="sr-only">
                <caption>Arus kas {ranges[range].long}</caption>
                <thead>
                    <tr>
                        <th scope="col">Periode mulai</th>
                        <th scope="col">Uang muka</th>
                        <th scope="col">Pelunasan</th>
                    </tr>
                </thead>
                <tbody>
                    {points.map((p) => (
                        <tr key={p.label}>
                            <th scope="row">{formatLabel(p.label, range)}</th>
                            <td>{formatRupiah(p.down_payment)}</td>
                            <td>{formatRupiah(p.final_payment)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
