import type { FaqData } from '@/types/public';

export default function FaqList({ faqs }: { faqs: FaqData[] }) {
    return (
        <div className="flex flex-col divide-y rounded-2xl border bg-card">
            {faqs.map((faq) => (
                <details key={faq.id} className="group p-5">
                    <summary className="cursor-pointer list-none font-heading font-semibold text-foreground marker:hidden">
                        <span className="flex items-center justify-between gap-4">
                            {faq.question}
                            <span
                                aria-hidden
                                className="text-xl text-muted-foreground transition-transform duration-150 group-open:rotate-45"
                            >
                                +
                            </span>
                        </span>
                    </summary>
                    <p className="mt-3 whitespace-pre-line">{faq.answer}</p>
                </details>
            ))}
        </div>
    );
}
