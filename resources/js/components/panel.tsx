import type { ComponentType, ReactNode } from 'react';

// Kartu berbingkai dengan baris judul, dipakai Ringkasan dan halaman daftar admin.
export function Panel({
    icon: Icon,
    title,
    action,
    children,
}: {
    icon?: ComponentType<{ className?: string }>;
    title: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="flex flex-col overflow-hidden rounded-xl border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-5 py-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    {Icon && <Icon className="size-4 text-muted-foreground" />}
                    {title}
                </h2>
                {typeof action === 'string' ? (
                    <span className="text-xs text-muted-foreground">
                        {action}
                    </span>
                ) : (
                    action
                )}
            </div>
            {children}
        </section>
    );
}

export function PanelEmpty({ children }: { children: ReactNode }) {
    return <p className="p-5 text-sm text-muted-foreground">{children}</p>;
}
