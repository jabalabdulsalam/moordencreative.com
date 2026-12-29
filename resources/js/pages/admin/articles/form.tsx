import { Form, Head, Link, setLayoutProps } from '@inertiajs/react';
import ArticleController from '@/actions/App/Http/Controllers/Admin/ArticleController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import admin from '@/routes/admin';

type ArticleForm = {
    id: number;
    title: string;
    slug: string;
    category: string | null;
    excerpt: string;
    body: string;
    published_at: string | null;
    cover_url: string | null;
};

const fieldClass =
    'rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

export default function ArticleFormPage({
    article,
}: {
    article: ArticleForm | null;
}) {
    const action = article
        ? ArticleController.update.form(article.id)
        : ArticleController.store.form();

    const title = article ? 'Ubah artikel' : 'Tulis artikel';

    setLayoutProps({
        breadcrumbs: [
            { title: 'Jurnal', href: admin.articles.index() },
            { title, href: admin.articles.index() },
        ],
    });

    return (
        <>
            <Head title={title} />
            <div className="flex max-w-3xl flex-col gap-6 p-6 lg:p-8">
                <Heading title={article ? 'Ubah artikel' : 'Tulis artikel'} />
                <Form {...action} className="flex flex-col gap-5">
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-1.5">
                                <Label htmlFor="title">Judul</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    defaultValue={article?.title}
                                    required
                                />
                                <InputError message={errors.title} />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="slug">Slug</Label>
                                    <Input
                                        id="slug"
                                        name="slug"
                                        defaultValue={article?.slug}
                                        required
                                        placeholder="cara-memilih-domain"
                                        aria-describedby="slug-hint"
                                    />
                                    <p
                                        id="slug-hint"
                                        className="text-sm text-muted-foreground"
                                    >
                                        Huruf kecil, angka, dan tanda hubung.
                                    </p>
                                    <InputError message={errors.slug} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="category">
                                        Kategori (opsional)
                                    </Label>
                                    <Input
                                        id="category"
                                        name="category"
                                        defaultValue={article?.category ?? ''}
                                        placeholder="Panduan"
                                        maxLength={60}
                                    />
                                    <InputError message={errors.category} />
                                </div>
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="excerpt">
                                    Ringkasan (tampil di kartu dan hasil
                                    pencarian)
                                </Label>
                                <textarea
                                    id="excerpt"
                                    name="excerpt"
                                    rows={2}
                                    maxLength={300}
                                    defaultValue={article?.excerpt}
                                    required
                                    className={fieldClass}
                                />
                                <InputError message={errors.excerpt} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="body">Isi artikel</Label>
                                <p className="text-sm text-muted-foreground">
                                    Pisahkan paragraf dengan satu baris kosong.
                                    Awali baris dengan <code>## </code> untuk
                                    subjudul.
                                </p>
                                <textarea
                                    id="body"
                                    name="body"
                                    rows={16}
                                    defaultValue={article?.body}
                                    required
                                    className={fieldClass}
                                />
                                <InputError message={errors.body} />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="published_at">
                                        Tanggal terbit
                                    </Label>
                                    <Input
                                        id="published_at"
                                        name="published_at"
                                        type="date"
                                        aria-describedby="published_at-hint"
                                        defaultValue={
                                            article?.published_at ?? ''
                                        }
                                    />
                                    <p
                                        id="published_at-hint"
                                        className="text-sm text-muted-foreground"
                                    >
                                        Kosongkan untuk menyimpan sebagai draf.
                                        Tanggal di masa depan berarti terjadwal.
                                    </p>
                                    <InputError message={errors.published_at} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="cover">
                                        Gambar sampul (opsional)
                                    </Label>
                                    {article?.cover_url && (
                                        <img
                                            src={article?.cover_url}
                                            alt="Sampul saat ini"
                                            className="h-24 w-auto rounded-lg border object-cover"
                                        />
                                    )}
                                    <Input
                                        id="cover"
                                        name="cover"
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.webp"
                                        aria-describedby="cover-hint"
                                    />
                                    <p
                                        id="cover-hint"
                                        className="text-sm text-muted-foreground"
                                    >
                                        JPG, PNG, atau WebP, 1200 × 630 px,
                                        maksimal 400 KB.
                                        {article?.cover_url &&
                                            ' Kosongkan jika tidak diganti.'}
                                    </p>
                                    <InputError message={errors.cover} />
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button disabled={processing}>
                                    {processing ? 'Menyimpan…' : 'Simpan'}
                                </Button>
                                <Button asChild variant="ghost">
                                    <Link href={admin.articles.index()}>
                                        Batal
                                    </Link>
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}
