<?php

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Every paid plan that started, changed or ended, with what it brings in a month before and after. The owner
     * admin adds them up for its revenue on any day. A row stays when its payer is deleted, so the past keeps its numbers.
     */
    public function up(): void
    {
        $payer = User::class;
        // @kit teams
        $payer = Team::class;
        // @end

        Schema::create('plan_changes', function (Blueprint $table) use ($payer) {
            $table->id();
            $table->foreignIdFor($payer)->nullable()->constrained()->nullOnDelete();
            // The plans' keys in config/billing.php. Null for a payer who was not paying before, or stopped.
            $table->string('from_plan')->nullable();
            $table->string('to_plan')->nullable();
            // A yearly plan counts as a twelfth each month. In the smallest unit of the currency.
            $table->unsignedInteger('from_monthly')->default(0);
            $table->unsignedInteger('to_monthly')->default(0);
            $table->timestamp('created_at')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('plan_changes');
    }
};
