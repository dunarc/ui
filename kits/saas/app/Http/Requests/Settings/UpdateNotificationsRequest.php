<?php

namespace App\Http\Requests\Settings;

use App\Enums\DailySummary;
use Illuminate\Validation\Rule;
use App\Enums\NotificationTopic;
use Illuminate\Foundation\Http\FormRequest;

class UpdateNotificationsRequest extends FormRequest
{
    /**
     * Each switch saves on its own, so every field is optional.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $topics = array_map(fn (NotificationTopic $topic): string => $topic->value, NotificationTopic::cases());

        return [
            'topics' => [
                'sometimes',
                'array:'.implode(',', $topics),
            ],
            'topics.*'       => ['array:email,app'],
            'topics.*.email' => ['sometimes', 'boolean'],
            'topics.*.app'   => ['sometimes', 'boolean'],
            'summary'        => [
                'sometimes',
                Rule::enum(DailySummary::class),
            ],
            'quiet' => ['sometimes', 'boolean'],
        ];
    }
}
