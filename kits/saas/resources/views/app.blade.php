@php
    // Settings › Appearance, saved on the account, is drawn from the first paint. Signed out, the device's own choice stands.
    $appearance = request()->user()?->appearance();
    $theme = $appearance['theme'] ?? request()->cookie('appearance');
    $accent = $appearance['accent'] ?? null;
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => $theme === 'dark']) @if ($appearance) data-motion="{{ $appearance['motion'] }}" data-density="{{ $appearance['density'] }}" @endif>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Sets light or dark before the page shows: the account's choice, or the theme toggle's on this device. --}}
        <script>
            const saved = @json($appearance['theme'] ?? null);
            if (saved) localStorage.setItem('appearance', saved);
            const mode = saved ?? localStorage.getItem('appearance');
            document.documentElement.classList.toggle('dark', mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches));
        </script>

        <link rel="icon" href="/favicon.ico" sizes="any">

        @vite(['resources/css/app.css', 'resources/js/app.ts', "resources/js/pages/{$page['component']}.vue"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased" @if ($accent) data-accent style="--chosen-accent: {{ $accent }}; --chosen-accent-foreground: {{ \App\Support\Accent::foreground($accent) }}" @endif>
        <x-inertia::app />
    </body>
</html>
