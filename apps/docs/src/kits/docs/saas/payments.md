# Payments

Plans, checkout and invoices for the SaaS starter kit, with Stripe or Paddle. The team pays, or each person in an app without teams.

## Add payments

```bash
npx dunarc@latest create my-app --kit saas --billing stripe
```

Use `--billing paddle` for Paddle. With Stripe, you are the seller, and you handle VAT and sales tax. Paddle sells to your customers for you, so it works out the tax and pays it. Your app has the code of the one you chose.

Until the provider's keys are in `.env`, people can pick plans without paying, so you can try every page. With `APP_ENV=production`, the app refuses payments until the keys are there, so nobody gets a paid plan for free.

## Plans

The plans are in `config/billing.php`. Each has a name, its prices, its limits and what it allows:

```php
'pro' => [
    'name'    => 'Pro',
    'blurb'   => 'For teams that run their work here.',
    'per'     => 'seat',
    'monthly' => [
        'amount' => 2900,
        'id'     => env('BILLING_PRO_MONTHLY', 'price_pro_monthly'),
    ],
    'yearly'  => [
        'amount' => 28800,
        'id'     => env('BILLING_PRO_YEARLY', 'price_pro_yearly'),
    ],
    'limits'  => [
        'projects'            => null,
        'storage_gb_per_seat' => 15,
        'history_days'        => 365,
    ],
    'allows'  => ['admins', 'milestones', 'import'],
    // ...
],
```

Amounts are in cents, or the smallest unit of your currency. They are only shown to people: the provider charges the price with that ID, so keep the two the same. A limit of `null` means there isn't one.

With teams, a plan can charge for each seat (`'per' => 'seat'`) or one price for the whole team (`'per' => 'team'`). Owners and admins buy seats, and invites stop when the seats are full. An invite that is still open takes a seat.

| Setting | What it does |
| --- | --- |
| `BILLING_CURRENCY` | The currency of every price, such as `usd` or `eur` |
| `BILLING_TRIAL_DAYS` | Days on the Pro plan that new customers get without a card. The default is 0, which is no trial |
| `BILLING_TAX` | Stripe only: adds VAT or sales tax with Stripe Tax |

## Make the products

Do this with the provider you chose. Make one product for each plan, with a monthly and a yearly price, and one for each add-on with a one-time price. Then put the price IDs in `.env`. They start with `price_` at Stripe and `pri_` at Paddle:

```ini
BILLING_PRO_MONTHLY=
BILLING_PRO_YEARLY=
BILLING_BUSINESS_MONTHLY=
BILLING_BUSINESS_YEARLY=
BILLING_STORAGE=
BILLING_SETUP_CALL=
```

## Set up Stripe

Copy the two keys from Stripe, and use the test keys while you build:

```ini
STRIPE_KEY=pk_test_...
STRIPE_SECRET=sk_test_...
```

Turn on the customer portal in Stripe's billing settings. People change their card there.

Stripe tells your app about payments through a webhook. On your own computer, run the Stripe CLI and copy the secret it prints to `STRIPE_WEBHOOK_SECRET`:

```bash
stripe listen --forward-to localhost:8000/stripe/webhook
```

On the live server, this command asks Stripe for every event the app needs. Run it once, then copy the endpoint's signing secret from Stripe to `STRIPE_WEBHOOK_SECRET`:

```bash
php artisan cashier:webhook
```

To add VAT or sales tax, turn on Stripe Tax in Stripe and set `BILLING_TAX=true`.

## Set up Paddle

Make an API key and a client-side token in a Paddle sandbox account:

```ini
PADDLE_API_KEY=
PADDLE_CLIENT_SIDE_TOKEN=
PADDLE_SANDBOX=true
```

Let the key read and write customers, transactions, subscriptions, adjustments and discounts, and read products and prices. When you go live, use keys from your live account and set `PADDLE_SANDBOX` to `false`.

In Paddle's checkout settings, set a default payment link. Paddle opens no checkout without one, and a live account also needs your domain approved.

In the notification settings, add a destination for your app's address with the path `/paddle/webhook`. Copy its secret key to `PADDLE_WEBHOOK_SECRET`, and tick these events:

| Kind | Events |
| --- | --- |
| Customer | `customer.updated` |
| Subscription | `subscription.created`, `subscription.updated`, `subscription.paused`, `subscription.canceled` |
| Transaction | `transaction.completed`, `transaction.updated`, `transaction.past_due` |
| Adjustment | `adjustment.created`, `adjustment.updated` |

Paddle can't reach your own computer. To test there, share the app with a tunnel such as ngrok, and use the tunnel's address in the destination.

## Check the plan in your code

`app/Billing/Limits.php` has the checks. Call one before you add something, and the person sees why it was refused:

```php
use App\Billing\Limits;

// Room for one more project on their plan.
Limits::projects($user);

// Something only some plans have, from the plan's "allows" list.
Limits::require($user, 'import', 'CSV import');
```

To sell something of your own on some plans only, add a word for it to their `allows` list and check for it with `Limits::require()`. Hide its button on the page as well, but always check on the server.

## What customers can do

In Settings, under Billing, people change plan or seats, buy add-ons, update their card, download invoices and cancel. A bigger plan charges the difference at once. A cancelled plan stays on until the end of the time that was paid for, and can be picked up again until then.

Who can do this is the `manage-billing` gate in `app/Providers/AppServiceProvider.php`.
