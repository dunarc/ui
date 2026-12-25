<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use App\Notifications\AccountDeleted;
use App\Notifications\VerifyNewEmail;
use App\Notifications\QueuedNotification;
use App\Notifications\OwnershipTransferred;

/**
 * Handles the waiting jobs as a worker would: in a process with no team open.
 */
function runQueue(): void
{
    // @kit teams
    URL::defaults(['team' => null]);
    // @end
    test()->artisan('queue:work', ['connection' => 'database', '--stop-when-empty' => true])->assertSuccessful();
}

test('every notification goes through the queue', function () {
    foreach (glob(app_path('Notifications/*.php')) ?: [] as $file) {
        $class = 'App\\Notifications\\'.basename($file, '.php');

        expect(is_a($class, QueuedNotification::class, true))->toBeTrue("{$class} is not queued.");
    }
});

test('an email waits on the queue, and a worker with no team open can send it', function () {
    config(['queue.default' => 'database']);
    $user = User::factory()->create(['pending_email' => 'new@example.com']);

    $user->notify(new AccountDeleted);
    $user->notify(new VerifyNewEmail($user));

    expect(DB::table('jobs')->count())->toBe(2)
        ->and(app('mailer')->getSymfonyTransport()->messages())->toHaveCount(0);

    runQueue();

    expect(DB::table('failed_jobs')->count())->toBe(0)
        ->and(app('mailer')->getSymfonyTransport()->messages())->toHaveCount(2);
});
// @kit teams

test('the bell shows it at once, while its email waits', function () {
    config(['queue.default' => 'database']);
    $user = User::factory()->create();
    $from = User::factory()->create();

    $user->notify(new OwnershipTransferred($user->currentTeam, $from));

    expect($user->notifications()->count())->toBe(1)
        ->and(DB::table('jobs')->count())->toBe(1);

    runQueue();

    expect(DB::table('failed_jobs')->count())->toBe(0);
});
// @end
