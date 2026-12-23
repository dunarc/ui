<?php

namespace App\Http\Requests\Billing;

use App\Models\User;
use App\Billing\Plan;
use App\Billing\Plans;
use App\Billing\BillingData;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * A paid plan, how often to pay and how many seats, from the plans page. Owners and admins.
 */
class PickPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var User $user */
        $user = $this->user();

        return $user->can('manage-billing');
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $paid = array_map(
            fn (Plan $plan): string => $plan->key,
            array_filter(Plans::all(), fn (Plan $plan): bool => ! $plan->isFree()),
        );

        return [
            'plan'   => ['required', Rule::in($paid)],
            'period' => ['required', Rule::in(['month', 'year'])],
            'seats'  => ['required', 'integer', 'min:1', 'max:999'],
        ];
    }

    public function plan(): Plan
    {
        return Plans::find($this->string('plan')->toString()) ?? Plans::free();
    }

    /**
     * 'monthly' or 'yearly', as config/billing.php names them.
     */
    public function period(): string
    {
        return BillingData::configPeriod($this->string('period')->toString());
    }

    public function seats(): int
    {
        return $this->integer('seats');
    }
}
