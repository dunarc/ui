<?php

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/*
 * Lemon Squeezy's orders: one-off payments such as add-ons, and the receipts in Settings › Billing.
 */
return new class extends Migration
{
    public function up(): void
    {
        $payer = User::class;
        // @kit teams
        $payer = Team::class;
        // @end

        Schema::create('lemon_squeezy_orders', function (Blueprint $table) use ($payer) {
            $table->id();
            $table->string('billable_type');
            // The payer's own kind of id: a UUID for a team made with --ids uuid, a number otherwise.
            if ((new $payer)->getKeyType() === 'string') {
                $table->uuid('billable_id');
            } else {
                $table->unsignedBigInteger('billable_id');
            }
            $table->index(['billable_type', 'billable_id']);
            $table->string('lemon_squeezy_id')->unique();
            $table->string('customer_id');
            $table->uuid('identifier')->unique();
            $table->string('product_id')->index();
            $table->string('variant_id')->index();
            $table->integer('order_number')->unique();
            $table->string('currency');
            $table->integer('subtotal');
            $table->integer('discount_total');
            $table->integer('tax');
            $table->integer('total');
            $table->string('tax_name')->nullable();
            $table->string('status');
            $table->string('receipt_url')->nullable();
            $table->boolean('refunded');
            $table->timestamp('refunded_at')->nullable();
            $table->timestamp('ordered_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lemon_squeezy_orders');
    }
};
