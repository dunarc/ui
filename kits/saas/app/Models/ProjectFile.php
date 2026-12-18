<?php

namespace App\Models;

use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A file on a project. The file itself is on the disk config/projects.php names, under projects/{id}.
 *
 * @property int $project_id
 * @property int|null $user_id
 * @property int|null $activity_id
 * @property string $name
 * @property string $path
 * @property string|null $original_path
 * @property string $mime
 * @property string $kind
 * @property int $size
 * @property int|null $width
 * @property int|null $height
 * @property string|null $alt
 * @property string|null $title
 * @property string|null $caption
 * @property string|null $description
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Guarded(['id'])]
class ProjectFile extends Model
{
    /**
     * Kinds a browser can show by itself. Anything else downloads.
     */
    public const array SHOWN = ['image', 'video', 'audio', 'pdf'];

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Who added it.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * The activity line that shows it: "added 3 files", or the comment it was shared in.
     *
     * @return BelongsTo<Activity, $this>
     */
    public function activity(): BelongsTo
    {
        return $this->belongsTo(Activity::class);
    }

    /**
     * Where project files are kept.
     */
    public static function disk(): FilesystemAdapter
    {
        return Storage::disk(config()->string('projects.files.disk'));
    }

    /**
     * The kind the media library filters by, from the file's type.
     */
    public static function kindOf(string $mime): string
    {
        return match (true) {
            str_starts_with($mime, 'image/')                                                       => 'image',
            str_starts_with($mime, 'video/')                                                       => 'video',
            str_starts_with($mime, 'audio/')                                                       => 'audio',
            $mime === 'application/pdf'                                                            => 'pdf',
            str_contains($mime, 'word')                                                            => 'word',
            str_contains($mime, 'sheet') || str_contains($mime, 'excel') || $mime === 'text/csv'   => 'excel',
            default                                                                                => 'file',
        };
    }

    /**
     * Removes the file, and the original an edit kept, from the disk.
     */
    public function deleteFromDisk(): void
    {
        self::disk()->delete(array_values(array_filter([$this->path, $this->original_path])));
    }

    protected static function booted(): void
    {
        static::deleted(fn (ProjectFile $file) => $file->deleteFromDisk());
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'size'   => 'integer',
            'width'  => 'integer',
            'height' => 'integer',
        ];
    }
}
