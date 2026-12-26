import { usePage } from '@inertiajs/react';
import { Megaphone } from 'lucide-react';
import { timeAgo } from '@/lib/format';

export default function Ticker() {
    const { ticker } = usePage().props;
    const items = [
        ...(ticker?.promo ? [{ promo: true, text: ticker.promo }] : []),
        ...(ticker?.activity ?? []).map((item) => ({
            promo: false,
            text: `Pesanan website ${item.category} baru masuk · ${timeAgo(item.at)}`,
        })),
    ];

    if (items.length === 0) {
        return null;
    }

    const row = (hidden: boolean) => (
        <ul
            aria-hidden={hidden || undefined}
            className="flex shrink-0 items-center"
        >
            {items.map((item, index) => (
                <li
                    key={index}
                    className="flex items-center gap-2 pr-8 whitespace-nowrap"
                >
                    {item.promo ? (
                        <Megaphone
                            className="size-4 text-highlight"
                            aria-hidden
                        />
                    ) : (
                        <span
                            aria-hidden
                            className="size-1.5 rotate-45 bg-highlight"
                        />
                    )}
                    {item.text}
                </li>
            ))}
        </ul>
    );

    return (
        <div className="overflow-hidden bg-deep py-2 text-xs text-white/80">
            <div className="flex w-max animate-ticker hover:[animation-play-state:paused]">
                {row(false)}
                {row(true)}
            </div>
        </div>
    );
}
