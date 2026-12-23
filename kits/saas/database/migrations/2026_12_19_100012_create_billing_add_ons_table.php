<?php

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/*
 * Add-ons paid for once, such as more storage. The team keeps them whatever its plan. key is one of add_ons
 * in config/billing.php, and quantity counts blocks, such as two blocks of 100 GB.
 */
return new class extends Migration
{
    public function up(): void
    {
        $payer = User::class;
        // @kit teams
        $payer = Team::class;
        // @end

        Schema::create('billing_add_ons', function (Blueprint $table) use ($payer) {
            $table->id();
            $table->foreignIdFor($payer)->constrained()->cascadeOnDelete();
            // The payment provider's id for the payment, so a webhook sent twice adds it once.
            $table->string('provider_id')->nullable()->unique();
            $table->string('key');
            $table->unsignedInteger('quantity');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('billing_add_ons');
    }
};
