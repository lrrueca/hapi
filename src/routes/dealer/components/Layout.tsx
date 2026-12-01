import type { FC, PropsWithChildren } from 'hono/jsx';
import Head from './Head';

type Props = PropsWithChildren<{}>;

const Layout: FC<Props> = ({ children }) => {
    return (
        <>
            <Head />
            <div class="wrap">{children}</div>
        </>
    );
};

export default Layout;
