<?php

namespace App\Http\Controllers\Admin;

use SplFileObject;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use App\Support\Admin\UserList;
use App\Support\Admin\UserPage;
use App\Support\Admin\TablePage;
use App\Actions\Admin\DeleteUser;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Admin\ReasonRequest;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Users in the owner admin: the list, its CSV, one person's page, and deleting an account.
 */
class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $list = new UserList($request);

        return Inertia::render('admin/Users', [
            'users'  => TablePage::from($list->page()),
            'counts' => UserList::counts(),
            'tab'    => $list->tab(),
            'ways'   => UserList::waysToSignIn(),
            'query'  => $request->query(),
        ]);
    }

    /**
     * The list as it is filtered, as a CSV file.
     */
    public function export(Request $request): StreamedResponse
    {
        $query = (new UserList($request))->query();

        return response()->streamDownload(function () use ($query): void {
            $file = new SplFileObject('php://output', 'w');
            $file->fputcsv(['Name', 'Email', 'Status', 'Signs in with', 'Two-factor', 'Joined', 'Last seen'], escape: '');

            $query->chunk(500, function ($users) use ($file): void {
                $ways = UserList::ways($users);

                foreach ($users as $user) {
                    $row = UserList::row($user, $ways[$user->getKey()] ?? []);
                    $file->fputcsv([
                        $row['name'],
                        $row['email'],
                        $row['tag'] ?? 'active',
                        implode(' ', $row['ways']),
                        $row['twoFactor'] ? 'on' : 'off',
                        $row['joined'],
                        $row['seen'],
                    ], escape: '');
                }
            });
        }, 'users-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv']);
    }

    public function show(Request $request, User $user): Response
    {
        /** @var User $admin */
        $admin = $request->user();

        return Inertia::render('admin/User', UserPage::for($user, $admin));
    }

    public function destroy(ReasonRequest $request, User $user, DeleteUser $delete): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();
        $name = $user->name;

        $delete->handle($user, $admin, $request->reason());

        return to_route('admin.users.index')->with('success', "{$name}'s account is deleted.");
    }
}
