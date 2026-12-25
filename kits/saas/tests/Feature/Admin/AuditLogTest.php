<?php

use App\Models\User;
use App\Enums\AuditKind;
use App\Models\AdminAudit;
use App\Actions\Admin\RecordAudit;

test('the audit log lists what admins did, newest first, and filters by kind', function () {
    $admin = signedInAdmin();
    $record = app(RecordAudit::class);
    $record->handle($admin, AuditKind::Account, 'Sent a password reset link to Ngozi Eze');
    $this->travel(1)->minutes();
    $record->handle($admin, AuditKind::Lock, 'Suspended Adaeze Braithwaite', 'Payment dispute');

    $this->get(route('admin.audit'))
        ->assertInertia(fn ($page) => $page
            ->component('admin/Audit')
            ->has('entries.data', 2)
            ->where('entries.data.0.text', 'Suspended Adaeze Braithwaite')
            ->where('entries.data.0.reason', 'Payment dispute')
            ->where('entries.data.0.admin', 'Amara Okafor'));

    $this->get(route('admin.audit', ['kind' => 'account']))
        ->assertInertia(fn ($page) => $page
            ->has('entries.data', 1)
            ->where('entries.data.0.kind', 'account'));
});

test('entries can\'t be changed or deleted, and go after two years', function () {
    $admin = User::factory()->admin()->create();
    $entry = app(RecordAudit::class)->handle($admin, AuditKind::Account, 'Sent a password reset link to Ngozi Eze');

    expect(fn () => $entry->update(['text' => 'Something else']))->toThrow(LogicException::class)
        ->and(fn () => $entry->delete())->toThrow(LogicException::class);

    $this->travel(2)->years();
    $this->travel(1)->days();
    $this->artisan('model:prune', ['--model' => [AdminAudit::class]])->assertSuccessful();

    expect(AdminAudit::query()->count())->toBe(0);
});
