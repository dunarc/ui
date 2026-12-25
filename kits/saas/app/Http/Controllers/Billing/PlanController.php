<?php

namespace App\Http\Controllers\Billing;

use App\Models\User;
use Inertia\Inertia;
use App\Billing\BillingData;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Inertia\Response as InertiaResponse;

/**
 * The plans page: the plans to pick from, how often to pay, and the seats.
 */
class PlanController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        Gate::authorize('manage-billing');

        /** @var User $user */
        $user = $request->user();

        return Inertia::render('billing/Plans', BillingData::plans($user));
    }
}
