<?php

namespace App\Http\Controllers\Projects;

use App\Models\User;
use App\Billing\Limits;
use App\Models\Project;
use App\Models\ProjectFile;
use Carbon\CarbonImmutable;
use App\Support\ProjectData;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\UploadedFile;
use App\Http\Controllers\Controller;
use App\Actions\Projects\SaveProjectFile;
use Illuminate\Database\Eloquent\Builder;
use App\Http\Requests\Projects\ProjectFileRequest;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * The endpoints the media library on a project's Files tab calls. Each answers with JSON.
 */
class FileController extends Controller
{
    private const array SORTS = [
        'newest'  => ['created_at', 'desc'],
        'oldest'  => ['created_at', 'asc'],
        'name'    => ['name', 'asc'],
        'largest' => ['size', 'desc'],
    ];

    /**
     * A page of files for the library, with its search, filters and sort.
     */
    public function index(Request $request, Project $project): JsonResponse
    {
        $data = new ProjectData($this->user($request));
        $tz = $data->today->getTimezone();
        $sort = $request->string('sort')->toString();
        [$column, $direction] = self::SORTS[$sort] ?? self::SORTS['newest'];
        $search = trim($request->string('search')->toString());
        $kinds = array_values(array_filter((array) $request->input('kinds', []), is_string(...)));

        $files = $project->files()
            ->with(['user', 'activity'])
            ->when($search !== '', fn (Builder $query) => $query->where(fn (Builder $query) => $query
                ->whereLike('name', "%{$search}%")
                ->orWhereLike('title', "%{$search}%")
                ->orWhereLike('caption', "%{$search}%")))
            ->when($kinds, fn (Builder $query) => $query->whereIn('kind', $kinds))
            ->when($this->day($request, 'from', $tz), fn (Builder $query, CarbonImmutable $from) => $query->where('created_at', '>=', $from->startOfDay()->utc()))
            ->when($this->day($request, 'to', $tz), fn (Builder $query, CarbonImmutable $to) => $query->where('created_at', '<=', $to->endOfDay()->utc()))
            ->when($request->filled('uploadedBy'), fn (Builder $query) => $query->whereHas('user', fn (Builder $query) => $query->where('name', $request->string('uploadedBy')->toString())))
            ->orderBy($column, $direction)
            ->orderBy('id', $direction)
            ->paginate(min(max($request->integer('perPage', 40), 1), 100));

        return response()->json([
            'files' => array_map(fn (ProjectFile $file): array => $data->file($file->setRelation('project', $project)), $files->items()),
            'total' => $files->total(),
        ]);
    }

    public function store(ProjectFileRequest $request, Project $project, SaveProjectFile $save): JsonResponse
    {
        /** @var UploadedFile $upload */
        $upload = $request->file('file');
        // @kit billing
        Limits::storage($this->user($request), (int) $upload->getSize());
        // @end
        $file = $save->add($project, $this->user($request), $upload);

        return $this->file($request, $project, $file, 201);
    }

    /**
     * Opens the file. Pictures, PDFs, video and sound show in the browser; anything else, or ?download=1, downloads.
     */
    public function show(Request $request, Project $project, ProjectFile $file): StreamedResponse
    {
        $inline = in_array($file->kind, ProjectFile::SHOWN, true) && ! $request->boolean('download');

        return ProjectFile::disk()->response($file->path, $file->name, [
            'Content-Type'           => $file->mime,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control'          => 'private, max-age=86400',
            // An uploaded SVG or HTML file can't run scripts on this site. Browsers' PDF viewers need scripts.
            ...($file->kind === 'pdf' ? [] : ['Content-Security-Policy' => 'sandbox']),
        ], $inline ? 'inline' : 'attachment');
    }

    /**
     * The words from the details dialog: alt text, title, caption and description.
     */
    public function update(ProjectFileRequest $request, Project $project, ProjectFile $file): JsonResponse
    {
        $file->update($request->safe()->only(['alt', 'title', 'caption', 'description']));

        return $this->file($request, $project, $file);
    }

    /**
     * A new file in place of this one, or the same picture after editing it.
     */
    public function replace(ProjectFileRequest $request, Project $project, ProjectFile $file, SaveProjectFile $save): JsonResponse
    {
        /** @var UploadedFile $upload */
        $upload = $request->file('file');
        // @kit billing
        Limits::storage($this->user($request), max(0, (int) $upload->getSize() - $file->size));
        // @end

        return $this->file($request, $project, $save->replace($file, $upload, $request->boolean('edited')));
    }

    public function restore(ProjectFileRequest $request, Project $project, ProjectFile $file, SaveProjectFile $save): JsonResponse
    {
        return $this->file($request, $project, $save->restore($file));
    }

    /**
     * Deletes the chosen files. Ids from another project are passed over.
     */
    public function destroy(ProjectFileRequest $request, Project $project, SaveProjectFile $save): JsonResponse
    {
        /** @var list<string> $ids */
        $ids = $request->validated('ids');

        return response()->json(['deleted' => $save->remove($project, $ids)]);
    }

    private function file(Request $request, Project $project, ProjectFile $file, int $status = 200): JsonResponse
    {
        $file->setRelation('project', $project)->load(['user', 'activity']);

        return response()->json((new ProjectData($this->user($request)))->file($file), $status);
    }

    /**
     * A day from the filters, such as 2026-12-01, in the person's time zone.
     */
    private function day(Request $request, string $key, \DateTimeZone $tz): ?CarbonImmutable
    {
        $value = $request->string($key)->toString();

        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
            return null;
        }

        return CarbonImmutable::createFromFormat('Y-m-d', $value, $tz) ?: null;
    }

    private function user(Request $request): User
    {
        /** @var User */
        return $request->user();
    }
}
