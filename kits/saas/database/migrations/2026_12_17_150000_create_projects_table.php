<?php

use App\Models\Team;
use App\Models\User;
use App\Models\ProjectImport;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * The sample record: rename it or delete it to suit your app.
     */
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            // @kit teams
            $table->foreignIdFor(Team::class)->constrained()->cascadeOnDelete();
            // Everyone in the team, or only its members. Owners and admins of the team always see it.
            $table->string('visibility')->default('team');
            // @end
            $table->foreignIdFor(User::class, 'owner_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedInteger('number');
            $table->string('name');
            $table->string('area')->nullable();
            $table->string('colour', 7);
            $table->text('description')->nullable();
            $table->string('status')->default('planned');
            $table->date('starts_on')->nullable();
            $table->date('due_on')->nullable();
            $table->timestamp('completed_at')->nullable();
            // Archived projects leave the lists and the overview until they are brought back.
            $table->timestamp('archived_at')->nullable();
            // Rows that `php artisan app:demo:load` added, so they can be removed again.
            $table->boolean('is_demo')->default(false);
            // The CSV import that made it, for "Undo this import".
            $table->foreignIdFor(ProjectImport::class, 'import_id')
                ->nullable()
                ->constrained('project_imports')
                ->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            // Who deleted it, for the page that offers to restore it. config/projects.php sets how long it is kept.
            $table->foreignIdFor(User::class, 'deleted_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Keys such as HAL-142 are numbered within the team, or for each person without teams.
            $table->unique([
                // @kit teams
                'team_id',
                // @end
                // @kit !teams
                'owner_id',
                // @end
                'number',
            ]);
            // @kit teams
            $table->index(['team_id', 'status']);
            // @end
            $table->index(['owner_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
