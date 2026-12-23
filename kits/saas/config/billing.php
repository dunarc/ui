<?php

/*
 * The plans people can pick, and what each one allows. Amounts are in the smallest unit of the currency,
 * such as cents. They are only shown: the payment provider's own price, named by `id`, is what charges.
 *
 * A plan charges per seat ('per' => 'seat') or one price for the whole team ('per' => 'team'). A flat plan
 * limits members with limits.members instead of seats. Without teams every plan is flat, for one person.
 */
return [

    // 'bought': the owner picks how many seats, and invites stop when they are full.
    // 'auto': the seats follow the number of members, and each join or leave changes the bill.
    'seats' => env('BILLING_SEATS', 'bought'),

    // Days of the trial plan that new teams get without a card. 0 turns trials off.
    'trial_days' => (int) env('BILLING_TRIAL_DAYS', 0),
    'trial_plan' => 'pro',

    // The plan of everyone who does not pay. It needs no price.
    'free_plan' => 'starter',

    'currency' => env('BILLING_CURRENCY', 'usd'),

    'plans' => [
        'starter' => [
            'name'   => 'Starter',
            'blurb'  => 'For trying it out with a few people.',
            'limits' => [
                'members'      => 3,
                'projects'     => 5,
                'storage_gb'   => 2,
                'history_days' => 7,
            ],
            'allows' => [],
        ],

        'pro' => [
            'name'    => 'Pro',
            'blurb'   => 'For teams that run their work here.',
            'per'     => 'seat',
            'monthly' => [
                'amount' => 2900,
                'id'     => env('BILLING_PRO_MONTHLY', 'price_pro_monthly'),
            ],
            'yearly'  => [
                'amount' => 2400,
                'id'     => env('BILLING_PRO_YEARLY', 'price_pro_yearly'),
            ],
            'limits'  => [
                'members'             => null,
                'projects'            => null,
                'storage_gb_per_seat' => 15,
                'history_days'        => 365,
            ],
            'allows'  => ['admins', 'milestones', 'import'],
        ],

        'business' => [
            'name'    => 'Business',
            'blurb'   => 'For larger teams that need more room and help.',
            'per'     => 'seat',
            'monthly' => [
                'amount' => 5400,
                'id'     => env('BILLING_BUSINESS_MONTHLY', 'price_business_monthly'),
            ],
            'yearly'  => [
                'amount' => 4400,
                'id'     => env('BILLING_BUSINESS_YEARLY', 'price_business_yearly'),
            ],
            'limits'  => [
                'members'             => null,
                'projects'            => null,
                'storage_gb_per_seat' => 50,
                'history_days'        => null,
            ],
            'allows'  => ['admins', 'milestones', 'import', 'invoices'],
        ],
    ],

    // Paid once, and kept by the team whatever its plan.
    'add_ons' => [
        'storage' => [
            'name'       => '100 GB more storage',
            'note'       => 'For files on projects',
            'amount'     => 4000,
            'id'         => env('BILLING_STORAGE', 'price_storage'),
            'storage_gb' => 100,
            'many'       => true,
        ],
        'setup_call' => [
            'name'   => 'Setup call',
            'note'   => 'An hour with our team',
            'amount' => 15000,
            'id'     => env('BILLING_SETUP_CALL', 'price_setup_call'),
        ],
    ],

];
