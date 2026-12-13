import { createApp } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import MotionPage from './MotionPage.vue';
import './motion.css';

// Only on the dev server, at /motion.html: every motion side by side, to judge the feel before it ships.
const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:path(.*)*', component: MotionPage }] });

createApp(MotionPage).use(router).mount('#app');
