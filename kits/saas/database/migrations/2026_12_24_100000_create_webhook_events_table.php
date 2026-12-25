<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Every event that services such as Stripe send to a webhook, kept before it is handled. The service's own id is
     * unique per source, so an event that arrives twice is handled once.
     */
    public function up(): void
    {
        Schema::create('webhook_events', function (Blueprint $table) {
            $table->id();
            $table->string('source', 40);
            $table->string('event_id');
            $table->string('type');
            // Who or what it is about, such as a customer, so one subject's events are handled one at a time.
            $table->string('subject')->nullable()->index();
            $table->json('payload');
            // The ones config/webhooks.php asks to keep, to look into a problem.
            $table->json('headers')->nullable();
            $table->timestamp('occurred_at')->nullable();
            $table->unsignedSmallInteger('attempts')->default(0);
            $table->timestamp('processed_at')->nullable()->index();
            $table->timestamp('failed_at')->nullable()->index();
            $table->text('error')->nullable();
            $table->timestamps();

            $table->unique(['source', 'event_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('webhook_events');
    }
};
