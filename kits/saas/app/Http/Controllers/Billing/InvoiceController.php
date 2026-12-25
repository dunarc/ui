<?php

namespace App\Http\Controllers\Billing;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Contracts\View\View;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;

/**
 * An invoice's PDF: the provider's own, or a page to print for one made without a provider.
 */
class InvoiceController extends Controller
{
    public function show(Request $request, int $invoice): View|RedirectResponse
    {
        Gate::authorize('manage-billing');

        /** @var User $user */
        $user = $request->user();
        $payer = $user;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        // @end

        // Only an invoice of whoever pays here, so a number typed into the address shows nothing else.
        $found = $payer->billingInvoices()->findOrFail($invoice);

        $pdf = $payer->invoicePdf($found);

        if ($pdf !== null) {
            return redirect()->away($pdf);
        }

        return view('billing.invoice', [
            'invoice' => $found,
            'details' => $payer->billingDetails($payer->name, $user->email),
        ]);
    }
}
