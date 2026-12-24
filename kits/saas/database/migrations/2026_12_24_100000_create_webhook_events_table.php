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
            // The service's customer, so one customer's events are handled one at a time.
            $table->string('customer')->nullable()->index();
            $table->json('payload');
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
