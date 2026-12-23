<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/*
 * What the payment provider needs to know about whoever pays: the person, or the team with teams.
 * pm_expires is the card's expiry, such as 08/28, for Settings › Billing.
 * trial_ends_at is the trial that needs no card, from trial_days in config/billing.php.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table($this->payer(), function (Blueprint $table) {
            $table->string('stripe_id')->nullable()->index();
            $table->string('pm_type')->nullable();
            $table->string('pm_last_four', 4)->nullable();
            $table->string('pm_expires', 5)->nullable();
            $table->timestamp('trial_ends_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table($this->payer(), function (Blueprint $table) {
            $table->dropIndex(['stripe_id']);
            $table->dropColumn(['stripe_id', 'pm_type', 'pm_last_four', 'pm_expires', 'trial_ends_at']);
        });
    }

    private function payer(): string
    {
        $table = 'users';
        // @kit teams
        $table = 'teams';
        // @end

        return $table;
    }
};
