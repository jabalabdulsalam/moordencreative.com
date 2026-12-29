import { Head, Link } from '@inertiajs/react';
import { Package, Pencil, Plus } from 'lucide-react';
import PackageController from '@/actions/App/Http/Controllers/Admin/PackageController';
import ConfirmDelete from '@/components/confirm-delete';
import Heading from '@/components/heading';
import { Panel, PanelEmpty } from '@/components/panel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatPackagePrice } from '@/lib/format';
import admin from '@/routes/admin';

type PackageRow = {
    id: number;
    name: string;
    price: number | null;
    is_starting_price: boolean;
    duration: string | null;
    revisions: number | null;
    features: string[];
    is_visible: boolean;
    is_popular: boolean;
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

                <Panel
                    icon={Package}
                    title="Semua paket"
                    action={`${packages.length} paket`}
                >
                    {packages.length === 0 ? (
                        <PanelEmpty>Belum ada paket.</PanelEmpty>
                    ) : (
                        <Table className="min-w-[520px]">
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead>Paket</TableHead>
                                    <TableHead className="text-right">
                                        Harga
                                    </TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Aksi
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {packages.map((pkg) => (
                                    <TableRow key={pkg.id}>
                                        <TableCell className="max-w-0 min-w-44">
                                            <Link
                                                href={PackageController.edit(
                                                    pkg.id,
                                                )}
                                                className="block truncate font-medium text-foreground hover:underline"
                                            >
                                                {pkg.name}
                                            </Link>
                                            <span className="block truncate text-xs text-muted-foreground">
                                                {[
                                                    pkg.duration,
                                                    pkg.revisions !== null &&
                                                        `${pkg.revisions}× revisi`,
                                                    `${pkg.features.length} poin isi`,
                                                ]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right font-medium whitespace-nowrap tabular-nums">
                                            {formatPackagePrice(
                                                pkg.price,
                                                pkg.is_starting_price,
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-1">
                                                {pkg.is_popular && (
                                                    <Badge>Rekomendasi</Badge>
                                                )}
                                                <Badge
                                                    variant={
                                                        pkg.is_visible
                                                            ? 'outline'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {pkg.is_visible
                                                        ? 'Tampil'
                                                        : 'Disembunyikan'}
                                                </Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2 whitespace-nowrap">
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="sm"
                                                >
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
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </Panel>
            </div>
        </>
    );
}

PackagesIndex.layout = {
    breadcrumbs: [{ title: 'Paket', href: admin.packages.index() }],
};
