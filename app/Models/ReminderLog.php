<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['website_id', 'kind', 'expires_on', 'threshold', 'sent_at'])]
class ReminderLog extends Model
{
    public $timestamps = false;
}
