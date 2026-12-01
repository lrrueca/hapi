import type { FC, PropsWithChildren } from 'hono/jsx';
import Head from './Head';
import Dock from './Dock';

type Props = PropsWithChildren<{}>;

const Layout: FC<Props> = ({ children }) => {
    return (
        <>
            <Head />
            <div class="wrap pb-26">{children}</div>
            <Dock />
        </>
    );
};

export default Layout;
