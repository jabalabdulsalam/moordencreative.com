import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Gaya tabel mengikuti tabel "Pesanan terbaru" di Ringkasan.
export function Table({ className, ...props }: ComponentProps<"table">) {
    return (
        <div className="overflow-x-auto">
            <table className={cn("w-full text-sm", className)} {...props} />
        </div>
    );
}

export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
    return <thead className={cn("border-b", className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
    return <tbody className={cn("divide-y", className)} {...props} />;
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
    return (
        <tr
            className={cn("transition-colors hover:bg-muted/50", className)}
            {...props}
        />
    );
}

export function TableHead({ className, ...props }: ComponentProps<"th">) {
    return (
        <th
            className={cn(
                "px-3 py-2.5 text-left text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
                className,
            )}
            {...props}
        />
    );
}

export function TableCell({ className, ...props }: ComponentProps<"td">) {
    return (
        <td
            className={cn(
                "px-3 py-3 align-middle first:pl-5 last:pr-5",
                className,
            )}
            {...props}
        />
    );
}
