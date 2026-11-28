import type { FC, PropsWithChildren } from 'hono/jsx';
import Head from './Head';

type Props = PropsWithChildren<{}>;

const Layout: FC<Props> = ({ children }) => {
    return (
        <div class="relative mx-auto max-w-3xl px-4 lg:px-0">
            <Head />
            <div>{children}</div>
        </div>
    );
};

export default Layout;
