<?php

namespace App\Http\Controllers\Billing;

use App\Models\User;
use App\Billing\PaymentStep;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Billing\BuyAddOnRequest;

/**
 * An add-on bought once: with the card on file at once, or with another card on the provider's page or overlay.
 */
class AddOnController extends Controller
{
    public function store(BuyAddOnRequest $request): PaymentStep|RedirectResponse
    {
        $payer = $this->user($request);
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $addOn = $request->addOn();
        $quantity = $request->integer('quantity');
        $back = route('settings.show', ['section' => 'billing']);

        $elsewhere = $request->input('card') === 'new' || ! $payer::chargesCardOnFile();

        if ($elsewhere && ! $payer->paysLocally()) {
            return $payer->addOnCheckout($addOn, $quantity, $back, $back);
        }

        $bought = $addOn->describe($quantity);

        // Some providers take the payment a moment later, and their webhook keeps the add-on then.
        return back()->with('success', $payer->buyAddOn($addOn, $quantity) ?
            "Paid. {$bought} is yours." :
            "{$payer::billingProvider()} is taking the payment. {$bought} shows here once it goes through.");
    }

    private function user(Request $request): User
    {
        /** @var User $user */
        $user = $request->user();

        return $user;
    }
}
