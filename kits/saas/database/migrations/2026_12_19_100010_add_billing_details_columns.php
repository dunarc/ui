<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

/*
 * The billing details from Checkout and Settings › Billing: the name and address on invoices, which also set the tax.
 * They belong to whoever pays: the person, or the team with teams. Every payment provider uses them.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table($this->payer(), function (Blueprint $table) {
            $table->string('billing_name')->nullable();
            $table->string('billing_email')->nullable();
            $table->string('billing_country', 2)->nullable();
            $table->string('billing_address')->nullable();
            $table->string('billing_city')->nullable();
            $table->string('billing_tax_id')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table($this->payer(), function (Blueprint $table) {
            $table->dropColumn([
                'billing_name',
                'billing_email',
                'billing_country',
                'billing_address',
                'billing_city',
                'billing_tax_id',
            ]);
        });
    }

    private function payer(): string
    {
        $table = 'users';
        // @kit teams
        $table = 'teams';
        // @end

        return $table;
    }
};
