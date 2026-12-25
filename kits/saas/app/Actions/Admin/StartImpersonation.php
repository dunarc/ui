<?php

namespace App\Actions\Admin;

use App\Models\User;
use App\Enums\AuditKind;
use Illuminate\Http\Request;
use App\Notifications\SignedInAsYou;
use App\Support\Admin\Impersonation;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class StartImpersonation
{
    public function __construct(private RecordAudit $recordAudit) {}

    /**
     * Signs an admin in as someone for a set time. It goes in the audit log, and the person gets an email saying why.
     */
    public function handle(Request $request, User $admin, User $user, string $reason, int $minutes): void
    {
        $refusal = Impersonation::refusal($admin, $user);

        if ($refusal !== null) {
            throw ValidationException::withMessages(['reason' => $refusal]);
        }

        $this->recordAudit->handle(
            $admin,
            AuditKind::SignedInAs,
            "Signed in as {$user->name} for {$minutes} minutes",
            $reason,
            $user,
        );

        $confirmedAt = $request->session()->get('auth.password_confirmed_at');

        Auth::guard('web')->login($user);
        // The admin's own password confirmation must not open pages that ask for theirs.
        $request->session()->forget('auth.password_confirmed_at');
        $request->session()->put(Impersonation::KEY, [
            'admin'        => $admin->getKey(),
            'user'         => $user->getKey(),
            'reason'       => $reason,
            'ends_at'      => now()->addMinutes($minutes)->toIso8601String(),
            'confirmed_at' => $confirmedAt,
        ]);

        $user->notify(new SignedInAsYou($admin->name, $reason));
    }
}
