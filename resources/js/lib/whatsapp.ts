export function whatsappUrl(number: string | null, text: string): string {
    return `https://wa.me/${number ?? ''}?text=${encodeURIComponent(text)}`;
}
