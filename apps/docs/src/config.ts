import { RouterLink } from 'vue-router';
import { defineXConfig } from '@/components/x/lib/define-config';
import { xConfig as library } from '../../../registry/x/config';

/** The library's own settings, so a change there shows here too. Only these differ on the site. */
export const xConfig = defineXConfig({
    ...library,
    app: { ...library.app, name: 'Dunarc UI', linkComponent: RouterLink },
    region: { ...library.region, country: 'NG' },
});
