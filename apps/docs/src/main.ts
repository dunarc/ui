import { ViteSSG } from 'vite-ssg';
import App from './App.vue';
import './app.css';
import HomePage from './home/HomePage.vue';

const routes = [
    { path: '/', component: HomePage },
    { path: '/:path(.*)*', component: () => import('./site/NotFoundPage.vue') },
];

export const createApp = ViteSSG(
    App,
    {
        routes,
        scrollBehavior: (to, _, saved) => saved ?? (to.hash ? { el: to.hash, behavior: 'smooth' } : { top: 0 }),
    },
    undefined,
    // The built pages are already complete, so Vue takes them over and does not draw them again. Development has no built page.
    { hydration: import.meta.env.PROD },
);
