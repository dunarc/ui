import { ViteSSG } from 'vite-ssg';
import App from './App.vue';
import './app.css';
import { routes } from './routes';

export const createApp = ViteSSG(
    App,
    {
        routes,
        scrollBehavior(to, from, saved) {
            // A kit's docs open over the kit's page, which stays where it is. The sheet scrolls by itself.
            if ((to.meta.sheet || from.meta.sheet) && to.matched[0] === from.matched[0]) {
                return false;
            }

            return saved ?? (to.hash && !to.meta.sheet ? { el: to.hash, behavior: 'smooth' } : { top: 0 });
        },
    },
    undefined,
    // The built pages are already complete, so Vue takes them over and does not draw them again. Development has no built page.
    { hydration: import.meta.env.PROD },
);
