import { Head, Link } from "@inertiajs/react";
import { Pencil, Plus } from "lucide-react";
import PackageController from "@/actions/App/Http/Controllers/Admin/PackageController";
import ConfirmDelete from "@/components/confirm-delete";
import Heading from "@/components/heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPackagePrice } from "@/lib/format";
import admin from "@/routes/admin";

type PackageRow = {
    id: number;
    name: string;
    price: number | null;
    is_starting_price: boolean;
    duration: string | null;
    revisions: number | null;
    features: string[];
    is_visible: boolean;
};

export default function PackagesIndex({
    packages,
}: {
    packages: PackageRow[];
}) {
    return (
        <>
            <Head title="Paket" />
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 lg:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Paket"
                        description="Paket harga yang tampil di situs."
                    />
                    <Button asChild>
                        <Link href={PackageController.create()}>
                            <Plus /> Tambah paket
                        </Link>
                    </Button>
                </div>

                {packages.length === 0 ? (
                    <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                        Belum ada paket.
                    </p>
                ) : (
                    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {packages.map((pkg) => (
                            <li
                                key={pkg.id}
                                className="flex flex-col gap-3 rounded-2xl border bg-card p-5"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <h3 className="text-base">{pkg.name}</h3>
                                    <Badge
                                        variant={
                                            pkg.is_visible
                                                ? "outline"
                                                : "secondary"
                                        }
                                    >
                                        {pkg.is_visible
                                            ? "Tampil"
                                            : "Disembunyikan"}
                                    </Badge>
                                </div>
                                <p className="font-heading text-2xl font-bold text-foreground">
                                    {formatPackagePrice(
                                        pkg.price,
                                        pkg.is_starting_price,
                                    )}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {[
                                        pkg.duration,
                                        pkg.revisions !== null &&
                                            `${pkg.revisions}× revisi`,
                                        `${pkg.features.length} poin isi`,
                                    ]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </p>
                                <div className="mt-auto flex gap-2">
                                    <Button asChild variant="outline" size="sm">
                                        <Link
                                            href={PackageController.edit(
                                                pkg.id,
                                            )}
                                        >
                                            <Pencil /> Ubah
                                        </Link>
                                    </Button>
                                    <ConfirmDelete
                                        action={PackageController.destroy(
                                            pkg.id,
                                        )}
                                        itemName={pkg.name}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

PackagesIndex.layout = {
    breadcrumbs: [{ title: "Paket", href: admin.packages.index() }],
};
