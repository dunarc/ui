<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Comment;

class CommentPolicy
{
    /**
     * Only the person who wrote a comment can change it.
     */
    public function update(User $user, Comment $comment): bool
    {
        return $comment->user()->is($user);
    }

    /**
     * Only the person who wrote a comment can delete it.
     */
    public function delete(User $user, Comment $comment): bool
    {
        return $comment->user()->is($user);
    }
}
