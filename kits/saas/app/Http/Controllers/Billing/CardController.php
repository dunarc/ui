<?php

namespace App\Http\Controllers\Billing;

use App\Models\User;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\Response;

/**
 * Update card: the provider's own page for it. The kit never shows a card form of its own.
 */
class CardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        Gate::authorize('manage-billing');

        /** @var User $payer */
        $payer = $request->user();
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $page = $payer->cardPage(route('settings.show', ['section' => 'billing']));

        if ($page === null) {
            return back()->with('error', "Cards are added on {$payer::billingProvider()}'s page. Add its keys to .env first.");
        }

        return Inertia::location($page);
    }
}
