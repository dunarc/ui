<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Billing\Limits;
use App\Models\Comment;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use App\Actions\Projects\SaveComment;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\Projects\SaveCommentRequest;

class CommentController extends Controller
{
    /**
     * From the comment box above the activity. The page's props bring the new comment back.
     */
    public function store(SaveCommentRequest $request, Project $project, SaveComment $save): RedirectResponse
    {
        /** @var list<UploadedFile> $files */
        $files = array_values($request->file('files', []));
        // @kit billing
        Limits::storage($this->user($request), array_sum(array_map(fn (UploadedFile $file): int => (int) $file->getSize(), $files)));
        // @end
        $save->post($project, $this->user($request), $request->string('body')->toString(), $files);

        return back();
    }

    public function update(SaveCommentRequest $request, Project $project, Comment $comment, SaveComment $save): RedirectResponse
    {
        Gate::authorize('update', $comment);

        $save->edit($comment, $this->user($request), $request->string('body')->toString());

        return back();
    }

    /**
     * Deletes the comment and its line in the activity.
     */
    public function destroy(Project $project, Comment $comment): RedirectResponse
    {
        Gate::authorize('delete', $comment);

        $comment->delete();

        return back();
    }

    private function user(Request $request): User
    {
        /** @var User */
        return $request->user();
    }
}
