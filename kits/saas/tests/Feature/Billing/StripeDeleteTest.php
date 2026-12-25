<?php

use App\Models\User;
use App\Billing\Plans;
use Stripe\StripeClient;
use Stripe\Exception\ApiConnectionException;
use Stripe\Exception\InvalidRequestException;

// Deleting whoever pays, with Stripe's key in place. No test here reaches Stripe.

beforeEach(function () {
    config([
        'billing.free_plan' => 'starter',
        'cashier.secret'    => 'sk_test_1234',
    ]);
});

/**
 * Someone on Pro through Stripe, whose subscription Stripe knows.
 */
function payingStripe(): User
{
    $user = User::factory()->create();
    $payer = payerOf($user);
    $payer->forceFill(['stripe_id' => 'cus_1234'])->save();
    $payer->startDemoSubscription(Plans::find('pro'), 'yearly', 4);
    $payer->subscription()->forceFill(['stripe_id' => 'sub_1234'])->save();

    return $user;
}

/**
 * Stands in for Stripe: notes each subscription it is asked to cancel, or fails with the exception given.
 */
function cancelsInStripe(?Exception $exception = null): object
{
    $stripe = new class extends StripeClient
    {
        public object $subscriptions;

        public function __construct() {}
    };
    $stripe->subscriptions = new class($exception)
    {
        /** @var list<string> */
        public array $cancelled = [];

        public function __construct(private ?Exception $exception) {}

        public function cancel(string $id): void
        {
            if ($this->exception !== null) {
                throw $this->exception;
            }

            $this->cancelled[] = $id;
        }
    };
    app()->bind(StripeClient::class, fn () => $stripe);

    return $stripe->subscriptions;
}

test('deleting the account cancels the plan in Stripe at once', function () {
    $user = payingStripe();
    $stripe = cancelsInStripe();

    $this->actingAs($user)
        ->delete(route('settings.account.destroy'), [
            'email'    => $user->email,
            'password' => 'password',
        ])
        ->assertRedirect(route('login'));

    expect($stripe->cancelled)->toBe(['sub_1234'])
        ->and(User::query()->find($user->id))->toBeNull();
});

test('an account stays, signed in, when Stripe can not cancel its plan', function () {
    $user = payingStripe();
    cancelsInStripe(new ApiConnectionException('No route to host'));

    $this->actingAs($user)
        ->from(route('settings.show', ['section' => 'security']))
        ->delete(route('settings.account.destroy'), [
            'email'    => $user->email,
            'password' => 'password',
        ])
        ->assertSessionHas('error');

    $this->assertAuthenticatedAs($user);
    expect($user->fresh())->not->toBeNull()
        ->and(payerOf($user->fresh())->subscribedPrice())->not->toBeNull();
});

test('a plan already gone from Stripe does not stop the delete', function () {
    $payer = payerOf(payingStripe());
    $gone = InvalidRequestException::factory('No such subscription: sub_1234', stripeCode: 'resource_missing');
    cancelsInStripe($gone);

    $payer->endPlans();

    expect($payer->subscription()->ended())->toBeTrue();
});

test('ending the plans twice asks Stripe once', function () {
    $payer = payerOf(payingStripe());
    $stripe = cancelsInStripe();

    $payer->endPlans();
    $payer->endPlans();

    expect($stripe->cancelled)->toHaveCount(1);
});
// @kit teams

test('a team stays when Stripe can not cancel its plan, and goes once it can', function () {
    $user = payingStripe();
    $team = $user->currentTeamOrFail();
    cancelsInStripe(new ApiConnectionException('No route to host'));
    $delete = fn () => $this->actingAs($user)->delete(route('settings.team.destroy'), ['name' => $team->name]);

    $delete()->assertSessionHas('error');
    expect($team->fresh())->not->toBeNull();

    $stripe = cancelsInStripe();
    $delete()->assertSessionHas('success');

    expect($stripe->cancelled)->toBe(['sub_1234'])
        ->and($team->fresh())->toBeNull();
});

test('a team with others in it keeps its plan when its owner leaves for good', function () {
    $user = payingStripe();
    $team = $user->currentTeamOrFail();
    User::factory()->inTeam($team)->create();
    $stripe = cancelsInStripe();

    $this->actingAs($user)->delete(route('settings.account.destroy'), [
        'email'    => $user->email,
        'password' => 'password',
    ]);

    expect($stripe->cancelled)->toBe([])
        ->and($team->fresh()->subscribedPrice())->not->toBeNull();
});
// @end
// @kit admin

test('the audit log does not say an account was deleted when its plan could not be cancelled', function () {
    $user = payingStripe();
    cancelsInStripe(new ApiConnectionException('No route to host'));
    signedInAdmin();

    $this->delete(route('admin.users.destroy', $user), ['reason' => 'Asked us to'])->assertSessionHas('error');

    $this->assertDatabaseCount('admin_audits', 0);
    expect($user->fresh())->not->toBeNull();
});
// @end
