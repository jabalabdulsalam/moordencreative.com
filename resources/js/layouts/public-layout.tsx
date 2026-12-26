import { Link, usePage } from "@inertiajs/react";
import {
    ArrowRight,
    Clock,
    LogIn,
    Mail,
    Menu,
    MessageCircle,
} from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import AppLogoIcon from "@/components/app-logo-icon";
import RollText from "@/components/public/roll-text";
import Ticker from "@/components/public/ticker";
import { Button } from "@/components/ui/button";
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { useReveal } from "@/hooks/use-reveal";
import { useServices } from "@/lib/services";
import { cn } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";
import {
    contact as contactRoute,
    faq,
    home,
    legal,
    login,
    packages,
    portfolio,
} from "@/routes";
import catalog from "@/routes/catalog";
import journal from "@/routes/journal";
import order from "@/routes/order";

const nav = [
    { label: "Cari Design", href: catalog.index().url },
    { label: "Layanan", href: packages().url, dropdown: true },
    { label: "Portofolio", href: portfolio().url },
    {
        label: "Tutorial",
        href: journal.index({ query: { kategori: "Tutorial" } }).url,
    },
    { label: "Pertanyaan", href: faq().url },
    { label: "Blog", href: journal.index().url },
];

/** Menu aktif: cocokkan alamat lengkap dulu (untuk Tutorial ber-query), lalu jalurnya saja. */
function activeHref(pageUrl: string): string | undefined {
    const path = pageUrl.split(/[?#]/)[0];

    if (path.startsWith("/layanan/")) {
        return packages().url;
    }

    return (
        nav.find((item) => item.href === pageUrl)?.href ??
        nav.find((item) => !item.href.includes("?") && item.href === path)?.href
    );
}

/** Tautan berisi # memakai <a> biasa agar browser menggulir ke bagian yang dituju. */
function NavLink({
    href,
    className,
    children,
    ...props
}: {
    href: string;
    className: string;
    children: ReactNode;
    "aria-current"?: "page";
}) {
    return href.includes("#") ? (
        <a href={href} className={className} {...props}>
            {children}
        </a>
    ) : (
        <Link href={href} className={className} {...props}>
            {children}
        </Link>
    );
}

const mobileLinkClass =
    "block rounded-xl px-3 py-3 font-medium text-foreground transition-colors duration-150 hover:bg-accent aria-[current=page]:text-primary";

/** Salinan tebal tak terlihat menahan lebar label, agar menu tidak bergeser saat teks menebal ketika disorot. */
function NavLabel({ children }: { children: ReactNode }) {
    return (
        <span className="inline-grid">
            <span
                aria-hidden
                className="invisible col-start-1 row-start-1 font-bold"
            >
                {children}
            </span>
            <span className="col-start-1 row-start-1">{children}</span>
        </span>
    );
}

function Brand({ inverted = false }: { inverted?: boolean }) {
    return (
        <Link
            href={home()}
            className={cn(
                "flex items-center gap-2 font-heading text-lg font-bold whitespace-nowrap",
                inverted ? "text-white" : "text-foreground",
            )}
        >
            <AppLogoIcon className="size-8 text-logo" aria-hidden />
            Moorden Creative
        </Link>
    );
}

function FooterColumn({
    title,
    links,
}: {
    title: string;
    links: { label: string; href: string }[];
}) {
    return (
        <nav aria-label={title} className="flex flex-col gap-3 text-sm">
            <h3 className="mb-1 text-sm tracking-[0.08em] text-white uppercase">
                {title}
            </h3>
            {links.map((link) => (
                <Link
                    key={link.label}
                    href={link.href}
                    className="link-underline w-fit text-white/70 transition-colors duration-150 hover:text-white"
                >
                    {link.label}
                </Link>
            ))}
        </nav>
    );
}

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { contact, name } = usePage().props;
    const pageUrl = usePage().url;
    const services = useServices();
    const [root, setRoot] = useState<HTMLDivElement | null>(null);
    useReveal(root, pageUrl);
    const waLink = whatsappUrl(
        contact.whatsapp,
        "Halo Moorden Creative, saya ingin bertanya tentang pembuatan website.",
    );
    const contactCards = [
        contact.whatsapp && {
            icon: MessageCircle,
            label: "WhatsApp",
            value: `+${contact.whatsapp}`,
            href: waLink,
        },
        contact.email && {
            icon: Mail,
            label: "Email",
            value: contact.email,
            href: `mailto:${contact.email}`,
        },
        contact.hours && {
            icon: Clock,
            label: "Jam layanan",
            value: contact.hours,
        },
    ].filter((card) => !!card);

    return (
        <div
            ref={setRoot}
            className="light flex min-h-screen flex-col bg-background font-sans text-muted-foreground"
        >
            <Ticker />

            <header className="sticky top-3 z-40 px-4 pt-3">
                <div className="mx-auto flex h-16 max-w-300 items-center justify-between gap-4 rounded-2xl border bg-background/90 px-4 shadow-card backdrop-blur md:px-6">
                    <Brand />

                    <NavigationMenu
                        viewport={false}
                        aria-label="Menu utama"
                        className="hidden lg:flex"
                    >
                        <NavigationMenuList className="gap-5 xl:gap-8">
                            {nav.map((item) => {
                                const current =
                                    activeHref(pageUrl) === item.href
                                        ? "page"
                                        : undefined;
                                const linkClass =
                                    "group text-base font-medium whitespace-nowrap text-foreground/80 transition-colors duration-150 hover:font-bold hover:text-foreground aria-[current=page]:text-primary";

                                return (
                                    <NavigationMenuItem key={item.href}>
                                        {item.dropdown ? (
                                            <>
                                                <NavigationMenuTrigger
                                                    aria-current={current}
                                                    className={cn(
                                                        linkClass,
                                                        "h-auto bg-transparent p-0 font-medium hover:bg-transparent focus:bg-transparent aria-[current=page]:text-primary data-[state=open]:bg-transparent data-[state=open]:font-bold data-[state=open]:text-foreground",
                                                    )}
                                                >
                                                    <NavLabel>
                                                        {item.label}
                                                    </NavLabel>
                                                </NavigationMenuTrigger>
                                                <NavigationMenuContent className="left-1/2 mt-5! -translate-x-1/2 rounded-2xl! border bg-background! p-3! shadow-brand! md:w-[372px]">
                                                    <ul className="grid gap-1">
                                                        {services.map(
                                                            ({
                                                                icon: Icon,
                                                                title,
                                                                summary,
                                                                href,
                                                            }) => {
                                                                const active =
                                                                    pageUrl.split(
                                                                        /[?#]/,
                                                                    )[0] ===
                                                                    href;

                                                                return (
                                                                    <li
                                                                        key={
                                                                            title
                                                                        }
                                                                    >
                                                                        <NavigationMenuLink
                                                                            asChild
                                                                            active={
                                                                                active
                                                                            }
                                                                        >
                                                                            <Link
                                                                                href={
                                                                                    href
                                                                                }
                                                                                aria-current={
                                                                                    active
                                                                                        ? "page"
                                                                                        : undefined
                                                                                }
                                                                                className="group/item flex-row items-center gap-3 rounded-xl p-3 hover:bg-transparent focus:bg-transparent data-active:bg-primary-soft data-active:hover:bg-primary-soft data-active:focus:bg-primary-soft"
                                                                            >
                                                                                <span
                                                                                    className={cn(
                                                                                        "flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors duration-150",
                                                                                        active
                                                                                            ? "bg-primary text-white"
                                                                                            : "bg-primary-soft text-primary group-hover/item:bg-primary group-hover/item:text-white group-focus-visible/item:bg-primary group-focus-visible/item:text-white",
                                                                                    )}
                                                                                >
                                                                                    <Icon
                                                                                        className="size-5 text-current"
                                                                                        aria-hidden
                                                                                    />
                                                                                </span>
                                                                                <span className="flex flex-1 flex-col gap-0.5">
                                                                                    <span
                                                                                        className={cn(
                                                                                            "font-semibold",
                                                                                            active
                                                                                                ? "text-primary"
                                                                                                : "text-foreground",
                                                                                        )}
                                                                                    >
                                                                                        {
                                                                                            title
                                                                                        }
                                                                                    </span>
                                                                                    <span className="text-sm leading-snug text-muted-foreground">
                                                                                        {
                                                                                            summary
                                                                                        }
                                                                                    </span>
                                                                                </span>
                                                                                <ArrowRight
                                                                                    className="size-4 shrink-0 -translate-x-1 text-primary opacity-0 transition-[opacity,translate] duration-200 group-hover/item:translate-x-0 group-hover/item:opacity-100 group-focus-visible/item:translate-x-0 group-focus-visible/item:opacity-100"
                                                                                    aria-hidden
                                                                                />
                                                                            </Link>
                                                                        </NavigationMenuLink>
                                                                    </li>
                                                                );
                                                            },
                                                        )}
                                                    </ul>
                                                    <NavigationMenuLink asChild>
                                                        <Link
                                                            href={item.href}
                                                            className="group mt-2 flex-row items-center justify-between rounded-xl bg-surface px-4 py-3 text-sm font-semibold text-foreground hover:bg-primary-soft hover:text-primary focus:bg-primary-soft"
                                                        >
                                                            Bandingkan semua
                                                            paket dan harga
                                                            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                                                        </Link>
                                                    </NavigationMenuLink>
                                                </NavigationMenuContent>
                                            </>
                                        ) : (
                                            <NavLink
                                                href={item.href}
                                                aria-current={current}
                                                className={linkClass}
                                            >
                                                <NavLabel>
                                                    <RollText>
                                                        {item.label}
                                                    </RollText>
                                                </NavLabel>
                                            </NavLink>
                                        )}
                                    </NavigationMenuItem>
                                );
                            })}
                        </NavigationMenuList>
                    </NavigationMenu>

                    <div className="hidden items-center gap-2 lg:flex">
                        <Button
                            asChild
                            variant="outline"
                            className="font-semibold"
                        >
                            <Link href={login()} className="group">
                                <LogIn /> <RollText>Masuk</RollText>
                            </Link>
                        </Button>
                        <Button asChild className="font-semibold">
                            <Link href={order.create()} className="group">
                                <RollText>Pesan Website</RollText>{" "}
                                <ArrowRight />
                            </Link>
                        </Button>
                    </div>

                    <Sheet>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="lg:hidden"
                                aria-label="Buka menu"
                            >
                                <Menu className="size-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="light w-72 p-6">
                            <SheetTitle className="sr-only">Menu</SheetTitle>
                            <nav
                                aria-label="Menu ponsel"
                                className="mt-8 flex flex-col gap-1"
                            >
                                {nav.map((item) => (
                                    <div key={item.href}>
                                        <NavLink
                                            href={item.href}
                                            aria-current={
                                                activeHref(pageUrl) ===
                                                item.href
                                                    ? "page"
                                                    : undefined
                                            }
                                            className={mobileLinkClass}
                                        >
                                            {item.label}
                                        </NavLink>
                                        {item.dropdown && (
                                            <div className="mb-2 ml-3 flex flex-col border-l pl-2">
                                                {services.map((service) => (
                                                    <Link
                                                        key={service.title}
                                                        href={service.href}
                                                        className="rounded-lg px-3 py-2 text-sm text-foreground/80 hover:bg-accent"
                                                    >
                                                        {service.title}
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                                <div className="mt-4 flex flex-col gap-2 border-t pt-5">
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="font-semibold"
                                    >
                                        <Link href={login()}>
                                            <LogIn /> Masuk
                                        </Link>
                                    </Button>
                                    <Button asChild className="font-semibold">
                                        <Link href={order.create()}>
                                            Pesan Website <ArrowRight />
                                        </Link>
                                    </Button>
                                </div>
                            </nav>
                        </SheetContent>
                    </Sheet>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="bg-deep text-white/70">
                <div className="mx-auto grid max-w-300 gap-10 px-4 pt-16 pb-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
                    <div className="flex max-w-sm flex-col gap-3">
                        <Brand inverted />
                        <p className="font-semibold text-white">
                            Website siap tayang untuk UMKM dan lembaga
                        </p>
                        <p className="text-sm leading-relaxed">
                            Anda pilih desainnya, kami kerjakan sampai website
                            bisa dibuka di domain Anda.
                        </p>
                    </div>
                    <FooterColumn
                        title="Jelajahi"
                        links={[
                            {
                                label: "Katalog template",
                                href: catalog.index().url,
                            },
                            {
                                label: "Cek domain",
                                href: `${home().url}#cek-domain`,
                            },
                            { label: "Paket harga", href: packages().url },
                            { label: "Portofolio", href: portfolio().url },
                            {
                                label: "Pesan website",
                                href: order.create().url,
                            },
                        ]}
                    />
                    <FooterColumn
                        title="Bantuan"
                        links={[
                            { label: "Pertanyaan umum", href: faq().url },
                            {
                                label: "Tutorial",
                                href: journal.index({
                                    query: { kategori: "Tutorial" },
                                }).url,
                            },
                            { label: "Blog", href: journal.index().url },
                            { label: "Hubungi kami", href: contactRoute().url },
                        ]}
                    />
                    <FooterColumn
                        title="Legal"
                        links={[
                            {
                                label: "Syarat layanan",
                                href: `${legal().url}#syarat`,
                            },
                            {
                                label: "Kebijakan privasi",
                                href: `${legal().url}#privasi`,
                            },
                            {
                                label: "Kebijakan pengembalian",
                                href: `${legal().url}#pengembalian`,
                            },
                        ]}
                    />
                </div>

                {contactCards.length > 0 && (
                    <div className="mx-auto grid max-w-300 gap-4 px-4 pb-10 md:grid-cols-3">
                        {contactCards.map(
                            ({ icon: Icon, label, value, href }) => {
                                const body = (
                                    <>
                                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                                            <Icon
                                                className="size-5"
                                                aria-hidden
                                            />
                                        </span>
                                        <span className="flex min-w-0 flex-col">
                                            <span className="text-sm text-white/60">
                                                {label}
                                            </span>
                                            <span className="truncate font-semibold text-white">
                                                {value}
                                            </span>
                                        </span>
                                    </>
                                );
                                const className =
                                    "flex min-w-0 items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4";

                                return href ? (
                                    <a
                                        key={label}
                                        href={href}
                                        target={
                                            href.startsWith("http")
                                                ? "_blank"
                                                : undefined
                                        }
                                        rel="noopener noreferrer"
                                        className={cn(
                                            className,
                                            "transition-colors duration-150 hover:bg-white/10",
                                        )}
                                    >
                                        {body}
                                    </a>
                                ) : (
                                    <div key={label} className={className}>
                                        {body}
                                    </div>
                                );
                            },
                        )}
                    </div>
                )}

                <div className="mx-auto max-w-300 border-t border-white/10 px-4 py-6 text-sm text-white/60">
                    © {new Date().getFullYear()} {name}. Semua hak dilindungi.
                </div>
            </footer>

            {contact.whatsapp && (
                <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat WhatsApp"
                    className="fixed right-4 bottom-[18px] z-50 flex size-[54px] items-center justify-center gap-[0.55rem] rounded-full bg-linear-135/srgb from-[#25D366] to-[#16A34A] text-[0.88rem] font-bold text-white shadow-[0_10px_26px_rgb(22_163_74/0.35)] transition-[translate,scale,box-shadow] duration-200 hover:-translate-y-[3px] hover:scale-[1.02] hover:shadow-[0_14px_30px_rgb(22_163_74/0.45)] focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:outline-none sm:right-[22px] sm:bottom-[22px] sm:size-auto sm:px-[1.2rem] sm:py-[0.72rem]"
                >
                    {/* Logo WhatsApp (Simple Icons, CC0). */}
                    <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden
                        className="size-[26px] sm:size-[22px]"
                    >
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                    <span aria-hidden className="hidden sm:inline">
                        Chat WhatsApp
                    </span>
                    <span
                        aria-hidden
                        className="hidden size-2 rounded-full bg-[#BBF7D0] motion-safe:animate-wa-pulse sm:block"
                    />
                </a>
            )}
        </div>
    );
}
