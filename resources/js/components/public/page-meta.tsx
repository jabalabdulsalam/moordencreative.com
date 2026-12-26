import { Head } from '@inertiajs/react';
import type { PageMetaData } from '@/types/public';

export default function PageMeta({ meta }: { meta: PageMetaData }) {
    return (
        <Head title={meta.title}>
            <meta
                head-key="description"
                name="description"
                content={meta.description}
            />
        </Head>
    );
}
