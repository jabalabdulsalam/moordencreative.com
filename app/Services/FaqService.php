<?php

namespace App\Services;

use App\Data\FaqData;
use App\Models\Faq;

class FaqService
{
    public function create(FaqData $data): Faq
    {
        return Faq::create($data->attributes());
    }

    public function update(Faq $faq, FaqData $data): Faq
    {
        $faq->update($data->attributes());

        return $faq;
    }

    public function delete(Faq $faq): void
    {
        $faq->delete();
    }
}
