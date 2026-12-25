<?php

namespace App\Http\Controllers\Teams;

use App\Models\Team;
use App\Models\User;
use App\Rules\TeamAddress;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Http\Controllers\Controller;

/**
 * Whether an address is free, for the "✓ Available" while it is typed. The form still checks when it is sent.
 */
class TeamAddressController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $slug = Str::lower(trim($request->string('slug')->toString()));
        // Settings › General asks about its own team, whose address is free for it.
        $team = $request->filled('team') ?
            Team::query()->where('slug', $request->string('team')->toString())->first() :
            null;
        $except = $team && $user->runs($team) ? $team : null;
        $problem = TeamAddress::problem($slug, $except);

        return response()->json([
            'available' => $problem === null,
            'message'   => $problem,
        ]);
    }
}
