<?php

namespace App\Http\Controllers\Admin;

use App\Models\Team;
use App\Models\User;
use App\Enums\AuditKind;
use App\Billing\PaymentProblem;
use App\Actions\Admin\RecordAudit;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Admin\HelpRequest;

/**
 * Helps whoever pays from their panel in the owner admin. Each thing done goes in the audit log.
 */
class HelpController extends Controller
{
    public function store(HelpRequest $request, string $payer, RecordAudit $audit): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();
        $payers = User::query();
        // @kit teams
        $payers = Team::query();
        // @end
        $payer = $payers->findOrFail($payer);
        $action = $request->action();

        // The panel can be older than what happened since, such as a payment that went through by itself.
        if (! in_array($action, $payer->helpActions(), true)) {
            return back()->with('error', "That does not apply to {$payer->name} any more.");
        }

        try {
            $did = $payer->help($action, $request->amount());
        } catch (PaymentProblem $problem) {
            // The bank wants the owner of the card, so there is nothing for the admin to confirm.
            return back()->with('error', $problem->confirmUrl !== null ?
                "The bank asks {$payer->name} to confirm the payment themselves." :
                $problem->getMessage());
        }

        $audit->handle($admin, AuditKind::Money, $did, $request->reason(), $payer);

        return back()->with('success', "{$did}.");
    }
}
