# XMediaLibrary

A media library for your app: a page of every upload with search, filters and a grid or list, a details dialog that edits the text and the picture, and a chooser for picking files from anywhere in your app.

```vue
<script setup lang="ts">
import axios from 'axios';
import { defineMediaLibrary, XMediaLibrary } from '@/components/x/media-library';

const media = defineMediaLibrary({
    list: (query) => axios.get('/media', { params: query }),
    upload: (file, { progress, signal }) => axios.postForm('/media', { file }, { onUploadProgress: progress, signal }),
    update: (id, fields) => axios.patch(`/media/${id}`, fields),
    remove: (ids) => axios.delete('/media', { data: { ids } }),
});
</script>

<template>
    <XMediaLibrary :library="media" :max-size="100" />
</template>
```

`npx dunarc add media-library` brings five parts: XMediaLibrary, the page; XMediaDetails, the dialog a file opens in; XMediaChooser, the dialog for picking files; XMediaFileList, a short list of files; and `useMediaUploads()`, the upload queue they share. The live demo above keeps everything in your browser, so drop your own files on it to try it.

There are two ways to connect your server. `defineMediaLibrary()` takes a few functions, and the library fetches, pages and uploads by itself, as above. Or you pass the files as props and handle events, which suits Inertia pages: see [With Laravel](#with-laravel).

## The page

The toolbar has the search, a Filters button that counts the filters that are on, the grid and list switch, Select, and Add media file. Dropping files anywhere on the window uploads them. New uploads join the front of the grid with their progress, and a dock in the corner follows every upload, even after you scroll away.

```html
<XMediaLibrary :library="media" accept="image/*,video/*,application/pdf" :max-size="100" :per-page="30" />
```

`accept` and `max-size` are checked before anything is sent, so a file that is too large fails at once with the reason and the limit. "Load more" adds the next `per-page` files and keeps the search and filters. Select turns on ticking: Shift ticks every file between two clicks, and the bar offers Download and Delete for the ticked files.

## Grid and list

The grid shows each file as a tile: pictures fill it, a GIF is marked, a video shows its first frame and length, audio a waveform, and PDF, Word and Excel files a page with their type. The list shows the name, type, size, dimensions, who uploaded it and when. The choice is kept on each device under `remember`:

```html
<XMediaLibrary :library="media" remember="shop-media-view" />
```

Pass `:remember="false"` to start in the grid every time.

## Columns

By default the grid fits as many tiles as the width allows, and two on a phone. Pass `columns` to set the number yourself: one number for every screen, or a number from each screen size up. This one shows one column on a phone, three from `sm` and six from `lg`:

```vue
<script setup lang="ts">
import { XMediaLibrary } from '@/components/x/media-library';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();
</script>

<template>
    <XMediaLibrary :library="library" :columns="{ base: 1, sm: 3, lg: 6 }" :remember="false" class="w-full" />
</template>
```

The sizes are Tailwind's: `sm` from 640px wide, `md` from 768px, `lg` from 1024px and `xl` from 1280px. A size you leave out takes the number below it, and `base` starts at two, so `{ xl: 8 }` means two columns up to 1280px and eight after. To use the same columns everywhere, set `columns` under `mediaLibrary` in `config.ts`. The chooser takes `columns` too.

## In a panel

On a page of its own the library has a title above the grid. Inside a record, such as a project's Files tab, `variant="panel"` puts the toolbar, the grid and a footer in one card. The toolbar gains a sort menu, and the footer counts the files, adds their size when you pass `total-size`, and says files can be dropped anywhere. A file's `badge` puts a short label on its tile and beside its name in the list:

```vue
<script setup lang="ts">
import { computed } from 'vue';
import { XMediaLibrary } from '@/components/x/media-library';
import { sampleFiles, useBrowserLibrary } from './library';

// Files shared in a comment carry a badge, so they stand out from plain uploads.
const { library } = useBrowserLibrary(sampleFiles.map((file) => (file.id === 102 ? { ...file, badge: 'In a comment' } : file)));
const totalSize = computed(() => sampleFiles.reduce((sum, file) => sum + (file.size ?? 0), 0));
</script>

<template>
    <XMediaLibrary :library="library" variant="panel" :total-size="totalSize" :labels="{ add: 'Upload files', search: 'Search files' }" :remember="false" class="w-full" />
</template>
```

Set `variant` under `mediaLibrary` in `config.ts` to use the panel everywhere. The footer's hint is the `dropHint` label.

## A short list of files

XMediaFileList shows a few files as rows, such as the latest on a record's page beside a link to all of them. Each row has the file's type, its size, who added it and when, and opens the file in a new tab:

```vue
<script setup lang="ts">
import { XMediaFileList } from '@/components/x/media-library';
import { sampleFiles } from './library';

const latest = sampleFiles.slice(-3).reverse();
</script>

<template>
    <section class="w-full max-w-sm overflow-hidden rounded-card border border-card-border bg-card">
        <h2 class="px-4 pt-3.5 pb-2.5 text-[0.8125rem] font-medium text-muted-foreground">Files</h2>
        <XMediaFileList :files="latest" class="border-t border-border" />
    </section>
</template>
```

Pass `href`, a function that gets the file, to send each row to a page of your own instead. The `open` event fires on each click, and calling `preventDefault()` on it lets you open the file your own way, such as in XMediaDetails. `empty-text` is shown when there are no files.

## Files you already have

Without `library` or `total`, the library shows the `files` you pass, and search, filters and sort run in the browser. With no handlers for upload or delete, it only shows them:

```vue
<script setup lang="ts">
import { XMediaLibrary } from '@/components/x/media-library';
import { sampleFiles } from './library';
</script>

<template>
    <XMediaLibrary :files="sampleFiles" :remember="false" class="w-full" />
</template>
```

Each file is an object such as `{ id, name, url, thumbUrl, mime, size, width, height, alt, title, caption, createdAt, uploadedBy, badge }`. Only `id`, `name` and `url` are needed. The kind of file comes from `mime`, or from the name when `mime` is missing.

## Uploading

`useMediaUploads()` is the queue the page uses. It checks each file's type and size, sends two at a time, and tracks the progress of each. Use it on its own for your own upload screen, or to pass progress to the page when you handle uploads yourself:

```ts
import axios from 'axios';
import { router } from '@inertiajs/vue3';
import { useMediaUploads } from '@/components/x/media-library';

const { items: uploading, add: upload, retry, dismiss } = useMediaUploads({
    accept: 'image/*,video/*,application/pdf',
    maxSize: 100,
    upload: (file, { progress, signal }) => axios.postForm('/media', { file }, { onUploadProgress: progress, signal }),
    onDone: () => router.reload({ only: ['files', 'total'], reset: ['files'] }),
});
```

`upload` gets the file and returns the saved file, or the axios response with it. `progress` takes a number from 0 to 100, or axios's progress event as it is. A file that fails to send can be retried; a file that broke a rule, such as being too large, can only be dismissed.

## Details and editing

Clicking a file opens its details. The arrows in the header, the arrow keys and, on phones, a swipe move through the files. Alt text, title, caption and description save when you leave the field, and "Saved" says so. Copy URL, Download and Delete are below. When a file lists `usages`, "Used on" links to each page, and deleting it asks for DELETE to be typed.

Edit image crops, rotates, flips and straightens a picture in the browser, then uploads the result through `replace` with `edited: true`. Your server keeps the first file, so "Restore original" can undo every edit later through `restore`. Replace file swaps the file but keeps its record, link and words. The crop ratios are yours to choose, and the `fields` slot adds your own fields under Caption:

```html
<XMediaLibrary :library="media" :ratios="['free', '1:1', '4:5', '16:9']">
    <template #fields="{ file }">
        <XInput :model-value="file.photographer" label="Photographer" @change="savePhotographer(file, $event)" />
    </template>
</XMediaLibrary>
```

PDFs show their pages with thumbnails beside them, video and audio play in the dialog, and files a browser can't show, such as Word files, offer a download. Pictures from another site can only be edited when that site allows it.

## Picking with the chooser

XMediaChooser is the dialog for picking files: the library with a details panel, and Upload files beside it. A click ticks a file, and the bar at the bottom keeps every choice in view, in the order picked. `max` sets how many fit, and `accept` lists only the files that fit, such as pictures:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XMediaChooser, type XMediaFile } from '@/components/x/media-library';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();
const open = ref(false);
const chosen = ref<XMediaFile[]>([]);
</script>

<template>
    <div class="flex flex-col items-center gap-4">
        <XButton @click="open = true">Choose photos</XButton>
        <ul v-if="chosen.length" class="flex flex-wrap justify-center gap-2">
            <li v-for="file in chosen" :key="file.id"><img :src="file.thumbUrl ?? file.url" :alt="file.alt ?? file.name" class="size-16 rounded-lg object-cover" /></li>
        </ul>
        <XMediaChooser v-model:open="open" :library="library" accept="image/*" :max="4" :max-size="20" @pick="chosen = $event" />
    </div>
</template>
```

Files dropped anywhere on the window while the chooser is open are uploaded and ticked when they finish. With `:max="1"`, such as for a logo, a click picks and the button says "Use this image". `exclude` fades files that are already chosen elsewhere.

## With the Media picker

Give XMediaPicker the same `library` and its add tile opens the chooser itself, with the room left and the photos already chosen passed along. `v-model:items` keeps the list:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { type XMediaItem, XMediaPicker } from '@/components/x/media-picker';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();
const photos = ref<XMediaItem[]>([]);
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker v-model:items="photos" :library="library" label="Listing photos" variant="featured" :max="5" />
    </div>
</template>
```

Without `library`, the picker sends `@pick` as before and you open your own.

## Folders

Folders are off by default, so every file sits in one flat library. Pass `folders` and a tree shows beside the grid on wide screens. Files can be dragged onto a folder to move them, and the plus button makes a new one:

```vue
<script setup lang="ts">
import { XMediaLibrary } from '@/components/x/media-library';
import { useBrowserLibrary } from './library';

const { library, folders } = useBrowserLibrary();
</script>

<template>
    <XMediaLibrary :library="library" :folders="folders()" :remember="false" class="w-full" />
</template>
```

Each folder is `{ id, label, count?, children? }`. The folder on show goes to your server as `query.folder`, and new uploads are sent with it. Moving calls `move(ids, folder)` and the plus button calls `createFolder(name, parent)`, or sends `@move` and `@create-folder`.

## From a URL and stock photos

Two more tabs in the chooser, off unless you ask for them. "From a URL" sends the link to `fromUrl`, so your server downloads the file and keeps it even if the other site removes it. "Stock photos" searches through `stock.search` and saves a pick through `stock.save`, with the photographer's credit in the caption:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XMediaChooser } from '@/components/x/media-library';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();
const open = ref(false);
</script>

<template>
    <XButton @click="open = true">Add a photo</XButton>
    <XMediaChooser v-model:open="open" :library="library" accept="image/*" :sources="['url', 'stock']" />
</template>
```

Try kitchen, Lagos or food in the stock tab. The demo searches the Unsplash photos this site already uses, so it needs no key. In your app the search goes through your server to Unsplash, as [Stock photos from Unsplash](#stock-photos-from-unsplash) shows.

## Your own labels

Every word can be changed through `labels`, such as for another language. Pass only the words you change; the ones that count take a function:

```vue
<script setup lang="ts">
import { XMediaLibrary } from '@/components/x/media-library';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();

const french = {
    title: 'Médiathèque',
    files: (count: number) => `${count} fichiers`,
    search: 'Rechercher par nom ou légende',
    filters: 'Filtres',
    grid: 'Grille',
    list: 'Liste',
    select: 'Sélectionner',
    add: 'Ajouter un fichier',
    loadMore: 'Afficher plus',
    showing: (shown: number, total: number) => `${shown} sur ${total}`,
};
</script>

<template>
    <XMediaLibrary :library="library" :labels="french" :remember="false" class="w-full" />
</template>
```

`xMediaLabels` lists them all.

## With Laravel

The props way suits an Inertia page. The controller pages the files and filters them with the query the page sends:

```php
// app/Http/Controllers/MediaController.php
public function index(Request $request)
{
    $files = Media::query()
        ->when($request->search, fn ($query, $search) => $query->whereAny(['name', 'alt', 'caption'], 'like', "%{$search}%"))
        ->when($request->kinds, fn ($query, $kinds) => $query->whereIn('kind', $kinds))
        ->when($request->from, fn ($query, $from) => $query->whereDate('created_at', '>=', $from))
        ->when($request->to, fn ($query, $to) => $query->whereDate('created_at', '<=', $to))
        ->orderBy(...match ($request->sort) {
            'oldest' => ['created_at', 'asc'],
            'name' => ['name', 'asc'],
            'largest' => ['size', 'desc'],
            default => ['created_at', 'desc'],
        })
        ->paginate($request->integer('perPage', 24));

    return inertia('Media/Index', [
        'files' => Inertia::merge(MediaResource::collection($files->items())->resolve()),
        'total' => $files->total(),
    ]);
}

public function store(Request $request)
{
    $request->validate(['file' => ['required', 'file', 'max:102400']]);

    $file = $request->file('file');
    [$width, $height] = getimagesize($file->path()) ?: [null, null];

    return new MediaResource(Media::create([
        'name' => $file->getClientOriginalName(),
        'path' => $file->store('media', 'public'),
        'mime' => $file->getMimeType(),
        'kind' => Media::kindOf($file->getMimeType()),
        'size' => $file->getSize(),
        'width' => $width,
        'height' => $height,
        'user_id' => $request->user()->id,
    ]));
}
```

`Inertia::merge` adds each new page to the files already shown, so "Load more" only asks for the next one. A new search starts again with `reset`:

```vue
<script setup lang="ts">
import axios from 'axios';
import { router } from '@inertiajs/vue3';
import { ref, watch } from 'vue';
import { defaultQuery, useMediaUploads, XMediaLibrary, type XMediaFile } from '@/components/x/media-library';

defineProps<{ files: XMediaFile[]; total: number }>();

const query = ref(defaultQuery());
const { items: uploading, add: upload } = useMediaUploads({
    maxSize: 100,
    upload: (file, { progress, signal }) => axios.postForm('/media', { file }, { onUploadProgress: progress, signal }),
    onDone: () => router.reload({ only: ['files', 'total'], reset: ['files'] }),
});

// Search, filters and sort start again from the first page. "Load more" changes only the page, so it is left out here.
watch(
    () => JSON.stringify({ ...query.value, page: undefined }),
    () => router.reload({ data: { ...query.value, page: 1 }, only: ['files', 'total'], reset: ['files'] }),
);
</script>

<template>
    <XMediaLibrary
        v-model:query="query"
        :files="files"
        :total="total"
        :uploading="uploading"
        @upload="upload"
        @update="(id, fields) => router.patch(`/media/${id}`, fields, { only: ['files'], reset: ['files'] })"
        @remove="(ids) => router.delete('/media', { data: { ids }, only: ['files', 'total'], reset: ['files'] })"
        @load-more="(page) => router.reload({ data: { ...query, page }, only: ['files'] })"
    />
</template>
```

The table behind it is plain:

```php
Schema::create('media', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('path');
    $table->string('mime');
    $table->string('kind'); // image, video, audio, pdf, word, excel or file
    $table->unsignedBigInteger('size');
    $table->unsignedInteger('width')->nullable();
    $table->unsignedInteger('height')->nullable();
    $table->text('alt')->nullable();
    $table->string('title')->nullable();
    $table->string('caption')->nullable();
    $table->text('description')->nullable();
    $table->string('original_path')->nullable(); // kept by the first edit, for "Restore original"
    $table->foreignId('user_id')->constrained();
    $table->timestamps();
});

// app/Models/Media.php
public static function kindOf(string $mime): string
{
    return match (true) {
        str_starts_with($mime, 'image/') => 'image',
        str_starts_with($mime, 'video/') => 'video',
        str_starts_with($mime, 'audio/') => 'audio',
        $mime === 'application/pdf' => 'pdf',
        str_contains($mime, 'word') => 'word',
        str_contains($mime, 'sheet') || str_contains($mime, 'excel') || $mime === 'text/csv' => 'excel',
        default => 'file',
    };
}
```

A starter kit with the whole backend, with migrations, controller, policies and thumbnails, comes later.

## With Spatie Media Library

[spatie/laravel-medialibrary](https://spatie.be/docs/laravel-medialibrary) keeps files on the models that own them. For a shared library, give one model the pool, and copy a file to a product when it is picked:

```php
// app/Models/MediaPool.php: one row owns every upload in the library.
class MediaPool extends Model implements HasMedia
{
    use InteractsWithMedia;

    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('thumb')->width(400)->height(400);
    }
}

// Uploading
$media = MediaPool::firstOrCreate()
    ->addMediaFromRequest('file')
    ->withCustomProperties(['alt' => '', 'uploaded_by' => $request->user()->name])
    ->toMediaCollection('library');

// Saving the alt text and the rest
$media->setCustomProperty('alt', $request->alt)->save();

// Picking a file for a product copies it there.
$media->copy($product, 'images');
```

The resource turns each one into the shape the library reads:

```php
class MediaResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->uuid,
            'name' => $this->file_name,
            'mime' => $this->mime_type,
            'size' => $this->size,
            'url' => $this->getUrl(),
            'thumbUrl' => $this->hasGeneratedConversion('thumb') ? $this->getUrl('thumb') : null,
            'alt' => $this->getCustomProperty('alt'),
            'caption' => $this->getCustomProperty('caption'),
            'uploadedBy' => $this->getCustomProperty('uploaded_by'),
            'createdAt' => $this->created_at,
        ];
    }
}
```

## Without Inertia

`defineMediaLibrary()` takes plain functions, so any backend works. Each may return the value, a promise of it, or an axios response, and a page may be a list, Laravel's `paginate()`, a resource collection or `{ files, total }`. Leave out what your server doesn't do, and its button goes away:

```ts
import axios from 'axios';
import { defineMediaLibrary } from '@/components/x/media-library';

export const media = defineMediaLibrary({
    list: (query) => axios.get('/api/media', { params: query }),
    upload: (file, { progress, signal, folder }) => axios.postForm('/api/media', { file, folder }, { onUploadProgress: progress, signal }),
    update: (id, fields) => axios.patch(`/api/media/${id}`, fields),
    remove: (ids) => axios.delete('/api/media', { data: { ids } }),
    replace: (id, file, { edited, progress }) => axios.postForm(`/api/media/${id}/replace`, { file, edited }, { onUploadProgress: progress }),
    restore: (id) => axios.post(`/api/media/${id}/restore`),
    download: (ids) => window.location.assign(`/api/media/zip?${new URLSearchParams(ids.map((id) => ['ids[]', String(id)]))}`),
});
```

The page, the chooser and the Media picker can share the one `media`.

## Stock photos from Unsplash

Unsplash gives a free key for its API. Create an app at [unsplash.com/developers](https://unsplash.com/developers) and put its Access Key in your `.env`. The key stays on your server: anyone can read what the browser downloads, so the chooser asks your server and your server asks Unsplash.

```bash
UNSPLASH_ACCESS_KEY=your-access-key
UNSPLASH_APP_NAME=your_app_name
```

```php
// config/services.php
'unsplash' => [
    'key' => env('UNSPLASH_ACCESS_KEY'),
    'app' => env('UNSPLASH_APP_NAME'),
],

// routes/web.php
Route::get('/media/stock', [StockPhotoController::class, 'index']);
Route::post('/media/stock', [StockPhotoController::class, 'store']);
```

The controller searches, and keeps the photo someone picks:

```php
// app/Http/Controllers/StockPhotoController.php
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;

class StockPhotoController extends Controller
{
    public function index(Request $request)
    {
        $request->validate(['q' => ['required', 'string', 'max:100'], 'page' => ['integer', 'min:1']]);

        $found = $this->unsplash()->get('search/photos', [
            'query' => $request->q,
            'page' => $request->integer('page', 1),
            'per_page' => 30,
            'content_filter' => 'high',
        ])->throw()->json();

        return [
            'results' => array_map(fn ($photo) => $this->shape($photo), $found['results']),
            'total' => $found['total'],
        ];
    }

    public function store(Request $request)
    {
        $request->validate(['id' => ['required', 'string']]);

        // Ask Unsplash for the photo again, so the browser can't send an address of its own.
        $photo = $this->unsplash()->get("photos/{$request->id}")->throw()->json();
        $shape = $this->shape($photo);

        // Unsplash counts a download each time a photo is used. This runs after the response is sent.
        defer(fn () => $this->unsplash()->get($photo['links']['download_location']));

        return new MediaResource(Media::create([
            'name' => "{$photo['id']}.jpg",
            'url' => $shape['url'],
            'mime' => 'image/jpeg',
            'kind' => 'image',
            'size' => 0,
            'width' => $photo['width'],
            'height' => $photo['height'],
            'alt' => $photo['alt_description'],
            'caption' => "Photo by {$shape['author']['name']} on Unsplash",
            'credit_url' => $shape['author']['url'],
            'user_id' => $request->user()->id,
        ]));
    }

    /** The shape the chooser reads. */
    private function shape(array $photo): array
    {
        $utm = '?utm_source='.config('services.unsplash.app').'&utm_medium=referral';

        return [
            'id' => $photo['id'],
            'url' => $photo['urls']['regular'],
            'thumbUrl' => $photo['urls']['small'],
            'alt' => $photo['alt_description'],
            'width' => $photo['width'],
            'height' => $photo['height'],
            'author' => ['name' => $photo['user']['name'], 'url' => $photo['user']['links']['html'].$utm],
            'site' => ['name' => 'Unsplash', 'url' => 'https://unsplash.com/'.$utm],
        ];
    }

    private function unsplash(): PendingRequest
    {
        return Http::baseUrl('https://api.unsplash.com')->withHeaders([
            'Authorization' => 'Client-ID '.config('services.unsplash.key'),
            'Accept-Version' => 'v1',
        ]);
    }
}
```

A stock photo stays on Unsplash, so the `media` table needs a place for its address and the photographer's link. `MediaResource` then gives `url` when it is set, and the stored file's address when it isn't:

```php
Schema::table('media', function (Blueprint $table) {
    $table->string('path')->nullable()->change(); // empty for a photo that stays on Unsplash
    $table->string('url')->nullable();
    $table->string('credit_url')->nullable();
});

// app/Http/Resources/MediaResource.php
'url' => $this->url ?? Storage::url($this->path),
```

Then give the library its `stock` functions:

```ts
export const media = defineMediaLibrary({
    list: (query) => axios.get('/api/media', { params: query }),
    stock: {
        search: (text, page) => axios.get('/media/stock', { params: { q: text, page } }),
        save: (photo) => axios.post('/media/stock', { id: photo.id }),
    },
});
```

```vue
<XMediaChooser v-model:open="open" :library="media" accept="image/*" :sources="['stock']" />
```

Unsplash has four rules for apps that use its API, and the code above keeps them:

- Show its photos from its own servers. The record keeps the `images.unsplash.com` address instead of a copy. A picture someone crops or rotates is a new file, so your server keeps that one as an upload.
- Tell Unsplash when a photo is used, through the photo's `download_location`, which `store` calls.
- Credit the photographer and Unsplash, with links that carry your app's name. The chooser shows "Photo by … on Unsplash" with both links, and the caption keeps the credit for wherever you show the photo later.
- Keep the key secret, which is why the browser never sees it.

A new Unsplash app can make 50 requests an hour. The chooser searches only when someone presses Enter, not on every letter, so that lasts for testing. Ask Unsplash for production access to get 1,000 an hour before you launch. Pexels and other services work the same way: return `{ results, total }` with the same fields.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `library` | Functions from `defineMediaLibrary()`. The page then fetches and uploads by itself | |
| `files` | The files, when you pass them yourself | |
| `total` | Every file on the server. Turns on server paging: search and filters come to you through `v-model:query` | |
| `uploading` | Uploads to show, from `useMediaUploads()` | |
| `v-model:query` | `{ search, kinds, from, to, uploadedBy, folder, sort, page, perPage, extra }` | |
| `accept` | Such as `image/*` or `.pdf,.docx` | |
| `max-size` | Largest upload, in megabytes | |
| `per-page` | Files per page and per "Load more" | `24` |
| `columns` | Grid columns: a number, or `{ base, sm, md, lg, xl }` | as many as fit |
| `folders` | `{ id, label, count?, children? }[]`. Shows the folder tree | |
| `kinds` | The kinds the Type filter offers | all |
| `ratios` | Crop ratios, such as `['free', '1:1', '4:5']` | `free`, `1:1`, `4:3`, `16:9`, `3:2` |
| `remember` | Where the grid or list choice is kept on the device, or `false` | `x-media-library-view` |
| `variant` | `page`, with a title, or `panel`, in one card with a sort menu and a footer | `page` |
| `total-size` | The size of every file in bytes, for the panel's footer | |
| `labels` | Your own words | |

XMediaChooser takes the same, with `v-model:open`, `max`, `exclude`, `sources` and `title`, and sends `@pick` with the chosen files.

## Events and slots

| Event or slot | Purpose |
| --- | --- |
| `@upload` | Files that passed the checks, and the folder on show |
| `@update` | The id and the changed fields |
| `@remove` | The ids to delete |
| `@replace` | The id, the new file and `{ edited }` |
| `@restore` | The id whose original comes back |
| `@download` | Several files, such as for a zip. One file downloads by itself |
| `@load-more` | The next page, when the server pages the list |
| `@move`, `@create-folder` | For folders |
| `#filters` | Your own filters in the drawer. Write to `query.extra` |
| `#fields` | Your own fields in the details dialog |

The events are sent only when `library` is not given. With `library`, the matching function runs instead.

## Keyboard

| Key | Where | Does |
| --- | --- | --- |
| Arrow keys | Grid and list | Move between files |
| Space | Selecting, and in the chooser | Ticks or unticks the file |
| Shift with a click or Space | Selecting | Ticks every file between two |
| Enter | Chooser | Adds the choice |
| Left and right | Details | The previous or next file |
| Arrow keys | Edit image | Move the crop box. With Shift, resize it |
| R | Edit image | Rotates. Shift+R turns back |

## Accessibility

Each tile is a button named by its file, and in Select mode it says whether it is ticked. The list view is a table with a caption. Upload progress is read out, and the dock says how many files are left. In the details dialog, alt text has a hint that says what it is for, and the audio waveform is a slider that moves through the sound with the arrow keys. Deleting a file asks first, and asks for DELETE when the file is in use.
