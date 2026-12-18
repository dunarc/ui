<?php

use App\Models\User;
use App\Models\Project;
use App\Models\Activity;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Files on a project, in the shape the media library reads. The files themselves are on the disk that
     * config/projects.php names, under projects/{id}.
     */
    public function up(): void
    {
        Schema::create('project_files', function (Blueprint $table) {
            $table->id();
            $table->foreignIdFor(Project::class)->constrained()->cascadeOnDelete();
            // Who added it. Kept when they leave.
            $table->foreignIdFor(User::class)->nullable()->constrained()->nullOnDelete();
            // The activity line that shows it: "added 3 files", or the comment it was shared in.
            $table->foreignIdFor(Activity::class)->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('path');
            // Kept by the first edit of a picture, for "Restore original".
            $table->string('original_path')->nullable();
            $table->string('mime');
            // image, video, audio, pdf, word, excel or file
            $table->string('kind', 16);
            $table->unsignedBigInteger('size');
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->text('alt')->nullable();
            $table->string('title')->nullable();
            $table->string('caption')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();

            $table->index(['project_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_files');
    }
};
