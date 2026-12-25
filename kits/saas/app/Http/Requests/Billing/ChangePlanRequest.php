<?php

namespace App\Http\Requests\Billing;

use App\Models\User;
use Illuminate\Validation\Validator;

/**
 * The change-plan window: another plan, period or number of seats, paid for at once. Owners and admins.
 */
class ChangePlanRequest extends PickPlanRequest
{
    /**
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                /** @var User $user */
                $user = $this->user();
                $payer = $user;
                // @kit teams
                $payer = $user->currentTeamOrFail();
                // @end

                $taken = $payer->seatsTaken();

                // Each member and open invite keeps a seat, while the seats are bought rather than counted.
                if ($this->plan()->perSeat() && config('billing.seats') !== 'auto' && $this->seats() < $taken) {
                    $validator->errors()->add('seats', "Each member and open invite needs a seat. You need at least {$taken}.");
                }
            },
        ];
    }
}
