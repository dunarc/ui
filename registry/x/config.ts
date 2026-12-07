import { defineXConfig } from '@/components/x/lib/define-config';

export const xConfig = defineXConfig({
    app: {
        name: 'Your app',
        logo: { lightMode: '', darkMode: '' },
        linkComponent: 'a',
    },
    region: {
        country: 'US',
        currency: 'USD',
    },
    backdrop: {
        blur: true,
    },
    components: {
        button: { size: 'md', shape: 'default' },
        dialog: { size: 'md' },
        drawer: { side: 'right', size: 'md', floating: true },
        loader: { variant: 'dots' },
        toast: { position: 'bottom-center', duration: 4000 },
        tooltip: { side: 'top', delay: 0 },
    },
});
