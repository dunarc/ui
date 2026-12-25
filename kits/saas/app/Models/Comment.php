<?php

namespace App\Models;

use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * A comment on a project. Mentions are kept in the body as @[Name](id), the way XCommentBox writes them.
 *
 * @property int $project_id
 * @property int|null $user_id
 * @property string $body
 * @property Carbon|null $edited_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Guarded(['id'])]
class Comment extends Model
{
    /**
     * A mention in the body: @[Name](id).
     */
    public const string MENTION = '/@\[([^\]\n]+)\]\(([^)\n]+)\)/';

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Who wrote it.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * The people it mentions.
     *
     * @return BelongsToMany<User, $this>
     */
    public function mentioned(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'comment_mentions');
    }

    /**
     * Its line in the project's activity.
     *
     * @return HasOne<Activity, $this>
     */
    public function activity(): HasOne
    {
        return $this->hasOne(Activity::class);
    }

    /**
     * The ids a body mentions, once each.
     *
     * @return list<string>
     */
    public static function mentionIds(string $body): array
    {
        preg_match_all(self::MENTION, $body, $found);

        return array_values(array_unique($found[2]));
    }

    /**
     * Keeps the mentions of these people and turns any other into plain @Name, so a mention always names someone
     * who can see the project.
     *
     * @param  array<int|string>  $allowed
     */
    public static function keepMentions(string $body, array $allowed): string
    {
        $allowed = array_map(strval(...), $allowed);

        return (string) preg_replace_callback(
            self::MENTION,
            fn (array $mention): string => in_array($mention[2], $allowed, true) ? $mention[0] : '@'.$mention[1],
            $body,
        );
    }

    /**
     * The body as people read it, with @Name for each mention, such as in an email.
     */
    public function plainText(): string
    {
        return (string) preg_replace(self::MENTION, '@$1', $this->body);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'edited_at' => 'datetime',
        ];
    }
}
