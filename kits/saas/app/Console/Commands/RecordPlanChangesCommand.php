<?php

namespace App\Console\Commands;

use App\Models\Team;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Attributes\Description;

#[Signature('app:billing:record')]
#[Description('Bring the owner admin\'s revenue in step with the plans people pay for now')]
class RecordPlanChangesCommand extends Command
{
    /**
     * The webhooks record each change as it happens. This finds what no webhook told: a plan that ran out, a price
     * changed in config/billing.php, and everyone who paid before the app had an owner admin.
     */
    public function handle(): int
    {
        $payers = User::query();
        // @kit teams
        $payers = Team::query();
        // @end

        $payers
            ->where(fn ($query) => $query->whereHas('subscriptions')->orWhereHas('planChanges'))
            ->lazyById(200)
            ->each(fn ($payer) => $payer->recordPlanChange());

        return self::SUCCESS;
    }
}
