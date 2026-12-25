<?php

use App\Models\User;
use App\Models\Comment;
use App\Models\Project;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * What happened to each project, and who did it. The overview and the project page read it.
     */
    public function up(): void
    {
        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->foreignIdFor(Project::class)->constrained()->cascadeOnDelete();
            // Who did it. Kept when they leave, as "Someone".
            $table->foreignIdFor(User::class)->nullable()->constrained()->nullOnDelete();
            $table->string('event');
            // A comment's line goes when the comment is deleted.
            $table->foreignIdFor(Comment::class)->nullable()->constrained()->cascadeOnDelete();
            $table->json('properties')->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};
