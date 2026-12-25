<?php

namespace App\Http\Controllers\Admin;

use App\Models\Team;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Support\Admin\PaymentList;
use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;

/**
 * ⌘K in the owner admin: people by name or email, teams by name, and payments by invoice number or who paid. Each
 * opens its page.
 */
class SearchController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $search = $request->string('q')->trim()->value();

        if (mb_strlen($search) < 2) {
            return response()->json([]);
        }

        $users = User::query()
            ->where(fn (Builder $query) => $query->whereAny(['name', 'email'], 'like', "%{$search}%"))
            ->orderBy('name')
            ->limit(8)
            ->get()
            ->map(fn (User $user) => [
                'value'       => 'user-'.$user->getKey(),
                'label'       => $user->name,
                'description' => $user->email,
                'group'       => 'Users',
                'href'        => route('admin.users.show', $user),
            ]);

        // @kit teams

        $teams = Team::query()
            ->whereLike('name', "%{$search}%")
            ->orderBy('name')
            ->limit(8)
            ->get()
            ->map(fn (Team $team) => [
                'value' => 'team-'.$team->getKey(),
                'label' => $team->name,
                'group' => 'Teams',
                'href'  => route('admin.teams.index', ['team' => $team->getKey()]),
            ]);
        $users = $users->concat($teams);
        // @end
        // @kit billing

        $users = $users->concat(PaymentList::find($search));
        // @end

        return response()->json($users->values());
    }
}
