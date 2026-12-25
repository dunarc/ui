<?php

use App\Models\User;
use App\Support\MaintenancePlan;
use App\Models\MaintenanceSubscriber;
use Illuminate\Support\Facades\Route;
use App\Notifications\BackFromMaintenance;
use Illuminate\Support\Facades\Notification;
use Illuminate\Session\TokenMismatchException;
use Illuminate\Foundation\Events\MaintenanceModeDisabled;

afterEach(function () {
    if (app()->maintenanceMode()->active()) {
        $this->artisan('up');
    }

    MaintenancePlan::forget();
});

test('an unknown address shows the 404 page with the closest address', function () {
    $this->get('/overveiw')
        ->assertNotFound()
        ->assertInertia(fn ($page) => $page
            ->component('errors/NotFound')
            ->where('path', '/overveiw')
            ->where('suggestion', '/overview')
            ->where('email', null));
});

test('the 404 page knows who is signed in', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get('/no-such-page-at-all')
        ->assertNotFound()
        ->assertInertia(fn ($page) => $page
            ->component('errors/NotFound')
            ->where('suggestion', null)
            ->where('email', $user->email));
});

test('a project that does not exist shows the 404 page with what its search and links need', function () {
    $user = User::factory()->create();
    $page = ['project' => 'HAL-999'];
    // @kit teams
    $page['team'] = $user->currentTeamOrFail()->slug;
    // @end

    $this->actingAs($user)
        ->get(route('projects.show', $page))
        ->assertNotFound()
        ->assertInertia(fn ($page) => $page
            ->component('errors/NotFound')
            ->where('auth.user.email', $user->email));
});

// @kit teams
test('a team that does not exist, or that they are not in, shows the 404 page inside their own team', function () {
    $user = User::factory()->create();
    $other = User::factory()->create()->currentTeamOrFail();

    foreach (['no-such-team', $other->slug] as $slug) {
        $this->actingAs($user)
            ->get("/{$slug}/overview")
            ->assertNotFound()
            ->assertInertia(fn ($page) => $page
                ->component('errors/NotFound')
                ->where('auth.user.email', $user->email)
                ->where('team.current.slug', $user->currentTeamOrFail()->slug));
    }
});
// @end

test('the 403 page shows the reason given', function () {
    Route::middleware('web')
        ->get('/_test/forbidden', fn () => abort(403, 'Only owners can see billing.'));
    Route::middleware('web')
        ->get('/_test/forbidden-plain', fn () => abort(403));

    $this->get('/_test/forbidden')
        ->assertForbidden()
        ->assertInertia(fn ($page) => $page->component('errors/Forbidden')->where('message', 'Only owners can see billing.'));

    $this->get('/_test/forbidden-plain')
        ->assertInertia(fn ($page) => $page->where('message', null));
});

test('the 419 page says how long a page can sit open', function () {
    config(['session.lifetime' => 120]);
    Route::middleware('web')
        ->post('/_test/expired', fn () => throw new TokenMismatchException);

    $this->post('/_test/expired')
        ->assertStatus(419)
        ->assertInertia(fn ($page) => $page->component('errors/Expired')->where('minutes', 120));
});

test('the 429 page counts down from the time Laravel gives', function () {
    Route::middleware(['web', 'throttle:1,1'])
        ->get('/_test/busy', fn () => 'ok');

    $this->get('/_test/busy')->assertOk();

    $this->get('/_test/busy')
        ->assertTooManyRequests()
        ->assertHeader('Retry-After')
        ->assertInertia(fn ($page) => $page
            ->component('errors/TooMany')
            ->where('seconds', fn (int $seconds) => $seconds > 0 && $seconds <= 60));
});

test('the 500 page gives a reference that the log carries too', function () {
    config([
        'app.debug' => false,
        'app.name'  => 'Halcyon',
    ]);
    Route::middleware('web')
        ->get('/_test/broken', fn () => throw new RuntimeException('Boom'));

    $this->get('/_test/broken')
        ->assertServerError()
        ->assertInertia(fn ($page) => $page
            ->component('errors/ServerError')
            ->where('reference', fn (string $reference) => (bool) preg_match('/^HAL-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/', $reference)));
});

test('while debugging, a server error shows Laravel\'s own page', function () {
    config(['app.debug' => true]);
    Route::middleware('web')
        ->get('/_test/broken', fn () => throw new RuntimeException('Boom'));

    $this->get('/_test/broken')
        ->assertServerError()
        ->assertSee('RuntimeException')
        ->assertDontSee('data-page="app"', false);
});

test('requests that want JSON keep getting JSON', function () {
    $this->getJson('/no-such-page')
        ->assertNotFound()
        ->assertJsonStructure(['message']);
});

test('the maintenance page shows the plan and when it should be back', function () {
    $this->artisan('down', ['--retry' => 1200]);
    $this->artisan('app:maintenance:plan', [
        'message' => 'We are moving to faster servers.',
        '--step'  => ['Back up everything', 'Upgrade the database', 'Check it all works'],
    ])->assertSuccessful();
    $this->artisan('app:maintenance:plan', [
        '--next'     => true,
        '--progress' => 64,
    ])->assertSuccessful();

    $this->get('/overview')
        ->assertServiceUnavailable()
        ->assertInertia(fn ($page) => $page
            ->component('errors/Maintenance')
            ->where('plan.message', 'We are moving to faster servers.')
            ->where('plan.steps.0.state', 'done')
            ->where('plan.steps.1.state', 'now')
            ->where('plan.steps.2.state', 'next')
            ->where('plan.progress', 64)
            ->whereNot('plan.backAt', null));
});

test('people can ask for an email while the app is down', function () {
    $this->artisan('down');

    $this->postJson('/maintenance/notify', ['email' => 'Ada@Example.com'])
        ->assertCreated()
        ->assertJson(['email' => 'ada@example.com']);

    $this->postJson('/maintenance/notify', ['email' => 'not an email'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email' => 'That does not look like an email address.']);

    expect(MaintenanceSubscriber::query()->pluck('email')->all())->toBe(['ada@example.com']);
});

test('bringing the app back emails everyone who asked, once', function () {
    Notification::fake();
    MaintenanceSubscriber::factory()->create(['email' => 'ada@example.com']);
    MaintenancePlan::start('Moving servers.', ['Back up everything']);

    event(new MaintenanceModeDisabled);

    Notification::assertSentOnDemand(BackFromMaintenance::class, fn ($notification, $channels, $notifiable) => $notifiable->routes['mail'] === 'ada@example.com');
    expect(MaintenanceSubscriber::query()->count())->toBe(0)
        ->and(is_file(MaintenancePlan::path()))->toBeFalse();
});
