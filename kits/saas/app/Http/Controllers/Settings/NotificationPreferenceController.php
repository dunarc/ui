<?php

namespace App\Http\Controllers\Settings;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use App\Http\Controllers\Controller;
use App\Actions\Settings\SavePreferences;
use App\Http\Requests\Settings\UpdateNotificationsRequest;

/**
 * Settings › Notifications saves each switch as it changes, so it answers with JSON.
 */
class NotificationPreferenceController extends Controller
{
    public function update(UpdateNotificationsRequest $request, SavePreferences $save): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $save->handle($user, 'notifications', $request->validated());

        return response()->json($user->notificationChoices());
    }
}
