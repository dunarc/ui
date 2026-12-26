import type { Ids } from '../../../../packages/cli/src/style';
import type { Indent } from '../../../../packages/cli/src/indent';
import { runners, type Manager } from '../create/design';

/** What someone picked for their app. The names are the ones the command takes. */
export type SaasPicks = {
    features: SaasFeature[];
    billing: 'none' | 'stripe' | 'paddle';
    dashboard: 'sidebar' | 'floating';
    layout: 'split' | 'centered' | 'card' | 'cover';
    name: string;
    ids: Ids;
    indent: Indent;
    demo: boolean;
};

export const saasFeatures = ['teams', 'webhooks', 'social', 'admin'] as const;
export type SaasFeature = (typeof saasFeatures)[number];

export const featureNames: Record<SaasFeature, string> = { teams: 'Teams', webhooks: 'Webhooks', social: 'Social sign-in', admin: 'Owner admin' };
export const billingNames: Record<SaasPicks['billing'], string> = { none: 'None', stripe: 'Stripe', paddle: 'Paddle' };
export const dashboardNames: Record<SaasPicks['dashboard'], string> = { sidebar: 'Side menu', floating: 'Floating menu' };
export const layoutNames: Record<SaasPicks['layout'], string> = { split: 'Split', centered: 'Centered', card: 'Card', cover: 'Full screen' };

export const startPicks = (): SaasPicks => ({ features: ['teams'], billing: 'stripe', dashboard: 'sidebar', layout: 'split', name: 'my-app', ids: 'increments', indent: 4, demo: true });

/** The features in the order of the command. Payments bring webhooks along, so those are not named twice. */
export const pickedFeatures = ({ features, billing }: SaasPicks): SaasFeature[] => saasFeatures.filter((name) => features.includes(name) && !(name === 'webhooks' && billing !== 'none'));

/** A name the command takes: "Acme Shop" becomes acme-shop. */
export const projectName = (name: string): string => name.toLowerCase().replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '') || 'my-app';

/** The command in parts, so a long one breaks between its settings. It names every choice, so nothing is asked twice. */
export function saasCommand(picks: SaasPicks, manager: Manager = 'npm'): string[] {
    const features = pickedFeatures(picks);
    const paid = picks.billing !== 'none';

    return [
        `${runners[manager]} dunarc@latest create ${projectName(picks.name)}`,
        '--kit saas',
        ...(features.length > 0 || !paid ? [`--with ${features.join(',') || 'none'}`] : []),
        ...(paid ? [`--billing ${picks.billing}`] : []),
        `--dashboard-layout ${picks.dashboard}`,
        `--auth-layout ${picks.layout}`,
        `--ids ${picks.ids}`,
        `--indent ${picks.indent}`,
        picks.demo ? '--demo' : '--no-demo',
    ];
}
