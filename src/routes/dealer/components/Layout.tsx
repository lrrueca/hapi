import type { FC, PropsWithChildren } from 'hono/jsx';
import Head from './Head';

type Props = PropsWithChildren<{}>;

const Layout: FC<Props> = ({ children }) => {
    return (
        <>
            <Head />
            <div>
                <div class="wrap">{children}</div>
            </div>
        </>
    );
};

export default Layout;
