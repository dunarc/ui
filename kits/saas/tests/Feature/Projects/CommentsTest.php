<?php

use App\Models\User;
use App\Models\Comment;
use App\Models\Project;
use App\Models\Activity;
use App\Enums\ActivityEvent;
use Illuminate\Support\Carbon;
use App\Notifications\CommentedOnProject;
use App\Notifications\MentionedInComment;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    Carbon::setTestNow('2026-12-17 14:30:00');
    config(['projects.prefix' => 'HAL']);
});

function commentOn(Project $project, User $user, string $body = 'Looks good.'): Comment
{
    $comment = $project->comments()->create([
        'user_id' => $user->id,
        'body'    => $body,
    ]);
    $project->activities()->create([
        'user_id'    => $user->id,
        'event'      => ActivityEvent::Commented,
        'comment_id' => $comment->id,
    ]);

    return $comment;
}

test('a comment joins the activity, marked as the writer\'s own', function () {
    $user = User::factory()->create(['name' => 'Amara Okafor']);
    $project = Project::factory()->for($user, 'owner')->create();

    $this->actingAs($user)
        ->post(route('projects.comments.store', $project), ['body' => 'The favicon loses the crossbar at 16 px.'])
        ->assertRedirect();

    $this->actingAs($user)
        ->get(route('projects.show', $project))
        ->assertInertia(fn ($page) => $page
            ->where('activity.total', 1)
            ->where('activity.items.0.action', 'commented')
            ->where('activity.items.0.comment', 'The favicon loses the crossbar at 16 px.')
            ->where('activity.items.0.mine', true)
            ->where('activity.items.0.edited', false)
            ->where('mentionable', [[
                'id'   => $user->id,
                'name' => 'Amara Okafor',
                'src'  => null,
            ]]));
});

test('only people who can see the project stay mentioned, and nobody is told about mentioning themselves', function () {
    Notification::fake();
    $user = User::factory()->create(['name' => 'Amara Okafor']);
    $stranger = User::factory()->create(['name' => 'Kofi Mensah']);
    $project = Project::factory()->for($user, 'owner')->create();

    $this->actingAs($user)->post(route('projects.comments.store', $project), [
        'body' => "Note to @[Amara Okafor]({$user->id}): ask @[Kofi Mensah]({$stranger->id}) about the venue.",
    ]);

    $comment = Comment::query()->sole();
    expect($comment->body)->toBe("Note to @[Amara Okafor]({$user->id}): ask @Kofi Mensah about the venue.")
        ->and($comment->mentioned->modelKeys())->toBe([$user->id])
        ->and($comment->plainText())->toBe('Note to @Amara Okafor: ask @Kofi Mensah about the venue.');

    Notification::assertNothingSent();
});

test('mentioned people and the owner are told, each once, as their settings choose', function () {
    Notification::fake();
    $owner = User::factory()->create(['name' => 'Amara Okafor']);
    $zainab = User::factory()->create(['name' => 'Zainab Musa']);
    $kofi = User::factory()->create([
        'name'        => 'Kofi Mensah',
        'preferences' => ['notifications' => ['topics' => ['mention' => [
            'email' => false,
            'app'   => true,
        ]]]],
    ]);
    $project = Project::factory()->for($owner, 'owner')->create(['name' => 'Brand refresh']);

    $comment = $project->comments()->create([
        'user_id' => $zainab->id,
        'body'    => "@[Kofi Mensah]({$kofi->id}) can you check it?",
    ]);
    $kofi->notify(new MentionedInComment($comment, $zainab));
    $owner->notify(new CommentedOnProject($comment, $zainab));

    Notification::assertSentTo($kofi, MentionedInComment::class, function (MentionedInComment $sent, array $channels) use ($kofi, $project) {
        $data = $sent->toArray($kofi);

        return $channels === ['database']
            && $data['title'] === '**Zainab Musa** mentioned you in **Brand refresh**'
            && $data['quote'] === '@Kofi Mensah can you check it?'
            && $data['category'] === 'mentions'
            && $data['url'] === route('projects.activity', $project->routeParameters());
    });
    Notification::assertSentTo($owner, CommentedOnProject::class, fn ($sent, array $channels) => $channels === ['database', 'mail']);
});

test('people edit their own comments, and an edit is marked', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();
    $comment = commentOn($project, $user, 'First go.');

    $this->actingAs($user)
        ->patch(route('projects.comments.update', [$project, $comment]), ['body' => 'Second go.'])
        ->assertRedirect();

    expect($comment->refresh()->body)->toBe('Second go.')
        ->and($comment->edited_at)->not->toBeNull();

    $this->actingAs($user)
        ->get(route('projects.show', $project))
        ->assertInertia(fn ($page) => $page->where('activity.items.0.edited', true));
});

test('nobody else can edit or delete a comment', function () {
    $owner = User::factory()->create();
    $writer = User::factory()->create();
    $project = Project::factory()->for($owner, 'owner')->create();
    $comment = commentOn($project, $writer);

    $this->actingAs($owner)
        ->patch(route('projects.comments.update', [$project, $comment]), ['body' => 'Changed'])
        ->assertForbidden();
    $this->actingAs($owner)
        ->delete(route('projects.comments.destroy', [$project, $comment]))
        ->assertForbidden();

    expect($comment->refresh()->body)->toBe('Looks good.');
});

test('deleting a comment takes its line out of the activity', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();
    $comment = commentOn($project, $user);

    $this->actingAs($user)
        ->delete(route('projects.comments.destroy', [$project, $comment]))
        ->assertRedirect();

    expect(Comment::query()->count())->toBe(0)
        ->and(Activity::query()->count())->toBe(0);
});

test('an archived project takes no comments, and someone else\'s project is not found', function () {
    $user = User::factory()->create();
    $archived = Project::factory()->for($user, 'owner')->create(['archived_at' => now()]);
    $theirs = Project::factory()->create();

    $this->actingAs($user)
        ->post(route('projects.comments.store', $archived), ['body' => 'Hello'])
        ->assertForbidden();
    $this->actingAs(User::factory()->create())
        ->post(route('projects.comments.store', $theirs), ['body' => 'Hello'])
        ->assertNotFound();

    expect(Comment::query()->count())->toBe(0);
});

test('an empty comment says what to do', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user, 'owner')->create();

    $this->actingAs($user)
        ->post(route('projects.comments.store', $project), ['body' => ''])
        ->assertSessionHasErrors(['body' => 'Write something first.']);
});

test('the overview names the project a comment was on', function () {
    $user = User::factory()->create(['name' => 'Amara Okafor']);
    $project = Project::factory()->for($user, 'owner')->create(['name' => 'Brand refresh']);
    commentOn($project, $user, 'Venue confirmed.');

    $this->actingAs($user)
        ->get(route('overview'))
        ->assertInertia(fn ($page) => $page
            ->where('activity.items.0.action', 'commented on **Brand refresh**')
            ->where('activity.items.0.comment', 'Venue confirmed.'));
});
