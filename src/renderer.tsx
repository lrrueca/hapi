import { Style } from 'hono/css';
import { jsxRenderer } from 'hono/jsx-renderer';
import { Link, ViteClient } from 'vite-ssr-components/hono';

declare module 'hono' {
  interface ContextRenderer {
    (content: string | Promise<string>, props: { title: string }): Response;
  }
}

export const renderer = jsxRenderer(({ title, children }) => {
  return (
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link
          rel="icon"
          type="image/svg+xml; charset=utf-8"
          href="/Selecta_2003.svg"
        />
        <script src="/htmx.min.js"></script>
        {/* Account drawer behavior. Named functions called by `hx-on`
            attributes, so they are parsed and formatted as real code instead
            of template literals. `defer` is not load-bearing: htmx compiles an
            `hx-on` body at event time, not at page-load time. */}
        <script src="/account-form.js" defer></script>
        {/* CopyButton behavior. No-ops on pages that do not
            render `<CopyButton />`. */}
        <script src="/copy.js" defer></script>
        {/* BackToTop button behavior. No-ops on pages that do not
            render `<BackToTop />`. */}
        <script src="/back-to-top.js" defer></script>
        <Link rel="stylesheet" href="/src/styles/style.css" />
        <Style />
        <title>{title}</title>
        <ViteClient />
      </head>
      <body>{children}</body>
    </html>
  );
});

export default renderer;
