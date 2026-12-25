<?php

namespace App\Billing;

use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Guarded;

/**
 * A paid plan that started, changed or ended. Whoever pays adds one with recordPlanChange() in HelpedByAdmins, and the
 * owner admin's revenue is the sum of them.
 *
 * @property string|null $from_plan
 * @property string|null $to_plan
 * @property int $from_monthly
 * @property int $to_monthly
 * @property Carbon $created_at
 */
#[Guarded(['id'])]
class PlanChange extends Model
{
    public const UPDATED_AT = null;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'from_monthly' => 'integer',
            'to_monthly'   => 'integer',
            'created_at'   => 'datetime',
        ];
    }
}
