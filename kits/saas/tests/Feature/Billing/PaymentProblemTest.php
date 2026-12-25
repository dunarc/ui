<?php

use App\Billing\PaymentProblem;

test('the provider\'s own reason shows only while debugging', function () {
    $reason = new RuntimeException('You must set an account or business name.');

    config(['app.debug' => true]);
    expect(PaymentProblem::because('Stripe could not do that.', 'Stripe', $reason)->getMessage())
        ->toBe('Stripe could not do that. Stripe says: You must set an account or business name.');

    config(['app.debug' => false]);
    expect(PaymentProblem::because('Stripe could not do that.', 'Stripe', $reason)->getMessage())
        ->toBe('Stripe could not do that.');
});
