const TICKS = 60;

/** Lingkaran 60 garis radial; jumlah garis per segmen sebanding dengan nilainya. Dekoratif, angka ada di legend. */
export default function PipelineRing({
    segments,
    total,
}: {
    segments: { value: number; stroke: string }[];
    total: number;
}) {
    const sum = segments.reduce((s, x) => s + x.value, 0);
    const counts = segments.map(({ value }) =>
        value > 0 ? Math.max(1, Math.round((value / sum) * TICKS)) : 0,
    );

    // Sisa pembulatan ditanggung segmen terbesar agar total tetap 60.
    if (sum > 0) {
        const largest = counts.indexOf(Math.max(...counts));
        counts[largest] += TICKS - counts.reduce((s, c) => s + c, 0);
    }

    const strokes = counts.flatMap((count, i) =>
        Array<string>(count).fill(segments[i].stroke),
    );

    return (
        <div className="relative mx-auto size-52">
            <svg viewBox="0 0 200 200" className="size-full" aria-hidden>
                {Array.from({ length: TICKS }, (_, i) => {
                    const angle = (i / TICKS) * 2 * Math.PI - Math.PI / 2;
                    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];

                    return (
                        <line
                            key={i}
                            x1={100 + cos * 74}
                            y1={100 + sin * 74}
                            x2={100 + cos * 94}
                            y2={100 + sin * 94}
                            strokeWidth={3.5}
                            strokeLinecap="round"
                            className={strokes[i] ?? 'stroke-foreground/8'}
                        />
                    );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs text-muted-foreground">Berjalan</span>
                <span className="text-3xl font-semibold text-foreground tabular-nums">
                    {total}
                </span>
                <span className="text-xs text-muted-foreground">pesanan</span>
            </div>
        </div>
    );
}
