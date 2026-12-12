import { AppLogo } from '@components/AppLogo';
import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import { useRequestContext } from 'hono/jsx-renderer';

interface Nav {
    href: string;
    label: string;
    icon: string;
}

const NavItem: FC<{ item: Nav }> = ({ item }) => {
    const c = useRequestContext();
    const currentPath = c.req.path;
    const isActive =
        item.href === '/dealer/management/dashboard'
            ? currentPath === item.href
            : currentPath.startsWith(item.href);

    return (
        <li>
            <a
                href={item.href}
                class={`is-drawer-close:tooltip is-drawer-close:tooltip-right ${isActive ? 'menu-active' : ''}`}
                data-tip={item.label}
            >
                <Icon icon={item.icon} />
                <span class="is-drawer-close:hidden">{item.label}</span>
            </a>
        </li>
    );
};

const DrawerSide: FC = () => {
    const navItems: Nav[] = [
        {
            href: '/dealer/management/dashboard',
            label: 'Dashboard',
            icon: 'ph:squares-four',
        },
        {
            href: '/dealer/management/accounts',
            label: 'Accounts',
            icon: 'ph:address-book',
        },
        {
            href: '/dealer/management/users',
            label: 'Users',
            icon: 'ph:users-three',
        },
        {
            href: '/dealer/management/freezers',
            label: 'Freezers',
            icon: 'ph:browser',
        },
        {
            href: '/dealer/management/cabcon/code',
            label: 'Cabcon Code',
            icon: 'ph:barcode',
        },
        {
            href: '/dealer/management/deployments',
            label: 'Deployments',
            icon: 'ph:calendar-blank',
        },
        {
            href: '/dealer/management/pullout',
            label: 'Pullout',
            icon: 'ph:calendar-minus',
        },
        {
            href: '/dealer/management/subject-for-pullout',
            label: 'Subject For Pullout',
            icon: 'ph:calendar-dot',
        },
        {
            href: '/dealer/management/products',
            label: 'Products',
            icon: 'ph:ice-cream',
        },
        {
            href: '/dealer/management/orders',
            label: 'Orders',
            icon: 'ph:receipt',
        },
        {
            href: '/dealer/management/bad-orders',
            label: 'Bad Orders',
            icon: 'ph:receipt-x',
        },
    ];

    return (
        <div class="drawer-side is-drawer-close:overflow-visible">
            <label
                for="drawer-dashboard"
                aria-label="close sidebar"
                class="drawer-overlay"
            />

            {/* Sidebar content here */}
            <div class="bg-base-100 is-drawer-close:w-14 is-drawer-open:w-64 flex min-h-full flex-col items-start">
                <ul class="menu relative mt-1.5 flex w-full grow flex-col gap-4">
                    <li class="flex flex-row lg:hidden">
                        <label
                            for="drawer-dashboard"
                            class="btn btn-ghost ml-auto hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x-thin" />
                        </label>
                    </li>
                    {navItems.map((item) => (
                        <NavItem item={item} />
                    ))}
                </ul>
            </div>
        </div>
    );
};

export const Main: FC = ({ children }) => {
    return (
        <div class="drawer lg:drawer-open">
            <input
                id="drawer-dashboard"
                type="checkbox"
                class="drawer-toggle inline"
            />
            <div class="drawer-content">
                {/* Navbar */}
                <nav class="navbar bg-base-100 w-full">
                    <label
                        for="drawer-dashboard"
                        aria-label="open sidebar"
                        class="drawer-button swap"
                    >
                        {/* Sidebar toggle icon */}
                        <span class="swap-off [:checked~*_&]:opacity-0">
                            <Icon icon="ph:sidebar-simple" />
                        </span>

                        {/* 2. Icon shown when drawer is OPEN */}
                        <span class="swap-on [:checked~*_&]:opacity-100">
                            <Icon icon="ph:sidebar-fill" />
                        </span>
                    </label>
                    {/* app logo */}
                    <AppLogo href="/dealer/management/dashboard" />
                </nav>

                {/* Page content here */}
                <div class="grid min-h-[calc(100vh-64px)] grid-rows-[50px_50px_1fr_100px] gap-4 bg-gray-50 p-4">
                    {children}
                </div>
            </div>
            <DrawerSide />
        </div>
    );
};

export default Main;
