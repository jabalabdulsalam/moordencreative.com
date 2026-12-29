const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

export function formatRupiah(value: number): string {
    // Ejaan baku menulis Rp tanpa spasi: Rp150.000.
    return rupiah.format(value).replace(/\s/g, '');
}

export function formatPackagePrice(
    price: number | null,
    isStartingPrice = false,
): string {
    if (price === null) {
        return 'Konsultasi';
    }

    return isStartingPrice
        ? `Mulai ${formatRupiah(price)}`
        : formatRupiah(price);
}

/** Harga tahun pertama = setup + langganan setahun; langganan minimal 1 tahun. Angka bulanan dibulatkan ke ribuan. */
export function packageSubscription(pkg: {
    price: number | null;
    renewal_fee: number | null;
}): { setup: number; yearly: number; monthly: number } | null {
    if (
        pkg.price === null ||
        pkg.renewal_fee === null ||
        pkg.renewal_fee > pkg.price
    ) {
        return null;
    }

    return {
        setup: pkg.price - pkg.renewal_fee,
        yearly: pkg.renewal_fee,
        monthly: Math.round(pkg.renewal_fee / 12 / 1000) * 1000,
    };
}

export function formatDate(value: string): string {
    return date.format(new Date(value));
}

const relative = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' });

export function timeAgo(value: string): string {
    const minutes = Math.round(
        (new Date(value).getTime() - Date.now()) / 60_000,
    );

    if (Math.abs(minutes) < 60) {
        return relative.format(minutes, 'minute');
    }

    const hours = Math.round(minutes / 60);

    return Math.abs(hours) < 24
        ? relative.format(hours, 'hour')
        : relative.format(Math.round(hours / 24), 'day');
}

const compact = new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    maximumFractionDigits: 1,
});

/** Rupiah ringkas untuk sumbu grafik: Rp1,2 jt, Rp850 rb. */
export function formatRupiahShort(value: number): string {
    return `Rp${compact.format(value)}`;
}
