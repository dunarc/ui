<?php

use Carbon\CarbonInterface;
use App\Models\WebhookEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use App\Webhooks\WebhookHandler;
use App\Jobs\ProcessWebhookEvent;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Route;
use App\Actions\Webhooks\HandleWebhookEvent;
use App\Http\Controllers\Webhooks\WebhookController;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

/**
 * A made-up service, so the inbox is tested the same whichever payment provider the app has.
 */
class TestWebhooks extends WebhookHandler
{
    /** @var list<string> */
    public static array $handled = [];

    public static bool $broken = false;

    public function verify(Request $request): void
    {
        if ($request->header('Test-Signature') !== 'signed') {
            throw new AccessDeniedHttpException('Invalid webhook signature.');
        }
    }

    public function id(array $payload, string $body): string
    {
        return (string) $payload['id'];
    }

    public function type(array $payload): string
    {
        return (string) $payload['type'];
    }

    public function occurredAt(array $payload): ?CarbonInterface
    {
        return Carbon::parse($payload['at']);
    }

    public function customer(array $payload): ?string
    {
        return $payload['customer'] ?? null;
    }

    public function handle(array $payload): void
    {
        if (self::$broken) {
            throw new RuntimeException('The plan in this event does not exist.');
        }

        self::$handled[] = (string) $payload['id'];
    }
}

beforeEach(function () {
    TestWebhooks::$handled = [];
    TestWebhooks::$broken = false;

    $test = [
        'path'    => 'test/webhook',
        'route'   => 'test.webhook',
        'handler' => TestWebhooks::class,
    ];
    config(['webhooks.sources.test' => $test]);

    Route::post('test/webhook', WebhookController::class)->defaults('source', 'test');
});

/**
 * @return array<string, mixed>
 */
function testEvent(string $id, string $at = '2026-12-24 10:00:00'): array
{
    return [
        'id'       => $id,
        'type'     => 'payment.done',
        'customer' => 'cus_1',
        'at'       => $at,
    ];
}

test('an event is kept, answered and handled', function () {
    $this->postJson('test/webhook', testEvent('evt_1'), ['Test-Signature' => 'signed'])->assertOk();

    expect(TestWebhooks::$handled)->toBe(['evt_1'])
        ->and(WebhookEvent::query()->sole())
        ->source->toBe('test')
        ->type->toBe('payment.done')
        ->customer->toBe('cus_1')
        ->attempts->toBe(1)
        ->isProcessed()->toBeTrue();
});

test('the same event sent again is answered but handled once', function () {
    $this->postJson('test/webhook', testEvent('evt_1'), ['Test-Signature' => 'signed'])->assertOk();
    $this->postJson('test/webhook', testEvent('evt_1'), ['Test-Signature' => 'signed'])->assertOk();

    expect(TestWebhooks::$handled)->toBe(['evt_1'])
        ->and(WebhookEvent::query()->count())->toBe(1);
});

test('an event without the service\'s signature is refused and not kept', function () {
    $this->postJson('test/webhook', testEvent('evt_1'), ['Test-Signature' => 'forged'])->assertForbidden();

    expect(WebhookEvent::query()->count())->toBe(0);
});

test('the service hears back at once, and the job is queued', function () {
    Queue::fake();

    $this->postJson('test/webhook', testEvent('evt_1'), ['Test-Signature' => 'signed'])->assertOk();

    Queue::assertPushed(ProcessWebhookEvent::class, fn (ProcessWebhookEvent $job) => $job->event->event_id === 'evt_1');
    expect(TestWebhooks::$handled)->toBe([]);
});

test('an event that fails is kept with its error, and the service still hears back', function () {
    TestWebhooks::$broken = true;

    $this->postJson('test/webhook', testEvent('evt_1'), ['Test-Signature' => 'signed'])->assertOk();

    expect(WebhookEvent::query()->sole())
        ->isProcessed()->toBeFalse()
        ->hasFailed()->toBeTrue()
        ->error->toBe('The plan in this event does not exist.');
});

test('failed events are replayed once the bug is fixed', function () {
    $failed = WebhookEvent::factory()->failed()->create([
        'source'   => 'test',
        'event_id' => 'evt_1',
        'payload'  => testEvent('evt_1'),
    ]);
    WebhookEvent::factory()->processed()->create(['source' => 'test']);

    $this->artisan('app:webhooks:replay', ['--failed' => true])
        ->expectsOutputToContain('Sent 1 event to be handled again.')
        ->assertSuccessful();

    expect(TestWebhooks::$handled)->toBe(['evt_1'])
        ->and($failed->fresh())
        ->isProcessed()->toBeTrue()
        ->hasFailed()->toBeFalse()
        ->error->toBeNull();
});

test('replay needs an event or --failed', function () {
    $this->artisan('app:webhooks:replay')->assertFailed();
});

test('an event waits while an older one of the same customer is still to be handled', function () {
    $older = WebhookEvent::factory()->create([
        'source'      => 'test',
        'customer'    => 'cus_1',
        'occurred_at' => '2026-12-24 09:00:00',
    ]);
    $newer = WebhookEvent::factory()->create([
        'source'      => 'test',
        'customer'    => 'cus_1',
        'payload'     => testEvent('evt_2'),
        'occurred_at' => '2026-12-24 10:00:00',
    ]);

    $job = (new ProcessWebhookEvent($newer))->onConnection('database')->withFakeQueueInteractions();
    $job->handle(app(HandleWebhookEvent::class));

    $job->assertReleased();
    expect(TestWebhooks::$handled)->toBe([]);

    $older->forceFill(['processed_at' => now()])->save();
    $job = (new ProcessWebhookEvent($newer))->onConnection('database')->withFakeQueueInteractions();
    $job->handle(app(HandleWebhookEvent::class));

    $job->assertNotReleased();
    expect(TestWebhooks::$handled)->toBe(['evt_2']);
});

test('an older event that already failed a try does not hold up the newer ones', function () {
    WebhookEvent::factory()->create([
        'source'      => 'test',
        'customer'    => 'cus_1',
        'attempts'    => 1,
        'error'       => 'api_key cannot be the empty string',
        'occurred_at' => '2026-12-24 09:00:00',
    ]);
    $newer = WebhookEvent::factory()->create([
        'source'      => 'test',
        'customer'    => 'cus_1',
        'payload'     => testEvent('evt_2'),
        'occurred_at' => '2026-12-24 10:00:00',
    ]);

    $job = (new ProcessWebhookEvent($newer))->onConnection('database')->withFakeQueueInteractions();
    $job->handle(app(HandleWebhookEvent::class));

    $job->assertNotReleased();
    expect(TestWebhooks::$handled)->toBe(['evt_2']);
});

test('handled events go after the days in config/webhooks.php, failed ones stay', function () {
    config(['webhooks.delete_after_days' => 90]);
    $old = WebhookEvent::factory()->processed()->create(['processed_at' => now()->subDays(91)]);
    $recent = WebhookEvent::factory()->processed()->create(['processed_at' => now()->subDays(10)]);
    $failed = WebhookEvent::factory()->failed()->create(['created_at' => now()->subDays(200)]);

    $this->artisan('model:prune', ['--model' => [WebhookEvent::class]])->assertSuccessful();

    expect(WebhookEvent::query()->pluck('id')->sort()->values()->all())->toBe(collect([$recent->id, $failed->id])->sort()->values()->all())
        ->and(WebhookEvent::query()->whereKey($old->id)->exists())->toBeFalse();
});

test('with no days set every event is kept', function () {
    config(['webhooks.delete_after_days' => null]);
    WebhookEvent::factory()->processed()->create(['processed_at' => now()->subYears(3)]);

    $this->artisan('model:prune', ['--model' => [WebhookEvent::class]])->assertSuccessful();

    expect(WebhookEvent::query()->count())->toBe(1);
});
// @kit admin

test('the owner admin counts the webhook events that failed', function () {
    signedInAdmin();
    WebhookEvent::factory()->failed()->count(2)->create();
    WebhookEvent::factory()->processed()->create();

    $this->get(route('admin.users.index'))
        ->assertInertia(fn ($page) => $page->where('admin.system.webhooks', 2));
});
// @end
