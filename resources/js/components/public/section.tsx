import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function SectionLabel({
    number,
    children,
    tone = 'default',
}: {
    number?: string;
    children: ReactNode;
    tone?: 'default' | 'inverted';
}) {
    return (
        <p
            className={cn(
                'flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase',
                tone === 'inverted' ? 'text-highlight' : 'text-primary',
            )}
        >
            <span
                aria-hidden
                className={cn(
                    'h-px w-8',
                    tone === 'inverted' ? 'bg-highlight' : 'bg-primary',
                )}
            />
            {number && <span className="tabular-nums">{number} ·</span>}
            {children}
        </p>
    );
}

/** Judul dengan satu frasa disorot (miring, berwarna, garis sorot lembut yang ikut pindah baris). */
export function HighlightedTitle({
    title,
    highlight,
    tone = 'default',
}: {
    title: string;
    highlight?: string;
    tone?: 'default' | 'inverted';
}) {
    if (!highlight || !title.includes(highlight)) {
        return <>{title}</>;
    }

    const [before, after] = title.split(highlight);

    return (
        <>
            {before}
            <span
                className={cn(
                    'box-decoration-clone italic',
                    tone === 'inverted'
                        ? 'text-highlight'
                        : 'bg-[linear-gradient(transparent_62%,var(--color-primary-soft)_62%,var(--color-primary-soft)_92%,transparent_92%)] text-primary',
                )}
            >
                {highlight}
            </span>
            {after}
        </>
    );
}

export default function Section({
    id,
    number,
    label,
    title,
    highlight,
    intro,
    align = 'left',
    heading: Heading = 'h2',
    tone = 'default',
    className,
    children,
}: {
    id?: string;
    number?: string;
    label?: string;
    title?: string;
    highlight?: string;
    intro?: string;
    align?: 'left' | 'center';
    heading?: 'h1' | 'h2';
    tone?: 'default' | 'inverted';
    className?: string;
    children: ReactNode;
}) {
    return (
        <section
            id={id}
            className={cn('scroll-mt-24 py-16 md:py-24', className)}
        >
            <div className="mx-auto flex max-w-300 flex-col gap-10 px-4">
                {title && (
                    <div
                        data-reveal
                        className={cn(
                            'grid gap-4',
                            align === 'center'
                                ? 'mx-auto max-w-3xl justify-items-center text-center'
                                : 'lg:grid-cols-[3fr_2fr] lg:items-end lg:gap-12',
                        )}
                    >
                        <div
                            className={cn(
                                'flex flex-col gap-4',
                                align === 'center' && 'items-center',
                            )}
                        >
                            {label && (
                                <SectionLabel number={number} tone={tone}>
                                    {label}
                                </SectionLabel>
                            )}
                            <Heading
                                className={cn(
                                    tone === 'inverted' && 'text-white',
                                )}
                            >
                                <HighlightedTitle
                                    title={title}
                                    highlight={highlight}
                                    tone={tone}
                                />
                            </Heading>
                        </div>
                        {intro && (
                            <p
                                className={cn(
                                    'max-w-xl text-lead',
                                    tone === 'inverted' && 'text-white/70',
                                )}
                            >
                                {intro}
                            </p>
                        )}
                    </div>
                )}
                {children}
            </div>
        </section>
    );
}
