import { createApp } from 'vue';
import App from './App.vue';
import DashboardDemo from './DashboardDemo.vue';
import './app.css';

// Open /?dashboard for a full page built from the components.
createApp(location.search.startsWith('?dashboard') ? DashboardDemo : App).mount('#app');
