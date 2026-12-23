<?php

namespace App\Http\Controllers\Billing;

use App\Models\User;
use Inertia\Inertia;
use App\Billing\BillingData;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;
use Inertia\Response as InertiaResponse;
use App\Http\Requests\Billing\CheckoutRequest;
use App\Http\Requests\Billing\PickPlanRequest;
use Symfony\Component\HttpFoundation\Response;
use App\Http\Requests\Billing\CheckoutPreviewRequest;

/**
 * Checkout: the plan, the seats and the billing details, then the provider's page, then Payment done.
 * Someone who pays already changes plan from the plans page instead.
 */
class CheckoutController extends Controller
{
    public function show(PickPlanRequest $request): InertiaResponse|RedirectResponse
    {
        $user = $this->user($request);
        $payer = $user;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        // @end

        if ($payer->subscribedPrice() !== null) {
            return to_route('billing.plans');
        }

        return Inertia::render('billing/Checkout', BillingData::checkout(
            $user,
            $request->plan(),
            $request->period(),
            $request->seats(),
        ));
    }

    /**
     * The summary, asked for again as the address or the code changes.
     */
    public function preview(CheckoutPreviewRequest $request): JsonResponse
    {
        $payer = $this->user($request);
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $bill = $payer->previewCheckout(
            $request->plan(),
            $request->period(),
            $request->seats(),
            $request->details(),
            $request->code(),
        );

        return response()->json($bill->toPage());
    }

    /**
     * Saves the billing details and goes to pay: the provider's page, or Payment done when paying locally.
     */
    public function store(CheckoutRequest $request): Response
    {
        $payer = $this->user($request);
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $payer->saveBillingDetails($request->details());

        $url = $payer->startCheckout(
            $request->plan(),
            $request->period(),
            $request->seats(),
            $request->code(),
            route('billing.done'),
            $request->fullUrl(),
        );

        return Inertia::location($url);
    }

    /**
     * Payment done. Until the provider's webhook arrives, the page waits and asks again.
     */
    public function done(Request $request): InertiaResponse
    {
        Gate::authorize('manage-billing');

        return Inertia::render('billing/Done', [
            'done' => BillingData::done($this->user($request)),
        ]);
    }

    private function user(Request $request): User
    {
        /** @var User $user */
        $user = $request->user();

        return $user;
    }
}
