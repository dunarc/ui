<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use App\Billing\Money;
use App\Enums\AuditKind;
use App\Billing\BillingInvoice;
use App\Billing\PaymentProblem;
use App\Actions\Admin\RecordAudit;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Notifications\PaymentRefunded;
use App\Http\Requests\Admin\RefundRequest;
use Illuminate\Support\Facades\Notification;

/**
 * Gives a payment back from the owner admin, to the card it was paid with.
 */
class RefundController extends Controller
{
    public function store(RefundRequest $request, BillingInvoice $invoice, RecordAudit $audit): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();
        // @kit !teams
        $payer = $invoice->user;
        $told = $payer;
        // @else
        $payer = $invoice->team;
        // The people who manage the team's billing.
        $told = $payer?->runners();
        // @end

        if ($payer === null) {
            return back()->with('error', 'Whoever paid this was deleted. Refund it at the payment provider.');
        }

        $amount = $request->integer('amount');

        try {
            $creditNote = $payer->refund($invoice, $amount);
        } catch (PaymentProblem $problem) {
            return back()->with('error', $problem->getMessage());
        }

        $money = Money::format($amount, $invoice->currency);
        $audit->handle($admin, AuditKind::Money, "Refunded {$money} to {$payer->name}", $request->reason(), $payer);

        if ($request->boolean('email')) {
            Notification::send($told, new PaymentRefunded($payer->name, $money, $invoice, $creditNote));
        }

        return back()->with('success', "{$money} is on its way back to {$payer->name}.");
    }
}
