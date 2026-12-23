<?php

namespace App\Http\Controllers\Billing;

use App\Models\User;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Billing\BillingDetailsRequest;

/**
 * Settings › Billing › Edit: the name and address on invoices.
 */
class BillingDetailsController extends Controller
{
    public function update(BillingDetailsRequest $request): RedirectResponse
    {
        /** @var User $payer */
        $payer = $request->user();
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $payer->saveBillingDetails($request->details());

        return back()->with('success', 'Billing details saved.');
    }
}
