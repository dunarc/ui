<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Support\Admin\Impersonation;
use App\Actions\Admin\StopImpersonation;
use App\Actions\Admin\StartImpersonation;
use Symfony\Component\HttpFoundation\Response;
use App\Http\Requests\Admin\ImpersonationRequest;

class ImpersonationController extends Controller
{
    public function store(ImpersonationRequest $request, User $user, StartImpersonation $start): Response
    {
        /** @var User $admin */
        $admin = $request->user();

        $start->handle($request, $admin, $user, $request->reason(), $request->integer('minutes'));

        // A full load, so nothing of the admin's pages stays in the browser.
        return Inertia::location(url('overview'));
    }

    /**
     * "Back to admin" on the bar.
     */
    public function destroy(Request $request, StopImpersonation $stop): Response
    {
        $impersonation = Impersonation::current($request);

        if ($impersonation === null) {
            return Inertia::location(url('overview'));
        }

        return $stop->handle($request, $impersonation) ?
            Inertia::location(route('admin.users.show', $impersonation->userId)) :
            Inertia::location(route('login'));
    }
}
