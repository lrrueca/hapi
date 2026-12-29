import type { FC, PropsWithChildren } from 'hono/jsx';
import Head from './Head';
import Dock from './Dock';

type Props = PropsWithChildren<{}>;

const Layout: FC<Props> = ({ children }) => {
  return (
    <>
      <script src="/lodash.min.js" defer></script>
      <script src="/axios.min.js" defer></script>
      <script src="/alpine.persist.min.js" defer></script>
      <script src="/status.js" defer></script>

      <div class="fixed inset-0 flex flex-col overflow-hidden bg-gray-50">
        <Head />

        <main class="flex-1 overflow-y-auto pt-8 pb-24">
          <div class="wrap">{children}</div>
        </main>

        <div class="absolute right-0 bottom-0 left-0">
          <Dock />
        </div>
      </div>

      <script src="/cart.js" defer></script>
      <script src="/alpine.min.js" defer></script>
    </>
  );
};

export default Layout;
