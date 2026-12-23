<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/*
 * The trial that needs no card, from trial_days in config/billing.php, kept on whoever pays: the person, or the team with teams.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table($this->payer(), function (Blueprint $table) {
            $table->timestamp('trial_ends_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table($this->payer(), function (Blueprint $table) {
            $table->dropColumn('trial_ends_at');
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
