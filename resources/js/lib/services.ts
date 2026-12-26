import { usePage } from '@inertiajs/react';
import {
    Building2,
    Code,
    Factory,
    Newspaper,
    Ship,
    ShoppingCart,
    Store,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import services from '@/routes/services';

const icons: Record<string, LucideIcon> = {
    building: Building2,
    factory: Factory,
    newspaper: Newspaper,
    ship: Ship,
    store: Store,
    'shopping-cart': ShoppingCart,
    code: Code,
};

export function serviceIcon(name: string): LucideIcon {
    return icons[name] ?? Code;
}

/** Daftar layanan dari config/layanan.php (prop bersama), siap dipakai menu dan beranda. */
export function useServices() {
    return usePage().props.services.map((service) => ({
        ...service,
        icon: serviceIcon(service.icon),
        href: services.show(service.slug).url,
    }));
}
