<?php

namespace App\Enums;

enum OrderStatus: string
{
    case Baru = 'baru';
    case Dibahas = 'dibahas';
    case Deal = 'deal';
    case Dikerjakan = 'dikerjakan';
    case Selesai = 'selesai';
    case Batal = 'batal';

    public function label(): string
    {
        return ucfirst($this->value);
    }
}
