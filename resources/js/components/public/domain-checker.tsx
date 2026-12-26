import { Link } from '@inertiajs/react';
import { CircleCheck, CircleHelp, CircleX, Globe, Search } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { whatsappUrl } from '@/lib/whatsapp';
import domainRoutes from '@/routes/domain';
import order from '@/routes/order';

type Result =
    | { domain: string; status: 'available' | 'taken' | 'unknown' }
    | { error: string };

type PackageOption = { id: number; name: string; slug: string };

export default function DomainChecker({
    whatsapp,
    packages,
    onCheck,
}: {
    whatsapp: string | null;
    packages: PackageOption[];
    onCheck?: () => void;
}) {
    const [value, setValue] = useState('');
    const [result, setResult] = useState<Result | null>(null);
    const [checking, setChecking] = useState(false);

    async function check(event: FormEvent) {
        event.preventDefault();
        onCheck?.();
        setChecking(true);
        setResult(null);

        try {
            const response = await fetch(
                domainRoutes.check({ query: { domain: value } }).url,
                { headers: { Accept: 'application/json' } },
            );
            const body = await response.json();
            setResult(
                response.ok
                    ? body
                    : {
                          error:
                              response.status === 429
                                  ? 'Terlalu banyak pengecekan. Coba lagi sebentar lagi.'
                                  : body.message,
                      },
            );
        } catch {
            setResult({ error: 'Pengecekan gagal karena koneksi. Coba lagi.' });
        } finally {
            setChecking(false);
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <form onSubmit={check} className="flex flex-col gap-3 sm:flex-row">
                <label htmlFor="domain-check" className="sr-only">
                    Nama domain
                </label>
                <div className="relative flex-1">
                    <Globe
                        className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-primary"
                        aria-hidden
                    />
                    <input
                        id="domain-check"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        required
                        placeholder="Ketik nama domain, misal: tokoloen.com"
                        autoComplete="off"
                        autoCapitalize="none"
                        aria-invalid={!!(result && 'error' in result)}
                        aria-describedby="domain-check-result"
                        className="h-13 w-full rounded-xl border border-input bg-background pr-4 pl-12 text-base shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none aria-invalid:border-primary"
                    />
                </div>
                <Button
                    type="submit"
                    size="lg"
                    disabled={checking}
                    className="h-13 rounded-xl px-7 font-semibold"
                >
                    {checking ? <Spinner /> : <Search />} Cari Domain
                </Button>
            </form>

            <div id="domain-check-result" aria-live="polite">
                {result && 'error' in result && (
                    <p className="text-sm font-semibold text-primary">
                        {result.error}
                    </p>
                )}

                {result &&
                    'status' in result &&
                    result.status === 'available' && (
                        <div className="flex flex-col gap-4 rounded-xl border border-light-green bg-light-green/40 p-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <p className="flex items-center gap-2 font-bold text-jade">
                                    <CircleCheck
                                        className="size-5"
                                        aria-hidden
                                    />
                                    Domain masih tersedia
                                </p>
                                <p className="text-sm text-jade">
                                    Pesan website dengan domain{' '}
                                    <strong>{result.domain}</strong> sebelum
                                    didaftarkan orang lain.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {packages.length > 0 ? (
                                    packages.map((pkg) => (
                                        <Button
                                            key={pkg.id}
                                            asChild
                                            className="rounded-xl font-semibold"
                                        >
                                            <Link
                                                href={order.create({
                                                    query: {
                                                        domain: result.domain,
                                                        paket: pkg.slug,
                                                    },
                                                })}
                                            >
                                                Pesan paket {pkg.name}
                                            </Link>
                                        </Button>
                                    ))
                                ) : (
                                    <Button
                                        asChild
                                        className="rounded-xl font-semibold"
                                    >
                                        <Link
                                            href={order.create({
                                                query: {
                                                    domain: result.domain,
                                                },
                                            })}
                                        >
                                            Pesan dengan domain ini
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}

                {result && 'status' in result && result.status === 'taken' && (
                    <div className="rounded-xl border border-pink bg-primary-soft p-4">
                        <p className="flex items-center gap-2 font-bold text-ginger">
                            <CircleX className="size-5" aria-hidden />
                            Domain sudah dipakai
                        </p>
                        <p className="text-sm text-foreground">
                            {result.domain} sudah dimiliki orang lain. Coba
                            variasi lain, misalnya tambahkan nama kota atau
                            pakai .id.
                        </p>
                    </div>
                )}

                {result &&
                    'status' in result &&
                    result.status === 'unknown' && (
                        <div className="rounded-xl border bg-surface p-4">
                            <p className="flex items-center gap-2 font-bold text-foreground">
                                <CircleHelp
                                    className="size-5 text-subtle"
                                    aria-hidden
                                />
                                Belum bisa dipastikan
                            </p>
                            <p className="text-sm">
                                Kami belum bisa mengecek {result.domain} secara
                                otomatis.{' '}
                                {whatsapp && (
                                    <a
                                        href={whatsappUrl(
                                            whatsapp,
                                            `Halo, apakah domain ${result.domain} masih tersedia?`,
                                        )}
                                        className="font-semibold text-foreground underline underline-offset-4"
                                    >
                                        Tanyakan via WhatsApp, kami cek manual
                                    </a>
                                )}
                            </p>
                        </div>
                    )}
            </div>
        </div>
    );
}
