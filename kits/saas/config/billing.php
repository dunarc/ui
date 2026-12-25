<?php

return [

    // @kit teams
    /*
    |--------------------------------------------------------------------------
    | Seats
    |--------------------------------------------------------------------------
    |
    | With "bought", the owner picks how many seats to pay for, and invites
    | stop once they are full. With "auto", the seats follow the number of
    | members, so each person who joins or leaves changes the bill.
    |
    */

    'seats' => env('BILLING_SEATS', 'bought'),

    // @end
    /*
    |--------------------------------------------------------------------------
    | Trial
    |--------------------------------------------------------------------------
    |
    | The days of the trial plan that a new team gets without a card. Set
    | the days to 0 to turn trials off.
    |
    */

    'trial_days' => (int) env('BILLING_TRIAL_DAYS', 0),
    'trial_plan' => 'pro',

    /*
    |--------------------------------------------------------------------------
    | Free Plan
    |--------------------------------------------------------------------------
    |
    | The plan of everyone who does not pay. It needs no price.
    |
    */

    'free_plan' => 'starter',

    /*
    |--------------------------------------------------------------------------
    | Currency
    |--------------------------------------------------------------------------
    |
    | The currency of every price below, as a three-letter code.
    |
    */

    'currency' => env('BILLING_CURRENCY', 'usd'),

    /*
    |--------------------------------------------------------------------------
    | Tax
    |--------------------------------------------------------------------------
    |
    | Stripe only: Stripe Tax adds VAT or sales tax from the billing address.
    | Turn it on in Stripe first. Paddle always works out the tax itself.
    |
    */

    'tax' => (bool) env('BILLING_TAX', false),

    /*
    |--------------------------------------------------------------------------
    | Plans
    |--------------------------------------------------------------------------
    |
    | The plans people can pick, and what each one allows. Amounts are in the
    | smallest unit of the currency, such as cents: monthly is one month and
    | yearly is the whole year. They are only shown, as the payment provider
    | charges its own price, named by "id".
    |
    | A plan charges per seat ("per" => "seat") or one price for the whole
    | team ("per" => "team"). A flat plan limits members with limits.members
    | instead of seats. Without teams, every plan is flat, for one person.
    | The features are the list on the plan's card.
    |
    */

    'plans' => [
        'starter' => [
            'name'   => 'Starter',
            // @kit !teams
            // + 'blurb'  => 'For trying it out.',
            // @else
            'blurb'  => 'For trying it out with a few people.',
            // @end
            'limits' => [
                // @kit teams
                'members'      => 3,
                // @end
                'projects'     => 5,
                'storage_gb'   => 2,
                'history_days' => 7,
            ],
            'allows'         => [],
            'features_title' => 'Includes',
            'features'       => [
                // @kit teams
                'Up to 3 members',
                // @end
                '5 projects',
                '2 GB for files',
                'Comments and mentions',
            ],
        ],

        'pro' => [
            'name'    => 'Pro',
            // @kit !teams
            // + 'blurb'   => 'For the work you do every day.',
            // @else
            'blurb'   => 'For teams that run their work here.',
            // @end
            // @kit teams
            'per'     => 'seat',
            // @end
            'monthly' => [
                'amount' => 2900,
                'id'     => env('BILLING_PRO_MONTHLY', 'price_pro_monthly'),
            ],
            'yearly'  => [
                'amount' => 28800,
                'id'     => env('BILLING_PRO_YEARLY', 'price_pro_yearly'),
            ],
            'limits'  => [
                // @kit teams
                'members'             => null,
                // @end
                'projects'            => null,
                // @kit !teams
                // + 'storage_gb'          => 15,
                // @else
                'storage_gb_per_seat' => 15,
                // @end
                'history_days'        => 365,
            ],
            // @kit !teams
            // + 'allows'         => ['milestones', 'import'],
            // @else
            'allows'         => ['admins', 'milestones', 'import'],
            // @end
            'features_title' => 'Everything in Starter, plus',
            'features'       => [
                // @kit !teams
                // + 'Unlimited projects',
                // @else
                'Unlimited members and projects',
                // @end
                // @kit !teams
                // + '15 GB for files',
                // @else
                '15 GB for files, per seat',
                // @end
                'Milestones on every project',
                'Import projects from a CSV file',
                // @kit teams
                'Admins who can manage the team',
                // @end
            ],
        ],

        'business' => [
            'name'    => 'Business',
            // @kit !teams
            // + 'blurb'   => 'For bigger work that needs more room and help.',
            // @else
            'blurb'   => 'For larger teams that need more room and help.',
            // @end
            // @kit teams
            'per'     => 'seat',
            // @end
            'monthly' => [
                'amount' => 5400,
                'id'     => env('BILLING_BUSINESS_MONTHLY', 'price_business_monthly'),
            ],
            'yearly'  => [
                'amount' => 52800,
                'id'     => env('BILLING_BUSINESS_YEARLY', 'price_business_yearly'),
            ],
            'limits'  => [
                // @kit teams
                'members'             => null,
                // @end
                'projects'            => null,
                // @kit !teams
                // + 'storage_gb'          => 50,
                // @else
                'storage_gb_per_seat' => 50,
                // @end
                'history_days'        => null,
            ],
            // @kit !teams
            // + 'allows'         => ['milestones', 'import', 'invoices'],
            // @else
            'allows'         => ['admins', 'milestones', 'import', 'invoices'],
            // @end
            'features_title' => 'Everything in Pro, plus',
            'features'       => [
                // @kit !teams
                // + '50 GB for files',
                // @else
                '50 GB for files, per seat',
                // @end
                'Activity history, kept forever',
                'Pay by invoice',
                'A named person for help',
            ],
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Add-ons
    |--------------------------------------------------------------------------
    |
    | Things a team pays for once and keeps, whatever its plan.
    |
    */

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

    /*
    |--------------------------------------------------------------------------
    | Compare Plans
    |--------------------------------------------------------------------------
    |
    | The "Compare every feature" table on the plans page: what each plan
    | has, by plan key. True shows a tick, false a dash, and text is shown
    | as it is.
    |
    */

    'compare' => [
        [
            'label' => 'Usage',
            'rows'  => [
                // @kit teams
                [
                    'label'  => 'Members',
                    'values' => [
                        'starter'  => 'Up to 3',
                        'pro'      => 'Unlimited',
                        'business' => 'Unlimited',
                    ],
                ],
                // @end
                [
                    'label'  => 'Projects',
                    'values' => [
                        'starter'  => '5',
                        'pro'      => 'Unlimited',
                        'business' => 'Unlimited',
                    ],
                ],
                [
                    'label'  => 'File storage',
                    'values' => [
                        'starter'  => '2 GB',
                        // @kit !teams
                        // + 'pro'      => '15 GB',
                        // @else
                        'pro'      => '15 GB a seat',
                        // @end
                        // @kit !teams
                        // + 'business' => '50 GB',
                        // @else
                        'business' => '50 GB a seat',
                        // @end
                    ],
                ],
            ],
        ],
        [
            'label' => 'Projects',
            'rows'  => [
                [
                    'label'  => 'Board and list views',
                    'values' => [
                        'starter'  => true,
                        'pro'      => true,
                        'business' => true,
                    ],
                ],
                [
                    'label'  => 'Comments and mentions',
                    'values' => [
                        'starter'  => true,
                        'pro'      => true,
                        'business' => true,
                    ],
                ],
                [
                    'label'  => 'Milestones',
                    'values' => [
                        'starter'  => false,
                        'pro'      => true,
                        'business' => true,
                    ],
                ],
                [
                    'label'  => 'Import from a CSV file',
                    'values' => [
                        'starter'  => false,
                        'pro'      => true,
                        'business' => true,
                    ],
                ],
            ],
        ],
        [
            // @kit !teams
            // + 'label' => 'History',
            // @else
            'label' => 'Team',
            // @end
            'rows'  => [
                // @kit teams
                [
                    'label'  => 'Roles',
                    'values' => [
                        'starter'  => 'Owner, member',
                        'pro'      => 'Owner, admin, member',
                        'business' => 'Owner, admin, member',
                    ],
                ],
                // @end
                [
                    'label'  => 'Activity history',
                    'values' => [
                        'starter'  => '7 days',
                        'pro'      => '1 year',
                        'business' => 'Forever',
                    ],
                ],
            ],
        ],
        [
            'label' => 'Billing and help',
            'rows'  => [
                [
                    'label'  => 'Pay by invoice, by bank transfer',
                    'values' => [
                        'starter'  => false,
                        'pro'      => false,
                        'business' => true,
                    ],
                ],
                [
                    'label'  => 'Help',
                    'values' => [
                        'starter'  => 'Email',
                        'pro'      => 'Email, within a day',
                        'business' => 'A named person, within 4 hours',
                    ],
                ],
            ],
        ],
    ],

];
