<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dashboard_goals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->date('period_start');
            $table->decimal('revenue_target', 15, 2)->nullable();
            $table->unsignedInteger('orders_target')->nullable();
            $table->unsignedInteger('clients_target')->nullable();
            $table->timestamps();

            $table->unique(['tenant_id', 'period_start']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dashboard_goals');
    }
};
