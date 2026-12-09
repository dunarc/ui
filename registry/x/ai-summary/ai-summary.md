# XAiSummary

A few sentences written by AI about what matters right now, such as the week's payments on a dashboard. It says when it was written, can be refreshed, and has room for buttons that lead on.

```html
<XAiSummary
    title="This week in short"
    :text="summary.text"
    :updated-at="summary.updated_at"
    refreshable
    @refresh="router.reload({ only: ['summary'] })"
>
    <template #actions>
        <XButton size="sm" severity="secondary" as-child><Link href="/invoices?late=1">View late invoices</Link></XButton>
        <XButton size="sm" severity="secondary" scheme="ghost">Ask a question</XButton>
    </template>
</XAiSummary>
```

## Loading and errors

`loading` shows placeholder lines until the first words arrive. If the summary is streamed, pass the words as they come and they replace the lines. `error` shows a message in place of the text.

```html
<XAiSummary title="This week in short" :text="text" :loading="loading" :error="error" refreshable @refresh="load" />
```

## Laravel

Writing a summary takes a few seconds and costs money, so keep it for an hour, and let the page load first. [Laravel AI](https://laravel.com/docs/ai-sdk) writes it, and Inertia's deferred props fetch it after the page appears:

```php
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use function Laravel\Ai\agent;

return Inertia::render('Dashboard', [
    'summary' => Inertia::defer(fn () => Cache::remember("summary.{$team->id}", now()->addHour(), fn () => [
        'text' => (string) agent(instructions: 'Summarise these payments for a busy owner in two plain sentences.')
            ->prompt($team->payments()->thisWeek()->get()->toJson()),
        'updated_at' => now(),
    ])),
]);
```

```vue
<Deferred data="summary">
    <template #fallback>
        <XAiSummary title="This week in short" loading />
    </template>
    <XAiSummary title="This week in short" :text="summary.text" :updated-at="summary.updated_at" />
</Deferred>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `title` | The heading | `Summary` |
| `text` | The summary | |
| `updated-at` | When it was written, shown as “Updated 5 minutes ago” | |
| `loading` | Placeholder lines until the first words arrive | `false` |
| `error` | A message shown in place of the text | |
| `refreshable` | Shows a button that asks for a new summary | `false` |
| `@refresh` | The button was clicked | |

## Accessibility

The card is an article named by its title. While loading, it is marked busy and screen readers hear “Writing the summary”. The refresh button is named “Write a new summary”, and the time is a real date that screen readers and translators can read.
