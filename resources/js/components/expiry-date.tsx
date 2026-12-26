import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

export function daysUntil(date: string): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Math.round(
        (new Date(`${date.slice(0, 10)}T00:00:00`).getTime() -
            today.getTime()) /
            86_400_000,
    );
}

export default function ExpiryDate({
    label,
    date,
}: {
    label: string;
    date: string | null;
}) {
    if (!date) {
        return (
            <span className="text-sm text-muted-foreground">{label}: -</span>
        );
    }

    const days = daysUntil(date);

    return (
        <span className="text-sm">
            {label}: {formatDate(date)}{' '}
            <span
                className={cn(
                    'rounded-full px-2 py-0.5 text-xs font-semibold',
                    days < 0
                        ? 'bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
                        : days <= 7
                          ? 'bg-primary-soft text-primary-hover'
                          : days <= 30
                            ? 'bg-yellow-100 text-yellow-900 dark:bg-yellow-950 dark:text-yellow-200'
                            : 'bg-muted text-muted-foreground',
                )}
            >
                {days < 0 ? `lewat ${-days} hari` : `${days} hari lagi`}
            </span>
        </span>
    );
}
