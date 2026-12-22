<?php

use App\Models\User;
use Illuminate\Support\Facades\Notification;
use Illuminate\Auth\Notifications\ResetPassword;

test('people ask for a link to set a new password', function () {
    Notification::fake();
    $user = User::factory()->create();

    $this->get(route('password.request'))
        ->assertInertia(fn ($page) => $page->component('auth/ForgotPassword'));
    $this->post(route('password.email'), ['email' => $user->email])->assertSessionHas('status');

    Notification::assertSentTo($user, ResetPassword::class);
});

test('the link sets a new password', function () {
    Notification::fake();
    $user = User::factory()->create();

    $this->post(route('password.email'), ['email' => $user->email]);

    Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
        $this->get(route('password.reset', [
            'token' => $notification->token,
            'email' => $user->email,
        ]))
            ->assertInertia(fn ($page) => $page->component('auth/ResetPassword')->where('email', $user->email));

        $response = $this->post(route('password.update'), [
            'token'                 => $notification->token,
            'email'                 => $user->email,
            'password'              => 'a-new-long-password',
            'password_confirmation' => 'a-new-long-password',
        ]);

        $response->assertSessionHasNoErrors()->assertRedirect(route('login'));

        return true;
    });
});
