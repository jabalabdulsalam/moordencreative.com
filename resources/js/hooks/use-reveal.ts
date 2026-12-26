import { useEffect } from 'react';

const STAGGER_MS = 60;
const MAX_STAGGER = 5;

/**
 * Memunculkan elemen [data-reveal] saat masuk layar. Anak langsung dari [data-reveal-stagger]
 * ikut muncul berurutan. Dijalankan ulang setiap halaman berganti (key).
 */
export function useReveal(root: HTMLElement | null, key: string): void {
    useEffect(() => {
        if (!root || !('IntersectionObserver' in window)) {
            return;
        }

        root.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach(
            (group) => {
                Array.from(group.children).forEach((child, index) => {
                    const el = child as HTMLElement;
                    el.dataset.reveal = '';
                    el.style.setProperty(
                        '--reveal-delay',
                        `${Math.min(index, MAX_STAGGER) * STAGGER_MS}ms`,
                    );
                });
            },
        );

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-revealed');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
        );

        root.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) =>
            observer.observe(el),
        );
        root.classList.add('reveal-ready');

        return () => observer.disconnect();
    }, [root, key]);
}
