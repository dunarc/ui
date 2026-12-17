<?php

namespace App\Http\Controllers\Settings;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use App\Http\Controllers\Controller;
use App\Actions\Settings\SavePreferences;
use App\Http\Requests\Settings\UpdateAppearanceRequest;

/**
 * Settings › Appearance saves each choice as it is made, without leaving the page, so it answers with JSON.
 */
class AppearanceController extends Controller
{
    public function update(UpdateAppearanceRequest $request, SavePreferences $save): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $save->handle($user, 'appearance', $request->validated());

        return response()->json($user->appearance());
    }
}
