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

            <script src="/alpine.persist.min.js" defer></script>
            <script src="/cart.js" defer></script>
            <script src="/catalog.js" type="module" defer></script>
            <script src="/alpine.min.js" defer></script>
        </>
    );
};

export default Layout;
