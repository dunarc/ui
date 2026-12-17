<?php

namespace App\Http\Controllers\Settings;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Http\Controllers\Controller;
use App\Actions\Settings\StartAuthenticatorReplacement;
use App\Actions\Settings\FinishAuthenticatorReplacement;
use App\Http\Requests\Settings\ConfirmAuthenticatorRequest;

/**
 * "Replace" on the authenticator app. Turning two-factor on and off goes through Fortify's own routes.
 */
class AuthenticatorController extends Controller
{
    public function store(Request $request, StartAuthenticatorReplacement $start): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        abort_unless($user->hasTwoFactor(), 409);

        return response()->json($start->handle($request, $user));
    }

    public function update(ConfirmAuthenticatorRequest $request, FinishAuthenticatorReplacement $finish): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $finish->handle($request, $user, $request->string('code')->toString());

        return response()->json(status: 204);
    }
}
