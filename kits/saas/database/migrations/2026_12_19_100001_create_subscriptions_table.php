<?php

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/*
 * Laravel Cashier's subscriptions, kept in step with Stripe by its webhook. quantity is the number of seats.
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
            $table->foreignIdFor($payer)->constrained()->cascadeOnDelete();
            $table->string('type');
            $table->string('stripe_id')->unique();
            $table->string('stripe_status');
            $table->string('stripe_price')->nullable();
            $table->integer('quantity')->nullable();
            $table->timestamp('trial_ends_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            // When the paid period ends and the next payment is due. The webhook keeps it in step.
            $table->timestamp('renews_at')->nullable();
            // What someone said when they cancelled, from the Cancel dialog.
            $table->string('cancel_reason')->nullable();
            $table->timestamps();

            $table->index([(new $payer)->getForeignKey(), 'stripe_status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
    }
};
