<?php

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/*
 * The invoices in Settings › Billing, kept here so the page never waits on the payment provider. The provider's
 * webhook adds and updates them. attempts and next_attempt_at follow a payment that failed and is tried again.
 */
return new class extends Migration
{
    public function up(): void
    {
        $payer = User::class;
        // @kit teams
        $payer = Team::class;
        // @end

        Schema::create('billing_invoices', function (Blueprint $table) use ($payer) {
            $table->id();
            $table->foreignIdFor($payer)->constrained()->cascadeOnDelete();
            // The payment provider's id, or null for one made without a provider, such as the demo's.
            $table->string('provider_id')->nullable()->unique();
            $table->string('number');
            $table->string('description');
            $table->unsignedInteger('amount');
            $table->string('currency', 3);
            $table->boolean('one_off')->default(false);
            // paid, open (waiting to be paid) or failed.
            $table->string('status');
            // @kit admin
            // Why a failed one did not go through: declined, expired, funds or confirm. Null when nobody said.
            $table->string('failure')->nullable();
            // @end
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->timestamp('next_attempt_at')->nullable();
            // The card on file when it was paid, or tried.
            $table->string('card_brand')->nullable();
            $table->string('card_last4', 4)->nullable();
            // The part of the amount given back, all refunds together.
            $table->unsignedInteger('refunded')->default(0);
            $table->timestamp('refunded_at')->nullable();
            // The provider's PDF, and its own page for paying with another card.
            $table->text('pdf_url')->nullable();
            $table->text('pay_url')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();

            $table->index([(new $payer)->getForeignKey(), 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('billing_invoices');
    }
};
