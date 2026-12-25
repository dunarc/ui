<?php

use App\Models\Team;
use App\Models\Project;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Where a project was before it moved to another team, so its old address can say where it went.
     */
    public function up(): void
    {
        Schema::create('project_moves', function (Blueprint $table) {
            $table->id();
            $table->foreignIdFor(Team::class, 'from_team_id')
                ->constrained('teams')
                ->cascadeOnDelete();
            $table->unsignedInteger('from_number');
            $table->foreignIdFor(Project::class)->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['from_team_id', 'from_number']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_moves');
    }
};
