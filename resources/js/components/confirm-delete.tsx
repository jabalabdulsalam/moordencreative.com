import { router } from '@inertiajs/react';
import type { RouteDefinition } from '@/wayfinder';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';

export default function ConfirmDelete({
    action,
    itemName,
    description = 'Data yang dihapus tidak bisa dikembalikan. Jika hanya ingin menyembunyikan dari situs, ubah status tampilnya.',
}: {
    action: RouteDefinition<'delete'>;
    itemName: string;
    description?: string;
}) {
    const [processing, setProcessing] = useState(false);

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    aria-label={`Hapus ${itemName}`}
                >
                    <Trash2 /> Hapus
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>Hapus {itemName}?</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Batal</Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        disabled={processing}
                        onClick={() =>
                            router.delete(action.url, {
                                preserveScroll: true,
                                onStart: () => setProcessing(true),
                                onFinish: () => setProcessing(false),
                                onError: (errors) =>
                                    toast.error(Object.values(errors)[0]),
                            })
                        }
                    >
                        Ya, hapus
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
