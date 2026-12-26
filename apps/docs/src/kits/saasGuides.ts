import type { Brand } from '../site/brandLogos';

/** A paragraph, some code, or names with their values. Words between backticks are code. */
export type GuideBlock = { text: string } | { code: string } | { rows: [string, string][] };
export type GuideStep = { title: string; blocks: GuideBlock[] };
export type SetupGuide = { id: GuideId; title: string; logos?: Brand[]; steps: GuideStep[] };
export type GuideId = 'run' | 'social' | 'stripe' | 'paddle' | 'webhooks' | 'admin' | 'live';

const products = (price: string): GuideStep => ({
    title: 'Make your products',
    blocks: [
        { text: 'Make one product for each plan, with a monthly and a yearly price, and one for each add-on with a one-time price. Then add the price IDs to `.env`. The amounts people see are in `config/billing.php`, so keep the two the same.' },
        { code: ['PRO_MONTHLY', 'PRO_YEARLY', 'BUSINESS_MONTHLY', 'BUSINESS_YEARLY', 'STORAGE', 'SETUP_CALL'].map((key) => `BILLING_${key}=${price}_...`).join('\n') },
    ],
});

/** How to set up an app made from the SaaS kit. Its README says the same, so change both together. */
export const saasGuides = (app: string): SetupGuide[] => [
    {
        id: 'run',
        title: 'Run your app',
        steps: [
            { title: 'Run the command', blocks: [{ text: 'It makes a folder with your app in it, installs the packages and sets up a SQLite database. You need PHP 8.3, Composer and Node 20.19 or newer.' }] },
            {
                title: 'Start the app',
                blocks: [
                    { code: `cd ${app}\ncomposer run dev` },
                    { text: 'Open `http://localhost:8000` and make an account. Emails are written to `storage/logs/laravel.log` until you set a mail service in `.env`, so look there for the one that confirms your address.' },
                ],
            },
            {
                title: 'See it with sample projects',
                blocks: [
                    { text: 'This adds an account you can sign in with: `amara@halcyon.studio`, with the password `password`. The second command takes the samples out again.' },
                    { code: `php artisan ${app}:demo:load\nphp artisan ${app}:demo:clear` },
                ],
            },
            { title: 'Make it yours', blocks: [{ text: 'Ask your coding agent, or open `.agents/skills/coding-style/rules/map.md`. It says where everything in your app is.' }] },
        ],
    },
    {
        id: 'social',
        title: 'Google and GitHub',
        logos: ['google', 'github'],
        steps: [
            {
                title: 'Make an OAuth app with each service',
                blocks: [{ text: 'Give each one your app’s address with this path as the callback URL.' }, { rows: [['Google', '/auth/google/callback'], ['GitHub', '/auth/github/callback']] }],
            },
            { title: 'Add the keys to .env', blocks: [{ code: 'GOOGLE_CLIENT_ID=\nGOOGLE_CLIENT_SECRET=\nGITHUB_CLIENT_ID=\nGITHUB_CLIENT_SECRET=' }] },
        ],
    },
    {
        id: 'stripe',
        title: 'Stripe',
        logos: ['stripe'],
        steps: [
            { title: 'Add your keys to .env', blocks: [{ text: 'Use Stripe’s test keys while you build. Until they are there, you can pick plans without paying, to try every page.' }, { code: 'STRIPE_KEY=pk_test_...\nSTRIPE_SECRET=sk_test_...' }] },
            products('price'),
            { title: 'Turn on the customer portal', blocks: [{ text: 'It’s in Stripe’s billing settings. People change their card there.' }] },
            {
                title: 'Send events to your app',
                blocks: [
                    { text: 'On your own computer, run the Stripe CLI and copy the secret it prints to `STRIPE_WEBHOOK_SECRET`.' },
                    { code: 'stripe listen --forward-to localhost:8000/stripe/webhook' },
                    { text: 'On the live server, run this once. Then copy the endpoint’s signing secret from Stripe to `STRIPE_WEBHOOK_SECRET`.' },
                    { code: 'php artisan cashier:webhook' },
                ],
            },
            { title: 'Add VAT or sales tax', blocks: [{ text: 'Turn on Stripe Tax in Stripe, then set `BILLING_TAX=true`.' }] },
        ],
    },
    {
        id: 'paddle',
        title: 'Paddle',
        logos: ['paddle'],
        steps: [
            {
                title: 'Add your keys to .env',
                blocks: [
                    { text: 'Make an API key and a client-side token in a Paddle sandbox account. Let the key read and write customers, transactions, subscriptions, adjustments and discounts, and read products and prices.' },
                    { code: 'PADDLE_API_KEY=\nPADDLE_CLIENT_SIDE_TOKEN=\nPADDLE_SANDBOX=true' },
                ],
            },
            { title: 'Set a default payment link', blocks: [{ text: 'It’s in Paddle’s checkout settings. Paddle opens no checkout without one, and a live account also needs your domain approved.' }] },
            products('pri'),
            {
                title: 'Send events to your app',
                blocks: [
                    { text: 'Add a destination in Paddle’s notification settings, with the path `/paddle/webhook`. Copy its secret key to `PADDLE_WEBHOOK_SECRET`, and tick these events.' },
                    { rows: [['Customer', 'updated'], ['Subscription', 'created, updated, paused, canceled'], ['Transaction', 'completed, updated, past_due'], ['Adjustment', 'created, updated']] },
                    { text: 'Paddle can’t reach your own computer. To test there, share the app with a tunnel such as ngrok.' },
                ],
            },
        ],
    },
    {
        id: 'webhooks',
        title: 'Webhooks',
        steps: [
            { title: 'Add the service', blocks: [{ text: 'Services that send events to your app go in `config/webhooks.php`, which explains how to add one. Every event is checked, kept and handled on the queue.' }] },
            { title: 'Handle a failed event again', blocks: [{ text: 'A failed event is tried again by itself. After the last try, fix the cause and run this.' }, { code: `php artisan ${app}:webhooks:replay --failed` }] },
        ],
    },
    {
        id: 'admin',
        title: 'Owner admin',
        steps: [
            { title: 'Make yourself the owner', blocks: [{ text: 'Sign up in your app first, then run this with your email.' }, { code: `php artisan ${app}:admin:add you@example.com` }] },
            { title: 'Turn on two-factor sign-in', blocks: [{ text: 'It’s in Settings, under Security. The admin at `/admin` opens once it’s on. To anyone else, that page doesn’t exist.' }] },
            { title: 'Add the people who help you', blocks: [{ text: 'Open someone’s page under Users in the admin to make them an admin too.' }] },
        ],
    },
    {
        id: 'live',
        title: 'Put it online',
        steps: [
            {
                title: 'Set these in .env',
                blocks: [{ code: 'APP_ENV=production\nAPP_DEBUG=false\nAPP_URL=https://your-app.com' }, { text: 'Set a mail service too, because new accounts have to confirm their email. If your app takes payments, use the live keys, prices and webhook secret.' }],
            },
            { title: 'Keep the queue running', blocks: [{ text: 'Emails and other slow work go through it.' }, { code: 'php artisan queue:work' }] },
            { title: 'Run the scheduler every minute', blocks: [{ text: 'Add this to cron. It clears old records.' }, { code: 'php artisan schedule:run' }] },
            { title: 'On each deploy', blocks: [{ code: 'php artisan migrate --force\nnpm run build' }] },
        ],
    },
];
