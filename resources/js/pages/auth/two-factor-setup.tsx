import { Form, Head, Link, router, setLayoutProps } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { Check, Copy, Download, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import AlertError from '@/components/alert-error';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useClipboard } from '@/hooks/use-clipboard';
import { OTP_MAX_LENGTH, useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { dashboard } from '@/routes';
import { confirm, enable } from '@/routes/two-factor';

type Step = 'install' | 'scan' | 'verify' | 'codes';

const STEPS: Record<Step, { title: string; description: string }> = {
    install: {
        title: 'Pasang aplikasi autentikator',
        description:
            'Akun admin wajib memakai verifikasi dua langkah. Siapkan dulu aplikasinya di ponsel Anda.',
    },
    scan: {
        title: 'Pindai kode QR',
        description:
            'Buka Google Authenticator, ketuk tombol +, lalu pilih "Pindai kode QR".',
    },
    verify: {
        title: 'Masukkan kode 6 digit',
        description:
            'Ketik kode yang sekarang tampil di aplikasi untuk memastikan semuanya tersambung.',
    },
    codes: {
        title: 'Simpan kode cadangan',
        description:
            'Pakai salah satu kode ini untuk masuk kalau ponsel Anda hilang. Setiap kode hanya berlaku sekali.',
    },
};

const ORDER: Step[] = ['install', 'scan', 'verify', 'codes'];

export default function TwoFactorSetup({
    twoFactorEnabled,
}: {
    twoFactorEnabled: boolean;
}) {
    const [chosenStep, setStep] = useState<Step>('install');
    const step = twoFactorEnabled ? 'codes' : chosenStep;

    setLayoutProps(STEPS[step]);

    return (
        <>
            <Head title="Siapkan verifikasi dua langkah" />

            <div className="space-y-6">
                <Progress step={step} />

                {step === 'install' && (
                    <InstallStep onNext={() => setStep('scan')} />
                )}
                {step === 'scan' && (
                    <ScanStep
                        onBack={() => setStep('install')}
                        onNext={() => setStep('verify')}
                    />
                )}
                {step === 'verify' && (
                    <VerifyStep onBack={() => setStep('scan')} />
                )}
                {step === 'codes' && <CodesStep />}
            </div>
        </>
    );
}

function Progress({ step }: { step: Step }) {
    const index = ORDER.indexOf(step);

    return (
        <div className="w-full">
            <p className="mb-2 text-center text-xs text-muted-foreground">
                Langkah {index + 1} dari {ORDER.length}
            </p>
            <div className="flex w-full gap-1.5" aria-hidden="true">
                {ORDER.map((s, i) => (
                    <div
                        key={s}
                        className={`h-1 flex-1 rounded-full ${i <= index ? 'bg-primary' : 'bg-muted'}`}
                    />
                ))}
            </div>
        </div>
    );
}

function InstallStep({ onNext }: { onNext: () => void }) {
    return (
        <div className="space-y-6">
            <div className="flex items-start gap-3 rounded-lg border p-4 text-sm">
                <Smartphone className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                <p>
                    Unduh <strong>Google Authenticator</strong> dari toko
                    aplikasi. Aplikasi ini membuat kode baru setiap 30 detik,
                    dan kode itu diminta setiap kali Anda masuk.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" asChild>
                    <a
                        href="https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2"
                        target="_blank"
                        rel="noreferrer"
                    >
                        Android
                    </a>
                </Button>
                <Button variant="outline" asChild>
                    <a
                        href="https://apps.apple.com/app/google-authenticator/id388497605"
                        target="_blank"
                        rel="noreferrer"
                    >
                        iPhone
                    </a>
                </Button>
            </div>

            <Button className="w-full" onClick={onNext}>
                Aplikasi sudah terpasang
            </Button>
        </div>
    );
}

function ScanStep({
    onBack,
    onNext,
}: {
    onBack: () => void;
    onNext: () => void;
}) {
    const { qrCodeSvg, manualSetupKey, fetchSetupData, errors } =
        useTwoFactorAuth();
    const [copiedText, copy] = useClipboard();

    useEffect(() => {
        router.post(
            enable.url(),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => void fetchSetupData(),
            },
        );
    }, [fetchSetupData]);

    if (errors.length) {
        return <AlertError errors={errors} />;
    }

    return (
        <div className="space-y-6">
            <div className="mx-auto flex aspect-square w-56 items-center justify-center rounded-lg border bg-white p-3">
                {qrCodeSvg ? (
                    <div
                        className="size-full [&_svg]:size-full"
                        dangerouslySetInnerHTML={{ __html: qrCodeSvg }}
                    />
                ) : (
                    <Spinner />
                )}
            </div>

            <div className="space-y-2">
                <p className="text-center text-sm text-muted-foreground">
                    Membuka halaman ini dari ponsel? Salin kunci di bawah, lalu
                    pilih "Masukkan kunci penyiapan" di aplikasi.
                </p>
                <div className="flex overflow-hidden rounded-md border">
                    <input
                        readOnly
                        aria-label="Kunci penyiapan"
                        value={manualSetupKey ?? ''}
                        className="w-full bg-background px-3 py-2 font-mono text-sm outline-none"
                    />
                    <button
                        type="button"
                        disabled={!manualSetupKey}
                        onClick={() => manualSetupKey && copy(manualSetupKey)}
                        className="border-l px-3 hover:bg-muted"
                        aria-label="Salin kunci"
                    >
                        {copiedText === manualSetupKey ? (
                            <Check className="size-4" />
                        ) : (
                            <Copy className="size-4" />
                        )}
                    </button>
                </div>
            </div>

            <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={onBack}>
                    Kembali
                </Button>
                <Button
                    className="flex-1"
                    onClick={onNext}
                    disabled={!qrCodeSvg}
                >
                    Sudah dipindai
                </Button>
            </div>
        </div>
    );
}

function VerifyStep({ onBack }: { onBack: () => void }) {
    const [code, setCode] = useState('');

    return (
        <Form
            {...confirm.form()}
            options={{ preserveState: true }}
            resetOnError
        >
            {({
                processing,
                errors,
            }: {
                processing: boolean;
                errors?: { confirmTwoFactorAuthentication?: { code?: string } };
            }) => (
                <div className="space-y-6">
                    <div className="flex flex-col items-center gap-3">
                        <InputOTP
                            name="code"
                            maxLength={OTP_MAX_LENGTH}
                            onChange={setCode}
                            disabled={processing}
                            pattern={REGEXP_ONLY_DIGITS}
                            autoFocus
                        >
                            <InputOTPGroup>
                                {Array.from(
                                    { length: OTP_MAX_LENGTH },
                                    (_, i) => (
                                        <InputOTPSlot key={i} index={i} />
                                    ),
                                )}
                            </InputOTPGroup>
                        </InputOTP>
                        <InputError
                            message={
                                errors?.confirmTwoFactorAuthentication?.code &&
                                'Kode tidak cocok. Pakai kode terbaru di aplikasi dan pastikan jam ponsel otomatis.'
                            }
                        />
                    </div>

                    <div className="flex gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            onClick={onBack}
                            disabled={processing}
                        >
                            Kembali
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1"
                            disabled={
                                processing || code.length < OTP_MAX_LENGTH
                            }
                        >
                            {processing && <Spinner />}
                            Verifikasi
                        </Button>
                    </div>
                </div>
            )}
        </Form>
    );
}

function CodesStep() {
    const { recoveryCodesList, fetchRecoveryCodes, errors } =
        useTwoFactorAuth();
    const [copiedText, copy] = useClipboard();
    const [saved, setSaved] = useState(false);
    const text = recoveryCodesList.join('\n');

    useEffect(() => {
        void fetchRecoveryCodes();
    }, [fetchRecoveryCodes]);

    const download = () => {
        const url = URL.createObjectURL(
            new Blob([`Kode cadangan moordencreative\n\n${text}\n`], {
                type: 'text/plain',
            }),
        );
        const a = document.createElement('a');
        a.href = url;
        a.download = 'kode-cadangan-moordencreative.txt';
        a.click();
        URL.revokeObjectURL(url);
    };

    if (errors.length) {
        return <AlertError errors={errors} />;
    }

    return (
        <div className="space-y-6">
            <div className="rounded-lg bg-muted p-4">
                {recoveryCodesList.length ? (
                    <ul className="grid gap-1.5 text-center font-mono text-sm">
                        {recoveryCodesList.map((c) => (
                            <li key={c}>{c}</li>
                        ))}
                    </ul>
                ) : (
                    <div className="flex justify-center py-6">
                        <Spinner />
                    </div>
                )}
            </div>

            <div className="grid grid-cols-2 gap-3">
                <Button
                    variant="outline"
                    onClick={() => copy(text)}
                    disabled={!text}
                >
                    {copiedText === text && text ? <Check /> : <Copy />}
                    Salin
                </Button>
                <Button variant="outline" onClick={download} disabled={!text}>
                    <Download />
                    Unduh .txt
                </Button>
            </div>

            <div className="flex items-start gap-3">
                <Checkbox
                    id="saved"
                    checked={saved}
                    onCheckedChange={(v) => setSaved(v === true)}
                />
                <Label htmlFor="saved" className="leading-snug font-normal">
                    Saya sudah menyimpan kode ini di tempat aman, misalnya
                    pengelola kata sandi.
                </Label>
            </div>

            <Button className="w-full" disabled={!saved} asChild={saved}>
                {saved ? (
                    <Link href={dashboard()}>Masuk ke dashboard</Link>
                ) : (
                    'Masuk ke dashboard'
                )}
            </Button>
        </div>
    );
}
