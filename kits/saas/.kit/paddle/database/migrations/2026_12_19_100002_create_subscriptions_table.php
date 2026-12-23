<?php

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/*
 * Laravel Cashier Paddle's subscriptions, kept in step with Paddle by its webhook.
 * renews_at and cancel_reason are the kit's own, for Settings › Billing.
 */
return new class extends Migration
{
    public function up(): void
    {
        $payer = User::class;
        // @kit teams
        $payer = Team::class;
        // @end

        Schema::create('subscriptions', function (Blueprint $table) use ($payer) {
            $table->id();
            $table->string('billable_type');
            // The payer's own kind of id: a UUID for a team made with --ids uuid, a number otherwise.
            if ((new $payer)->getKeyType() === 'string') {
                $table->uuid('billable_id');
            } else {
                $table->unsignedBigInteger('billable_id');
            }
            $table->index(['billable_type', 'billable_id']);
            $table->string('type');
            $table->string('paddle_id')->unique();
            $table->string('status');
            $table->timestamp('trial_ends_at')->nullable();
            $table->timestamp('paused_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            // When the period paid for ends and the next payment is due.
            $table->timestamp('renews_at')->nullable();
            // Why they cancelled, from the cancel window, if they said.
            $table->string('cancel_reason')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
    }
};
