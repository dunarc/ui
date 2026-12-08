import tailwindcss from '@tailwindcss/vite';

// Sets dark mode before the page shows.
const darkMode = `
    const mode = localStorage.getItem('appearance');
    document.documentElement.classList.toggle('dark', mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches));
`;

export default defineNuxtConfig({
    compatibilityDate: '2026-12-01',
    css: ['~/assets/css/main.css'],
    // Dunarc UI first, under its own names. Then your components, as usual.
    components: [{ path: '~/components/x', pathPrefix: false, extensions: ['.vue'] }, '~/components'],
    app: { head: { title: '{{name}}', htmlAttrs: { lang: 'en' }, script: [{ innerHTML: darkMode }] } },
    vite: { plugins: [tailwindcss()] },
});
