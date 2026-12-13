import hono from '@hono/vite-dev-server';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';
import viteSSRComponents from 'vite-ssr-components/plugin';
import fs from 'fs';
import path from 'path';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    process.env = { ...process.env, ...env };

    return {
        plugins: [
            tailwindcss(),
            viteSSRComponents(),
            hono({
                entry: 'src/index.tsx',
                adapter: {
                    env: {
                        APPKEY: process.env.APPKEY,
                        PROD: process.env.PROD,
                    },
                },
                // Force browser reload when a file changes
                handleHotUpdate({ file, server }) {
                    console.log(`[HMR] File changed: ${file}`);
                    server.ws.send({ type: 'full-reload' });

                    return [];
                },
            }),
        ],
        resolve: {
            tsconfigPaths: true,
        },
        server: {
            host: '0.0.0.0',
            port: 5173,
            https: {
                key: fs.readFileSync(
                    path.resolve(
                        import.meta.dirname,
                        process.env.TLS_KEY_PATH as string,
                    ),
                ),
                cert: fs.readFileSync(
                    path.resolve(
                        import.meta.dirname,
                        process.env.TLS_CERT_PATH as string,
                    ),
                ),
            },
        },
    };
});
