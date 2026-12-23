<?php

namespace App\Http\Controllers\Billing;

use App\Models\User;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\BuyAddOnRequest;
use Symfony\Component\HttpFoundation\Response;

/**
 * An add-on bought once: with the card on file at once, or with another card on the provider's page.
 */
class AddOnController extends Controller
{
    public function store(BuyAddOnRequest $request): Response
    {
        $payer = $this->user($request);
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $addOn = $request->addOn();
        $quantity = $request->integer('quantity');
        $back = route('settings.show', ['section' => 'billing']);

        if ($request->input('card') === 'new' && ! $payer->paysLocally()) {
            return Inertia::location($payer->addOnCheckout($addOn, $quantity, $back, $back));
        }

        $payer->buyAddOn($addOn, $quantity);

        return back()->with('success', "Paid. {$addOn->describe($quantity)} is yours.");
    }

    private function user(Request $request): User
    {
        /** @var User $user */
        $user = $request->user();

        return $user;
    }
}
