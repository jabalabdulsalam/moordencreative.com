import { Link, usePage } from "@inertiajs/react";
import { ArrowRight } from "lucide-react";
import { SectionLabel } from "@/components/public/section";
import { Button } from "@/components/ui/button";
import { whatsappUrl } from "@/lib/whatsapp";
import order from "@/routes/order";

export default function CtaPanel({
    number,
    title,
    text,
    orderLabel = "Pesan Website",
}: {
    number: string;
    title: string;
    text: string;
    orderLabel?: string;
}) {
    const { contact } = usePage().props;

    return (
        <section className="py-16 md:py-24 [:not(.bg-surface)+&]:pt-0">
            <div className="mx-auto max-w-300 px-4">
                <div
                    data-reveal
                    className="relative overflow-hidden rounded-3xl bg-deep px-6 py-14 text-center md:px-12 md:py-20"
                >
                    <div
                        aria-hidden
                        className="bg-grid-light absolute inset-0"
                    />
                    <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-5">
                        <SectionLabel number={number} tone="inverted">
                            Mulai hari ini
                        </SectionLabel>
                        <h2 className="text-white">{title}</h2>
                        <p className="text-lead text-white/70">{text}</p>
                        <div className="flex flex-wrap justify-center gap-3 pt-2">
                            <Button
                                asChild
                                size="lg"
                                className="h-12 px-7 font-semibold"
                            >
                                <Link href={order.create()}>
                                    {orderLabel} <ArrowRight />
                                </Link>
                            </Button>
                            {contact.whatsapp && (
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="h-12 border-white/20 bg-transparent px-7 font-semibold text-white hover:bg-white/10 hover:text-white"
                                >
                                    <a
                                        href={whatsappUrl(
                                            contact.whatsapp,
                                            "Halo Moorden Creative, saya ingin bertanya.",
                                        )}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Tanya via WhatsApp
                                    </a>
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
