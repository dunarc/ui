<?php

namespace App\Billing;

use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Guarded;

/**
 * An add-on paid for once, such as more storage. The team keeps it whatever its plan.
 *
 * @property string $key
 * @property int $quantity
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Guarded(['id'])]
class BillingAddOn extends Model {}
