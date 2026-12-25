<?php

namespace App\Http\Requests\Billing;

use App\Models\User;
use App\Billing\AddOn;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * An add-on bought once: how many, and whether the card on file pays. Owners and admins.
 */
class BuyAddOnRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var User $user */
        $user = $this->user();

        return $user->can('manage-billing');
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $addOn = $this->addOn();

        return [
            'quantity' => ['required', 'integer', 'min:1', 'max:'.($addOn->many() ? 20 : 1)],
            'card'     => ['required', Rule::in(['saved', 'new'])],
        ];
    }

    public function addOn(): AddOn
    {
        $addOn = $this->route('addOn');

        return AddOn::find(is_string($addOn) ? $addOn : '') ?? abort(404);
    }
}
