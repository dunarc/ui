import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import type { ViteSSGOptions } from 'vite-ssg';

const path = (file: string) => fileURLToPath(new URL(file, import.meta.url));

/** One flat file per page, so the host serves /components and not /components.html. */
const ssgOptions: ViteSSGOptions = {
    dirStyle: 'flat',
    includedRoutes: () => ['/', '/404'],
    // These parts of the home page wait until they are on screen, so their scripts must not be fetched early.
    onPageRendered: (_, html) => html.replace(/<link rel="modulepreload"[^>]*\/(?:Bento|Home)\w+-[^>]*>/g, ''),
};

export default defineConfig({
    plugins: [vue(), tailwindcss()],
    resolve: {
        alias: [
            // The site is a project that uses the library, so it has its own settings file.
            { find: '@/components/x/config', replacement: path('./src/config.ts') },
            { find: '@/components/x', replacement: path('../../registry/x') },
        ],
    },
    ssr: { noExternal: ['reka-ui', 'vaul-vue'] },
    ...{ ssgOptions },
});
