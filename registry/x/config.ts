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
    icons: {
        style: 'line',
        strokeWidth: 1.5,
    },
    motion: 'subtle',
    components: {
        button: { size: 'md', shape: 'default' },
        confirm: { position: 'center' },
        confirmPopup: { side: 'bottom', align: 'center' },
        dialog: { size: 'md' },
        drawer: { side: 'right', size: 'md', floating: true },
        emptyState: { iconVariant: 'box', pattern: 'none' },
        loader: { variant: 'dots' },
        maskInput: { slotChar: '_' },
        navMenu: { indicator: 'line', branches: 'all' },
        separator: { variant: 'solid' },
        slider: { showValue: true },
        themeToggle: { reveal: 'circle' },
        toast: { position: 'bottom-center', duration: 4000 },
        tooltip: { side: 'top', delay: 0 },
    },
});
