import { Link } from '@inertiajs/react';
import {
    BriefcaseBusiness,
    Inbox,
    Users,
    LayoutGrid,
    LayoutTemplate,
    MessageSquareQuote,
    Newspaper,
    Package,
    Settings,
    Tags,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import admin from '@/routes/admin';
import type { NavItem } from '@/types';

const navGroups: { label: string; items: (NavItem & { exact?: boolean })[] }[] =
    [
        {
            label: 'Operasional',
            items: [
                {
                    title: 'Ringkasan',
                    href: dashboard(),
                    icon: LayoutGrid,
                    exact: true,
                },
                { title: 'Pesanan', href: admin.orders.index(), icon: Inbox },
                { title: 'Klien', href: admin.clients.index(), icon: Users },
            ],
        },
        {
            label: 'Katalog',
            items: [
                {
                    title: 'Template',
                    href: admin.templates.index(),
                    icon: LayoutTemplate,
                },
                {
                    title: 'Kategori',
                    href: admin.categories.index(),
                    icon: Tags,
                },
                { title: 'Paket', href: admin.packages.index(), icon: Package },
            ],
        },
        {
            label: 'Konten situs',
            items: [
                {
                    title: 'Portofolio',
                    href: admin.portfolios.index(),
                    icon: BriefcaseBusiness,
                },
                {
                    title: 'Testimoni',
                    href: admin.testimonials.index(),
                    icon: MessageSquareQuote,
                },
                {
                    title: 'Jurnal',
                    href: admin.articles.index(),
                    icon: Newspaper,
                },
            ],
        },
        {
            label: 'Situs',
            items: [
                {
                    title: 'Pengaturan',
                    href: admin.settings.edit(),
                    icon: Settings,
                },
            ],
        },
    ];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {navGroups.map((group) => (
                    <NavMain
                        key={group.label}
                        label={group.label}
                        items={group.items}
                    />
                ))}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
