<?php

namespace App\Http\Controllers\Billing;

use App\Models\User;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;
use Symfony\Component\HttpFoundation\Response;

/**
 * A payment that failed: try the card on file again, or pay on the provider's page with another card.
 */
class PaymentController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('manage-billing');

        /** @var User $payer */
        $payer = $request->user();
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $payer->retryPayment();

        return back()->with('success', 'Paid. Thanks for sorting it out.');
    }

    public function show(Request $request): Response
    {
        Gate::authorize('manage-billing');

        /** @var User $payer */
        $payer = $request->user();
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $url = $payer->failedInvoice()?->pay_url;

        return $url !== null ? Inertia::location($url) : back();
    }
}
