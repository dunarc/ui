<?php

namespace App\Actions\Admin;

use App\Models\User;
use App\Models\AdminNote;

/**
 * Keeps a note on someone's page, which only admins see.
 */
class AddAdminNote
{
    public function handle(User $user, User $author, string $body): AdminNote
    {
        return $user->adminNotes()->create([
            'author_id' => $author->getKey(),
            'body'      => $body,
        ]);
    }
}
