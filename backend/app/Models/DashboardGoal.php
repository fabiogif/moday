<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DashboardGoal extends Model
{
    use HasFactory;

    protected $fillable = [
        'tenant_id',
        'period_start',
        'revenue_target',
        'orders_target',
        'clients_target',
    ];

    protected function casts(): array
    {
        return [
            'period_start' => 'date',
            'revenue_target' => 'decimal:2',
            'orders_target' => 'integer',
            'clients_target' => 'integer',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }
}
