<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\Comment;
use App\Models\Project;
use App\Support\Mentions;
use App\Enums\ActivityEvent;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use App\Notifications\CommentedOnProject;
use App\Notifications\MentionedInComment;
use Illuminate\Database\Eloquent\Collection;

class SaveComment
{
    public function __construct(private SaveProjectFile $files) {}

    /**
     * Adds a comment and its line in the activity, with any files it shares, then tells the people it mentions,
     * and the project's owner. The files join the project's Files tab too.
     *
     * @param  list<UploadedFile>  $files
     */
    public function post(Project $project, User $author, string $body, array $files = []): Comment
    {
        $body = Comment::keepMentions($body, Mentions::people($project)->modelKeys());

        $comment = DB::transaction(function () use ($project, $author, $body, $files): Comment {
            $comment = $project->comments()->create([
                'user_id' => $author->id,
                'body'    => $body,
            ]);
            $comment->mentioned()->sync(Comment::mentionIds($body));
            $activity = $project->activities()->create([
                'user_id'    => $author->id,
                'event'      => ActivityEvent::Commented,
                'comment_id' => $comment->id,
            ]);

            foreach ($files as $file) {
                $this->files->add($project, $author, $file, $activity);
            }

            return $comment;
        });

        $mentioned = $this->notifyMentioned($comment, $author, Comment::mentionIds($body));

        // The owner hears about every comment, unless they wrote it or were just mentioned in it.
        $people = collect([$project->owner])->filter();
        // @kit teams
        // So do the project's members.
        $people = $people->merge($project->members);
        // @end

        $people->unique('id')
            ->reject(fn (User $person): bool => $person->is($author) || $mentioned->contains($person))
            ->each(fn (User $person) => $person->notify(new CommentedOnProject($comment, $author)));

        return $comment;
    }

    /**
     * Saves a changed comment. Only people mentioned for the first time are told.
     */
    public function edit(Comment $comment, User $author, string $body): void
    {
        $body = Comment::keepMentions($body, Mentions::people($comment->project)->modelKeys());
        $before = Comment::mentionIds($comment->body);

        if ($body === $comment->body) {
            return;
        }

        $comment->update([
            'body'      => $body,
            'edited_at' => now(),
        ]);
        $comment->mentioned()->sync(Comment::mentionIds($body));

        $this->notifyMentioned($comment, $author, array_values(array_diff(Comment::mentionIds($body), $before)));
    }

    /**
     * @param  list<string>  $ids
     * @return Collection<int, User>
     */
    private function notifyMentioned(Comment $comment, User $author, array $ids): Collection
    {
        // Nobody is told about mentioning themselves.
        $people = User::query()->whereKey($ids)->whereKeyNot($author->id)->get();

        $people->each(fn (User $person) => $person->notify(new MentionedInComment($comment, $author)));

        return $people;
    }
}
