<?php

use App\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * A CSV file being imported as projects. The rows are kept here, not the file, from the upload until the projects
     * are made, so the person can match columns and fix rows across steps. Undo finds the projects through it.
     */
    public function up(): void
    {
        Schema::create('project_imports', function (Blueprint $table) {
            $table->id();
            $table->foreignIdFor(User::class)->constrained()->cascadeOnDelete();
            $table->string('file_name');
            $table->unsignedInteger('file_size');
            // The first row, then the rest, as lists of cells.
            $table->json('header');
            $table->json('rows');
            // The project field each column becomes, or null to leave it out.
            $table->json('mapping');
            // The status each value of the status column becomes.
            $table->json('statuses');
            // ymd, dmy or mdy
            $table->string('date_format', 3);
            // Values fixed on the Problems tab, by row and field, and rows left out.
            $table->json('fixes');
            $table->json('skipped');
            $table->timestamp('imported_at')->nullable();
            $table->timestamp('undone_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_imports');
    }
};
