<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property CarbonInterface|null $domain_expires_at
 * @property CarbonInterface|null $hosting_expires_at
 */
#[Fillable(['client_id', 'domain', 'package', 'domain_expires_at', 'hosting_expires_at'])]
class Website extends Model
{
    protected function casts(): array
    {
        return [
            'domain_expires_at' => 'date',
            'hosting_expires_at' => 'date',
        ];
    }

    /** @return BelongsTo<Client, $this> */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }
}
