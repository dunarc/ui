<?php

namespace App\Http\Controllers\Billing;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Billing\CancelPlanRequest;
use App\Http\Requests\Billing\ChangePlanRequest;

/**
 * The running plan: change plan, period or seats, cancel at the end of the period, and resume.
 */
class SubscriptionController extends Controller
{
    /**
     * What the change costs today, for the change-plan window.
     */
    public function preview(ChangePlanRequest $request): JsonResponse
    {
        $payer = $this->user($request);
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $bill = $payer->previewChange($request->plan(), $request->period(), $request->seats());

        return response()->json($bill->toPage());
    }

    public function update(ChangePlanRequest $request): RedirectResponse
    {
        $payer = $this->user($request);
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $plan = $request->plan();
        $moving = $plan->key !== $payer->plan()->key;

        $payer->changePlan($plan, $request->period(), $request->seats());

        return to_route('settings.show', ['section' => 'billing'])->with('success', $moving ?
            "{$payer->name} is on {$plan->name()} now." :
            'The plan is changed.');
    }

    /**
     * Cancels at the end of the period paid for. Nothing changes until then.
     */
    public function destroy(CancelPlanRequest $request): RedirectResponse
    {
        $payer = $this->user($request);
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $plan = $payer->plan()->name();
        $payer->cancelPlan($request->reason());
        $ends = $payer->endsAt()?->format('M j, Y');

        return back()->with('success', $ends !== null ? "{$plan} ends on {$ends}." : "{$plan} is cancelled.");
    }

    public function resume(Request $request): RedirectResponse
    {
        Gate::authorize('manage-billing');

        $payer = $this->user($request);
        // @kit teams
        $payer = $payer->currentTeamOrFail();
        // @end

        $payer->resumePlan();

        return back()->with('success', "{$payer->plan()->name()} carries on.");
    }

    private function user(Request $request): User
    {
        /** @var User $user */
        $user = $request->user();

        return $user;
    }
}
