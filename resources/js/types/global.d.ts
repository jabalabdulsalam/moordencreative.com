import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            contact: {
                whatsapp: string | null;
                email: string | null;
                hours: string | null;
                address: string | null;
            };
            ticker: {
                promo: string | null;
                activity: { category: string; at: string }[];
            } | null;
            services: {
                slug: string;
                title: string;
                audience: string;
                icon: string;
                summary: string;
                text: string;
            }[];
            auth: Auth;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
