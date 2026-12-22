<?php

namespace App\Actions\Projects;

use App\Models\User;
use RuntimeException;
use App\Models\Project;
use App\Models\Activity;
use App\Models\ProjectFile;
use Illuminate\Support\Str;
use App\Enums\ActivityEvent;
use Illuminate\Http\UploadedFile;

class SaveProjectFile
{
    /**
     * Uploads this close together, by the same person, share one line: "added 3 files".
     */
    private const int SAME_LINE_MINUTES = 10;

    /**
     * Keeps an upload on the project. A file shared in a comment joins the comment's line in the activity.
     */
    public function add(Project $project, User $user, UploadedFile $upload, ?Activity $activity = null): ProjectFile
    {
        $activity ??= $this->line($project, $user);

        return $project->files()->create([
            'user_id'     => $user->id,
            'activity_id' => $activity->id,
            'name'        => $this->name($upload),
            ...$this->store($project, $upload),
        ]);
    }

    /**
     * Swaps the file but keeps its record, link and words. The first edit of a picture keeps the original, so
     * "Restore original" can undo every edit later; a plain replace starts again with no original.
     */
    public function replace(ProjectFile $file, UploadedFile $upload, bool $edited): ProjectFile
    {
        $before = $file->path;
        $original = $file->original_path;
        $stored = $this->store($file->project, $upload);

        $file->update([
            ...$stored,
            // An edited picture keeps its name. A new file brings its own.
            'name'          => $edited ? $file->name : $this->name($upload),
            'original_path' => $edited ? ($original ?? $before) : null,
        ]);

        $gone = $edited ? [$original === null ? null : $before] : [$before, $original];
        ProjectFile::disk()->delete(array_values(array_filter($gone)));

        return $file;
    }

    /**
     * Puts back the file as it was first uploaded.
     */
    public function restore(ProjectFile $file): ProjectFile
    {
        if ($file->original_path === null) {
            return $file;
        }

        $disk = ProjectFile::disk();
        $disk->delete($file->path);
        [$width, $height] = $this->dimensions($file->kind, (string) $disk->get($file->original_path));

        $file->update([
            'path'          => $file->original_path,
            'original_path' => null,
            'size'          => $disk->size($file->original_path),
            'width'         => $width,
            'height'        => $height,
        ]);

        return $file;
    }

    /**
     * Deletes files from the project. A line such as "added 3 files" goes too once none of its files are left.
     *
     * @param  list<int|string>  $ids
     */
    public function remove(Project $project, array $ids): int
    {
        $files = $project->files()->whereKey($ids)->get();
        $lines = $files->pluck('activity_id')->filter()->unique()->values()->all();

        $files->each(fn (ProjectFile $file) => $file->delete());

        Activity::query()
            ->whereKey($lines)
            ->where('event', ActivityEvent::FilesAdded)
            ->whereDoesntHave('files')
            ->delete();

        return $files->count();
    }

    /**
     * The last line of the project's activity when it is this person adding files a moment ago, or a new one.
     */
    private function line(Project $project, User $user): Activity
    {
        $last = $project->activities()->latest('created_at')->latest('id')->first();

        if ($last !== null
            && $last->event === ActivityEvent::FilesAdded
            && $last->user_id === $user->id
            && $last->created_at->greaterThan(now()->subMinutes(self::SAME_LINE_MINUTES))) {
            return $last;
        }

        return $project->record(ActivityEvent::FilesAdded, $user);
    }

    /**
     * Saves the upload in the project's folder.
     *
     * @return array{path: string, mime: string, kind: string, size: int, width: int|null, height: int|null}
     */
    private function store(Project $project, UploadedFile $upload): array
    {
        $mime = $upload->getMimeType() ?? 'application/octet-stream';
        $kind = ProjectFile::kindOf($mime);
        $path = $upload->store($project->filesFolder(), ['disk' => config()->string('projects.files.disk')]);

        if ($path === false) {
            throw new RuntimeException("{$upload->getClientOriginalName()} could not be saved.");
        }

        [$width, $height] = $this->dimensions($kind, (string) $upload->getContent());

        return [
            'path'   => $path,
            'mime'   => $mime,
            'kind'   => $kind,
            'size'   => (int) $upload->getSize(),
            'width'  => $width,
            'height' => $height,
        ];
    }

    /**
     * A picture's width and height, read from the file. Pictures PHP can't measure, such as SVG, have none.
     *
     * @return array{int|null, int|null}
     */
    private function dimensions(string $kind, string $contents): array
    {
        $size = $kind === 'image' && $contents !== '' ? @getimagesizefromstring($contents) : false;

        return $size === false ? [null, null] : [$size[0], $size[1]];
    }

    private function name(UploadedFile $upload): string
    {
        return Str::limit(basename($upload->getClientOriginalName()), 250, '');
    }
}
