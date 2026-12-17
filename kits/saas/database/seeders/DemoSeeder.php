<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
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
    public const array ACCOUNT = ['name' => 'Amara Okafor', 'email' => 'amara@halcyon.studio'];

    /**
     * The sample projects. Dates are days from today: a start of -44 began 44 days ago.
     *
     * @var list<array{name: string, area: string, colour: string, status: string, starts: int, due: int, completed: int|null, done: int, milestones: int}>
     */
    public const array PROJECTS = [
        ['name' => 'Brand refresh', 'area' => 'Design', 'colour' => '#1F6FCF', 'status' => 'on_track', 'starts' => -44, 'due' => 3, 'completed' => null, 'done' => 5, 'milestones' => 7],
        ['name' => 'Mobile app v2', 'area' => 'Product', 'colour' => '#00876C', 'status' => 'at_risk', 'starts' => -38, 'due' => 6, 'completed' => null, 'done' => 3, 'milestones' => 7],
        ['name' => 'Lagos launch', 'area' => 'Marketing', 'colour' => '#C9541A', 'status' => 'at_risk', 'starts' => -30, 'due' => -1, 'completed' => null, 'done' => 7, 'milestones' => 8],
        ['name' => 'Help centre', 'area' => 'Support', 'colour' => '#1F6FCF', 'status' => 'on_track', 'starts' => -12, 'due' => 24, 'completed' => null, 'done' => 1, 'milestones' => 5],
        ['name' => 'Partner portal', 'area' => 'Product', 'colour' => '#5B3FD0', 'status' => 'planned', 'starts' => 19, 'due' => 48, 'completed' => null, 'done' => 0, 'milestones' => 6],
        ['name' => 'Abuja branch fit-out', 'area' => 'Operations', 'colour' => '#00876C', 'status' => 'on_track', 'starts' => -26, 'due' => 35, 'completed' => null, 'done' => 3, 'milestones' => 6],
        ['name' => 'Q1 hiring plan', 'area' => 'People', 'colour' => '#B4235F', 'status' => 'at_risk', 'starts' => -9, 'due' => 21, 'completed' => null, 'done' => 1, 'milestones' => 4],
        ['name' => 'Onboarding emails', 'area' => 'Growth', 'colour' => '#C9541A', 'status' => 'on_track', 'starts' => -20, 'due' => 29, 'completed' => null, 'done' => 3, 'milestones' => 5],
        ['name' => 'Pricing study', 'area' => 'Research', 'colour' => '#5B3FD0', 'status' => 'done', 'starts' => -40, 'due' => -5, 'completed' => -6, 'done' => 5, 'milestones' => 5],
        ['name' => 'Investor update', 'area' => 'Finance', 'colour' => '#1F6FCF', 'status' => 'done', 'starts' => -24, 'due' => -16, 'completed' => -19, 'done' => 4, 'milestones' => 4],
        ['name' => 'Checkout redesign', 'area' => 'Design', 'colour' => '#B4235F', 'status' => 'on_track', 'starts' => -16, 'due' => 12, 'completed' => null, 'done' => 2, 'milestones' => 6],
        ['name' => 'Referral programme', 'area' => 'Growth', 'colour' => '#00876C', 'status' => 'planned', 'starts' => 6, 'due' => 40, 'completed' => null, 'done' => 0, 'milestones' => 5],
        ['name' => 'Payroll move', 'area' => 'Finance', 'colour' => '#C9541A', 'status' => 'on_track', 'starts' => -6, 'due' => 0, 'completed' => null, 'done' => 3, 'milestones' => 4],
        ['name' => 'Design system tokens', 'area' => 'Design', 'colour' => '#5B3FD0', 'status' => 'done', 'starts' => -70, 'due' => -30, 'completed' => -33, 'done' => 6, 'milestones' => 6],
        ['name' => 'Customer interviews', 'area' => 'Research', 'colour' => '#1F6FCF', 'status' => 'done', 'starts' => -58, 'due' => -41, 'completed' => -42, 'done' => 5, 'milestones' => 5],
        ['name' => 'Office move', 'area' => 'Operations', 'colour' => '#00876C', 'status' => 'done', 'starts' => -80, 'due' => -52, 'completed' => -50, 'done' => 6, 'milestones' => 6],
        ['name' => 'Status page', 'area' => 'Engineering', 'colour' => '#5B3FD0', 'status' => 'done', 'starts' => -35, 'due' => -20, 'completed' => -21, 'done' => 5, 'milestones' => 5],
        ['name' => 'Holiday campaign', 'area' => 'Marketing', 'colour' => '#B4235F', 'status' => 'done', 'starts' => -50, 'due' => -10, 'completed' => -8, 'done' => 8, 'milestones' => 8],
        ['name' => 'API rate limits', 'area' => 'Engineering', 'colour' => '#1F6FCF', 'status' => 'at_risk', 'starts' => -18, 'due' => 4, 'completed' => null, 'done' => 2, 'milestones' => 5],
        ['name' => 'Annual report', 'area' => 'Finance', 'colour' => '#C9541A', 'status' => 'done', 'starts' => -64, 'due' => -27, 'completed' => -27, 'done' => 4, 'milestones' => 4],
        ['name' => 'Support macros', 'area' => 'Support', 'colour' => '#00876C', 'status' => 'done', 'starts' => -15, 'due' => -2, 'completed' => -3, 'done' => 5, 'milestones' => 5],
        ['name' => 'Data export', 'area' => 'Engineering', 'colour' => '#5B3FD0', 'status' => 'on_track', 'starts' => -4, 'due' => 16, 'completed' => null, 'done' => 1, 'milestones' => 5],
        ['name' => 'Team offsite', 'area' => 'People', 'colour' => '#1F6FCF', 'status' => 'planned', 'starts' => 30, 'due' => 33, 'completed' => null, 'done' => 0, 'milestones' => 4],
        ['name' => 'App store listing', 'area' => 'Marketing', 'colour' => '#B4235F', 'status' => 'on_track', 'starts' => -2, 'due' => 9, 'completed' => null, 'done' => 0, 'milestones' => 4],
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
        return User::query()->firstOrCreate(['email' => self::ACCOUNT['email']], [
            'name'              => self::ACCOUNT['name'],
            'password'          => Hash::make('password'),
            'email_verified_at' => now(),
        ]);
    }
}
