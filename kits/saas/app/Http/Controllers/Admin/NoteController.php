<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use App\Actions\Admin\AddAdminNote;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Admin\AdminNoteRequest;

/**
 * "Add a note" on a user's page in the owner admin.
 */
class NoteController extends Controller
{
    public function store(AdminNoteRequest $request, User $user, AddAdminNote $add): RedirectResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        $add->handle($user, $admin, $request->string('body')->trim()->value());

        return back()->with('success', 'Note added.');
    }
}
