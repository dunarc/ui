<?php

namespace App\Http\Controllers\Billing;

use App\Models\User;
use App\Billing\PaymentStep;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;

/**
 * Update card: the provider's own page or overlay for it. The kit never shows a card form of its own.
 */
class CardController extends Controller
{
    public function __invoke(Request $request): PaymentStep|RedirectResponse
    {
        Gate::authorize('manage-billing');

        /** @var User $payer */
        $payer = $request->user();
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        return $payer->cardPage(route('settings.show', ['section' => 'billing'])) ??
            back()->with('error', "Cards are added on {$payer::billingProvider()}'s page. Add its keys to .env first.");
    }
}
