<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use App\Actions\Teams\CreateTeam;
use App\Actions\Demo\LoadDemoData;
use Illuminate\Support\Facades\Hash;

/**
 * Sample data, so a new app looks alive. DatabaseSeeder never calls it: run `php artisan app:demo:load`,
 * or press "Load demo data" on the overview while the app runs on your computer.
 */
class DemoSeeder extends Seeder
{
    /**
     * The account that gets the demo data when no other is named. It signs in with the password "password".
     *
     * @var array{name: string, email: string}
     */
    public const array ACCOUNT = [
        'name'  => 'Amara Okafor',
        'email' => 'amara@halcyon.studio',
    ];
    // @kit billing

    /**
     * The plan the demo account is on: Pro, paid yearly, with 10 seats for the team (one without teams).
     *
     * @var array{plan: string, period: string, seats: int}
     */
    public const array PLAN = [
        'plan'   => 'pro',
        'period' => 'yearly',
        'seats'  => 10,
    ];
    // @end

    // @kit teams
    /**
     * The sample team the account owns, when it has none yet.
     *
     * @var array{name: string, slug: string}
     */
    public const array TEAM = [
        'name' => 'Halcyon Studio',
        'slug' => 'halcyon-studio',
    ];

    /**
     * The other people in the team. They have no password anyone knows, so nobody signs in as them.
     *
     * @var list<array{name: string, email: string, job: string, role: string}>
     */
    public const array PEOPLE = [
        [
            'name'  => 'Zainab Musa',
            'email' => 'zainab@halcyon.studio',
            'job'   => 'Design lead',
            'role'  => 'admin',
        ],
        [
            'name'  => 'Kofi Mensah',
            'email' => 'kofi@halcyon.studio',
            'job'   => 'Engineering lead',
            'role'  => 'member',
        ],
        [
            'name'  => 'Ifeoma Obi',
            'email' => 'ifeoma@halcyon.studio',
            'job'   => 'Researcher',
            'role'  => 'member',
        ],
        [
            'name'  => 'Tunde Bakare',
            'email' => 'tunde@halcyon.studio',
            'job'   => 'Content writer',
            'role'  => 'member',
        ],
        [
            'name'  => 'Adaeze Braithwaite',
            'email' => 'adaeze@halcyon.studio',
            'job'   => 'Product manager',
            'role'  => 'member',
        ],
        [
            'name'  => 'Chidi Eze',
            'email' => 'chidi@halcyon.studio',
            'job'   => 'Marketing lead',
            'role'  => 'member',
        ],
        [
            'name'  => 'Bisi Adeyemi',
            'email' => 'bisi@halcyon.studio',
            'job'   => 'Finance manager',
            'role'  => 'member',
        ],
    ];

    /**
     * Invites waiting to be taken: the address, the role, and who sent it, by first name, or null for the account.
     *
     * @var list<array{string, string, string|null}>
     */
    public const array INVITES = [
        ['segun@halcyon.studio', 'member', 'Kofi'],
        ['halima@halcyon.studio', 'admin', null],
    ];

    /**
     * Who owns and works on the sample projects, by first name. Projects not named here are the account's own.
     * "only" keeps a project to its members.
     *
     * @var array<string, array{owner?: string, members?: list<string>, only?: bool}>
     */
    public const array PEOPLE_ON = [
        'Brand refresh'        => [
            'owner'   => 'Zainab',
            'members' => ['Amara', 'Tunde', 'Adaeze'],
        ],
        'Mobile app v2'        => [
            'owner'   => 'Adaeze',
            'members' => ['Kofi', 'Zainab', 'Ifeoma'],
        ],
        'Lagos launch'         => [
            'owner'   => 'Chidi',
            'members' => ['Amara', 'Tunde'],
        ],
        'Help centre'          => ['members' => ['Tunde', 'Ifeoma']],
        'API rate limits'      => [
            'owner'   => 'Kofi',
            'members' => ['Adaeze'],
        ],
        'Q1 hiring plan'       => [
            'members' => ['Bisi'],
            'only'    => true,
        ],
        'Investor update'      => [
            'owner'   => 'Bisi',
            'members' => ['Amara'],
            'only'    => true,
        ],
        'Checkout redesign'    => [
            'owner'   => 'Zainab',
            'members' => ['Kofi', 'Adaeze'],
        ],
        'Data export'          => [
            'owner'   => 'Kofi',
            'members' => ['Ifeoma'],
        ],
        'Customer interviews'  => [
            'owner'   => 'Ifeoma',
            'members' => ['Adaeze'],
        ],
        'Design system tokens' => [
            'owner'   => 'Zainab',
            'members' => ['Kofi'],
        ],
        'Payroll move'         => [
            'owner' => 'Bisi',
            'only'  => true,
        ],
    ];

    /**
     * Comments by the others: hours ago, who wrote it by first name, and what. @Amara mentions the account.
     *
     * @var array<string, list<array{int, string, string}>>
     */
    public const array TEAM_COMMENTS = [
        'Brand refresh' => [
            [49, 'Tunde', 'Darker green reads much better on the launch page. @Amara can you sign off the palette today?'],
            [2, 'Zainab', 'Heavier H is in the folder. @Tunde the guide can use logo-final.svg from now on.'],
        ],
        'Mobile app v2' => [
            [25, 'Adaeze', 'Agreed on the week. @Kofi can the beta build go out on Monday instead?'],
            [20, 'Kofi', 'Monday works. The onboarding fix is already in review.'],
        ],
        'Lagos launch' => [
            [5, 'Chidi', '@Amara the venue wants the final head count by Friday. Can you confirm 120?'],
        ],
        'API rate limits' => [
            [17, 'Adaeze', 'Docs draft is in the Help centre space. @Kofi I left two questions at the top.'],
        ],
        'Help centre' => [
            [9, 'Ifeoma', 'Search logs say "refund" is the top question. @Amara worth making it the first article?'],
        ],
        'Checkout redesign' => [
            [12, 'Zainab', 'New summary step is in Figma. @Adaeze it adds one tap, but testers liked seeing the total first.'],
        ],
    ];

    /**
     * Someone who asked to join a members-only project: who, which project, and the note.
     *
     * @var array{string, string, string}
     */
    public const array ACCESS_REQUEST = ['Tunde', 'Q1 hiring plan', 'I am writing the job adverts and need the roles we agreed.'];

    // @end
    /**
     * The sample projects. Dates are days from today: a start of -44 began 44 days ago.
     *
     * @var list<array{name: string, area: string, colour: string, status: string, starts: int, due: int, completed: int|null, done: int, milestones: int}>
     */
    public const array PROJECTS = [
        [
            'name'       => 'Brand refresh',
            'area'       => 'Design',
            'colour'     => '#1F6FCF',
            'status'     => 'on_track',
            'starts'     => -44,
            'due'        => 3,
            'completed'  => null,
            'done'       => 5,
            'milestones' => 7,
        ],
        [
            'name'       => 'Mobile app v2',
            'area'       => 'Product',
            'colour'     => '#00876C',
            'status'     => 'at_risk',
            'starts'     => -38,
            'due'        => 6,
            'completed'  => null,
            'done'       => 3,
            'milestones' => 7,
        ],
        [
            'name'       => 'Lagos launch',
            'area'       => 'Marketing',
            'colour'     => '#C9541A',
            'status'     => 'at_risk',
            'starts'     => -30,
            'due'        => -1,
            'completed'  => null,
            'done'       => 7,
            'milestones' => 8,
        ],
        [
            'name'       => 'Help centre',
            'area'       => 'Support',
            'colour'     => '#1F6FCF',
            'status'     => 'on_track',
            'starts'     => -12,
            'due'        => 24,
            'completed'  => null,
            'done'       => 1,
            'milestones' => 5,
        ],
        [
            'name'       => 'Partner portal',
            'area'       => 'Product',
            'colour'     => '#5B3FD0',
            'status'     => 'planned',
            'starts'     => 19,
            'due'        => 48,
            'completed'  => null,
            'done'       => 0,
            'milestones' => 6,
        ],
        [
            'name'       => 'Abuja branch fit-out',
            'area'       => 'Operations',
            'colour'     => '#00876C',
            'status'     => 'on_track',
            'starts'     => -26,
            'due'        => 35,
            'completed'  => null,
            'done'       => 3,
            'milestones' => 6,
        ],
        [
            'name'       => 'Q1 hiring plan',
            'area'       => 'People',
            'colour'     => '#B4235F',
            'status'     => 'at_risk',
            'starts'     => -9,
            'due'        => 21,
            'completed'  => null,
            'done'       => 1,
            'milestones' => 4,
        ],
        [
            'name'       => 'Onboarding emails',
            'area'       => 'Growth',
            'colour'     => '#C9541A',
            'status'     => 'on_track',
            'starts'     => -20,
            'due'        => 29,
            'completed'  => null,
            'done'       => 3,
            'milestones' => 5,
        ],
        [
            'name'       => 'Pricing study',
            'area'       => 'Research',
            'colour'     => '#5B3FD0',
            'status'     => 'done',
            'starts'     => -40,
            'due'        => -5,
            'completed'  => -6,
            'done'       => 5,
            'milestones' => 5,
        ],
        [
            'name'       => 'Investor update',
            'area'       => 'Finance',
            'colour'     => '#1F6FCF',
            'status'     => 'done',
            'starts'     => -24,
            'due'        => -16,
            'completed'  => -19,
            'done'       => 4,
            'milestones' => 4,
        ],
        [
            'name'       => 'Checkout redesign',
            'area'       => 'Design',
            'colour'     => '#B4235F',
            'status'     => 'on_track',
            'starts'     => -16,
            'due'        => 12,
            'completed'  => null,
            'done'       => 2,
            'milestones' => 6,
        ],
        [
            'name'       => 'Referral programme',
            'area'       => 'Growth',
            'colour'     => '#00876C',
            'status'     => 'planned',
            'starts'     => 6,
            'due'        => 40,
            'completed'  => null,
            'done'       => 0,
            'milestones' => 5,
        ],
        [
            'name'       => 'Payroll move',
            'area'       => 'Finance',
            'colour'     => '#C9541A',
            'status'     => 'on_track',
            'starts'     => -6,
            'due'        => 0,
            'completed'  => null,
            'done'       => 3,
            'milestones' => 4,
        ],
        [
            'name'       => 'Design system tokens',
            'area'       => 'Design',
            'colour'     => '#5B3FD0',
            'status'     => 'done',
            'starts'     => -70,
            'due'        => -30,
            'completed'  => -33,
            'done'       => 6,
            'milestones' => 6,
        ],
        [
            'name'       => 'Customer interviews',
            'area'       => 'Research',
            'colour'     => '#1F6FCF',
            'status'     => 'done',
            'starts'     => -58,
            'due'        => -41,
            'completed'  => -42,
            'done'       => 5,
            'milestones' => 5,
        ],
        [
            'name'       => 'Office move',
            'area'       => 'Operations',
            'colour'     => '#00876C',
            'status'     => 'done',
            'starts'     => -80,
            'due'        => -52,
            'completed'  => -50,
            'done'       => 6,
            'milestones' => 6,
        ],
        [
            'name'       => 'Status page',
            'area'       => 'Engineering',
            'colour'     => '#5B3FD0',
            'status'     => 'done',
            'starts'     => -35,
            'due'        => -20,
            'completed'  => -21,
            'done'       => 5,
            'milestones' => 5,
        ],
        [
            'name'       => 'Holiday campaign',
            'area'       => 'Marketing',
            'colour'     => '#B4235F',
            'status'     => 'done',
            'starts'     => -50,
            'due'        => -10,
            'completed'  => -8,
            'done'       => 8,
            'milestones' => 8,
        ],
        [
            'name'       => 'API rate limits',
            'area'       => 'Engineering',
            'colour'     => '#1F6FCF',
            'status'     => 'at_risk',
            'starts'     => -18,
            'due'        => 4,
            'completed'  => null,
            'done'       => 2,
            'milestones' => 5,
        ],
        [
            'name'       => 'Annual report',
            'area'       => 'Finance',
            'colour'     => '#C9541A',
            'status'     => 'done',
            'starts'     => -64,
            'due'        => -27,
            'completed'  => -27,
            'done'       => 4,
            'milestones' => 4,
        ],
        [
            'name'       => 'Support macros',
            'area'       => 'Support',
            'colour'     => '#00876C',
            'status'     => 'done',
            'starts'     => -15,
            'due'        => -2,
            'completed'  => -3,
            'done'       => 5,
            'milestones' => 5,
        ],
        [
            'name'       => 'Data export',
            'area'       => 'Engineering',
            'colour'     => '#5B3FD0',
            'status'     => 'on_track',
            'starts'     => -4,
            'due'        => 16,
            'completed'  => null,
            'done'       => 1,
            'milestones' => 5,
        ],
        [
            'name'       => 'Team offsite',
            'area'       => 'People',
            'colour'     => '#1F6FCF',
            'status'     => 'planned',
            'starts'     => 30,
            'due'        => 33,
            'completed'  => null,
            'done'       => 0,
            'milestones' => 4,
        ],
        [
            'name'       => 'App store listing',
            'area'       => 'Marketing',
            'colour'     => '#B4235F',
            'status'     => 'on_track',
            'starts'     => -2,
            'due'        => 9,
            'completed'  => null,
            'done'       => 0,
            'milestones' => 4,
        ],
    ];

    /**
     * The steps of each kind of project, in order.
     *
     * @var array<string, list<string>>
     */
    public const array MILESTONES = [
        'Design'      => ['Audit what we have', 'Three directions', 'Pick one with the founders', 'Colour and type', 'Final files', 'One-page guide', 'Handoff to product'],
        'Product'     => ['Write the brief', 'Sketch the flows', 'Clickable prototype', 'Test with five customers', 'Build the first slice', 'Beta for 50 people', 'Release notes'],
        'Marketing'   => ['Pick the message', 'Book the venue', 'Press list', 'Launch page', 'Social posts', 'Partner emails', 'Launch day', 'Follow-up report'],
        'Support'     => ['List the top questions', 'Write the first ten articles', 'Search that works', 'Link from the app', 'Measure fewer tickets'],
        'Operations'  => ['Sign the lease', 'Floor plan', 'Order the furniture', 'Internet and power', 'Move-in day', 'Snag list'],
        'People'      => ['Agree the roles', 'Write the adverts', 'First interviews', 'Offers out'],
        'Growth'      => ['Map the journey', 'Write the emails', 'Set up the sends', 'Test on new sign-ups', 'Read the results'],
        'Research'    => ['Questions to answer', 'Find customers to talk to', 'Run the interviews', 'Sum up what we heard', 'Share the findings'],
        'Finance'     => ['Gather the numbers', 'First draft', 'Review with the founders', 'Send it out'],
        'Engineering' => ['Write the plan', 'Build it behind a flag', 'Test under load', 'Turn it on for everyone', 'Write the docs'],
    ];

    /**
     * Notes the account left on some of the sample projects: hours ago, and what they wrote.
     *
     * @var array<string, list<array{int, string}>>
     */
    public const array COMMENTS = [
        'Brand refresh' => [
            [50, 'The new green fails contrast on white at small sizes. Nudging it darker in the palette before the guide goes out.'],
            [3, 'The 16 px favicon loses the crossbar. Trying a heavier H tomorrow morning.'],
        ],
        'Mobile app v2' => [
            [26, 'Two of the five testers got stuck on the second onboarding screen. Moving the date back a week to fix it before the beta.'],
        ],
        'Lagos launch' => [
            [30, 'Venue confirmed for the 14th. Deposit paid, receipt is with finance.'],
            [6, 'Press list is at 42 names. Partner emails go out on Monday.'],
        ],
        'API rate limits' => [
            [18, 'Load test at twice the busiest hour held up. The flag stays off until the docs are written.'],
        ],
        'Q1 hiring plan' => [
            [40, 'Budget allows two roles, not three. Asking the founders which one waits.'],
        ],
    ];

    /**
     * Files on some sample projects: hours ago, the name, and whether it was shared in the comment from that hour.
     * Their contents are made when the demo loads, in LoadDemoData.
     *
     * @var array<string, list<array{int, string, bool}>>
     */
    public const array FILES = [
        'Brand refresh' => [
            [70, 'brand-guide-v3.pdf', false],
            [50, 'palette.csv', true],
            [2, 'logo-final.svg', false],
            [2, 'logo-mark.svg', false],
        ],
        'Mobile app v2' => [
            [26, 'onboarding-test-notes.pdf', true],
        ],
        'Lagos launch' => [
            [30, 'venue-deposit-receipt.pdf', true],
            [8, 'press-list.csv', false],
        ],
        'Q1 hiring plan' => [
            [44, 'hiring-budget.csv', false],
        ],
    ];

    /**
     * What each kind of project is for, in Markdown, as the edit page saves it.
     *
     * @var array<string, string>
     */
    public const array DESCRIPTIONS = [
        'Design'      => "New looks for what people see first, with a handoff kit the product team can use without asking design for every screen.\n\n- Works at 16 px and on a billboard\n- Passes contrast checks in light and dark\n- A one-page guide, plus files for Figma and the web",
        'Product'     => "The next slice of the product, tested with real customers before it reaches everyone.\n\n- A clear brief and the flows on one page\n- Five customer tests before we build\n- A beta for 50 people first",
        'Marketing'   => "One message, told everywhere at once: the launch page, the press, partners and social posts.\n\n- A launch page that answers the top questions\n- Partners briefed a week before\n- A short report on what worked",
        'Support'     => 'Answers people can find on their own, so the team spends its time on the hard questions.',
        'Operations'  => 'Everything the team needs on the first day in the new space, from the lease to the internet.',
        'People'      => 'The roles we need next quarter, and a fair, quick way to fill them.',
        'Growth'      => 'Emails and nudges that help new sign-ups get to their first win sooner.',
        'Research'    => "What customers told us, written up so every team can act on it.\n\n- Ten interviews across three markets\n- One page of findings, with quotes",
        'Finance'     => 'The numbers, checked twice and sent on time.',
        'Engineering' => "A change that keeps the app fast and safe as it grows, behind a flag until it is proven.\n\n- A written plan first\n- Load tests before it goes on for everyone",
    ];

    /**
     * Fills the sample account, made if it is missing.
     */
    public function run(LoadDemoData $loadDemoData): void
    {
        iterator_to_array($loadDemoData->handle(self::account()), false);
    }

    /**
     * The sample account, made with the password "password" if it is missing.
     */
    public static function account(): User
    {
        $user = User::query()->firstOrCreate(['email' => self::ACCOUNT['email']], [
            'name'                => self::ACCOUNT['name'],
            'password'            => Hash::make('password'),
            'password_changed_at' => now(),
            'email_verified_at'   => now(),
        ]);
        // @kit teams

        // It owns the sample team, Halcyon Studio.
        if ($user->homeTeam() === null) {
            app(CreateTeam::class)->handle($user, self::TEAM['name'], self::TEAM['slug']);
        }
        // @end

        return $user;
    }
}
