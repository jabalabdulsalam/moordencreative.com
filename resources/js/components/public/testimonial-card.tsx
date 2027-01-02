import { ExternalLink, Quote, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TestimonialData } from '@/types/public';

export default function TestimonialCard({
    testimonial,
    flipped = false,
}: {
    testimonial: TestimonialData;
    flipped?: boolean;
}) {
    const initials = testimonial.client_name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    return (
        <article className="grid overflow-hidden rounded-3xl border bg-card transition-colors duration-200 hover:border-primary md:grid-cols-2">
            <div
                className={cn(
                    'aspect-[16/10] overflow-hidden bg-surface md:aspect-auto',
                    flipped && 'md:order-2',
                )}
            >
                {testimonial.screenshot_url && (
                    <img
                        src={testimonial.screenshot_url}
                        alt={`Tampilan website ${testimonial.website_label}`}
                        loading="lazy"
                        width={1200}
                        height={750}
                        className="size-full object-cover object-top"
                    />
                )}
            </div>
            <div className="flex flex-col gap-5 p-7 md:p-10">
                <div className="flex items-center gap-3">
                    <Quote
                        className="size-7 fill-primary/15 text-primary"
                        aria-hidden
                    />
                    {testimonial.rating !== null && (
                        <span
                            role="img"
                            className="flex gap-0.5"
                            aria-label={`Rating ${testimonial.rating} dari 5`}
                        >
                            {Array.from({ length: 5 }, (_, i) => (
                                <Star
                                    key={i}
                                    className={cn(
                                        'size-4',
                                        i < (testimonial.rating ?? 0)
                                            ? 'fill-highlight text-highlight'
                                            : 'text-border',
                                    )}
                                    aria-hidden
                                />
                            ))}
                        </span>
                    )}
                </div>
                <blockquote className="text-lead text-foreground italic">
                    “{testimonial.quote}”
                </blockquote>
                <div className="mt-auto flex items-center gap-3 border-t pt-5">
                    {testimonial.photo_url ? (
                        <img
                            src={testimonial.photo_url}
                            alt=""
                            className="size-11 rounded-full object-cover"
                        />
                    ) : (
                        <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft font-bold text-primary">
                            {initials}
                        </span>
                    )}
                    <div className="min-w-0">
                        <p className="font-semibold text-foreground">
                            {testimonial.client_name}
                            {testimonial.business_name && (
                                <span className="font-normal text-muted-foreground">
                                    {' '}
                                    · {testimonial.business_name}
                                </span>
                            )}
                        </p>
                        <a
                            href={testimonial.website_url}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="link-underline inline-flex items-center gap-1 text-sm text-primary italic"
                        >
                            {testimonial.website_label}
                            <ExternalLink className="size-3.5" aria-hidden />
                        </a>
                    </div>
                </div>
            </div>
        </article>
    );
}
