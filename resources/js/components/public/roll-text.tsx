import type { ReactNode } from 'react';

/** Teks naik keluar dan salinannya naik masuk saat elemen induk (.group) disorot. */
export default function RollText({ children }: { children: ReactNode }) {
    return (
        <span className="relative block overflow-hidden">
            <span className="block transition-transform duration-500 ease-[var(--ease-expo)] group-hover:-translate-y-full motion-reduce:transition-none">
                {children}
            </span>
            <span
                aria-hidden
                className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-y-0 motion-reduce:transition-none"
            >
                {children}
            </span>
        </span>
    );
}
