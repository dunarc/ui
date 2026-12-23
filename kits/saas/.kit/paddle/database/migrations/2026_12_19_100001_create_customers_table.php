<?php

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/*
 * Laravel Cashier Paddle's customers: whoever pays, as Paddle knows them. The pm_ columns are the kit's own.
 */
return new class extends Migration
{
    public function up(): void
    {
        $payer = User::class;
        // @kit teams
        $payer = Team::class;
        // @end

        Schema::create('customers', function (Blueprint $table) use ($payer) {
            $table->id();
            $table->string('billable_type');
            // The payer's own kind of id: a UUID for a team made with --ids uuid, a number otherwise.
            if ((new $payer)->getKeyType() === 'string') {
                $table->uuid('billable_id');
            } else {
                $table->unsignedBigInteger('billable_id');
            }
            $table->index(['billable_type', 'billable_id']);
            $table->string('paddle_id')->unique();
            $table->string('name');
            $table->string('email');
            $table->timestamp('trial_ends_at')->nullable();
            // The card of the last payment, from Paddle's webhook, for Settings › Billing.
            $table->string('pm_type')->nullable();
            $table->string('pm_last_four', 4)->nullable();
            $table->string('pm_expires', 5)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};
