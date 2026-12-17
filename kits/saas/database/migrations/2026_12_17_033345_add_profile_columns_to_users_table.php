<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * What Settings › Profile and Appearance keep, beside Laravel's own columns.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('avatar_path')->nullable()->after('email');
            $table->string('job_title', 100)->nullable()->after('avatar_path');
            $table->string('phone', 32)->nullable()->after('job_title');
            $table->string('timezone', 64)->nullable()->after('phone');
            // A new address waits here until its link is opened.
            $table->string('pending_email')->nullable()->after('timezone');
            // Empty for someone who has only ever signed in with Google or GitHub.
            $table->timestamp('password_changed_at')->nullable()->after('password');
            // Appearance and notification choices.
            $table->json('preferences')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['avatar_path', 'job_title', 'phone', 'timezone', 'pending_email', 'password_changed_at', 'preferences']);
        });
    }
};
