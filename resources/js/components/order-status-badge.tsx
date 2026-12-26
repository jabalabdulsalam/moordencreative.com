import { cn } from '@/lib/utils';

const styles: Record<string, string> = {
    baru: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
    dibahas:
        'bg-yellow-100 text-yellow-900 dark:bg-yellow-950 dark:text-yellow-200',
    deal: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200',
    dikerjakan:
        'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200',
    selesai:
        'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200',
    batal: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

export default function OrderStatusBadge({ status }: { status: string }) {
    return (
        <span
            className={cn(
                'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize',
                styles[status],
            )}
        >
            {status}
        </span>
    );
}
