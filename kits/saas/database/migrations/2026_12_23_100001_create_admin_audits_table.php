<?php

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Everything admins did in the owner admin. Rows are only ever added: the model refuses changes and deletes, and
     * entries older than two years are pruned. The admin's name is kept, so an entry still reads after they leave.
     */
    public function up(): void
    {
        Schema::create('admin_audits', function (Blueprint $table) {
            $table->id();
            $table->foreignIdFor(User::class, 'admin_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('admin_name');
            $table->string('kind');
            $table->string('text');
            $table->text('reason')->nullable();
            // Who or what it was about, to find it from their page.
            $table->foreignIdFor(User::class)->nullable()->constrained()->nullOnDelete();
            // @kit teams
            $table->foreignIdFor(Team::class)->nullable()->constrained()->nullOnDelete();
            // @end
            $table->string('ip', 45)->nullable();
            $table->timestamp('created_at')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('admin_audits');
    }
};
