import { createApp } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import App from './App.vue';
import DashboardDemo from './DashboardDemo.vue';
import './preview.css';

// The site's links need a router. This one goes nowhere, because the pages they point to are examples.
const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:path(.*)*', component: App }] });

// Open /preview.html?dashboard for a full page built from the components.
createApp(location.search.startsWith('?dashboard') ? DashboardDemo : App).use(router).mount('#app');
