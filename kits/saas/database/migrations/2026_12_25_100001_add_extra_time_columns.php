<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * More time from an admin: the plan that stays on until a day, whether or not it is paid for.
     */
    public function up(): void
    {
        Schema::table($this->payer(), function (Blueprint $table) {
            $table->string('grace_plan')->nullable();
            $table->timestamp('grace_ends_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table($this->payer(), function (Blueprint $table) {
            $table->dropColumn(['grace_plan', 'grace_ends_at']);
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
