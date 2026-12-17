{{--
    Laravel's plain error page, for when the app's own pages cannot be drawn,
    such as when the built scripts are missing. It needs nothing but this file.
--}}
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>@yield('title') · {{ config('app.name') }}</title>
        <style>
            :root { color-scheme: light dark; --bg: #F5F5F2; --panel: #FFFFFF; --line: #E5E5E0; --ink: #121211; --ink-2: #4D4D48; --accent: #5B5BD6; }
            @media (prefers-color-scheme: dark) { :root { --bg: #09090A; --panel: #111113; --line: #222226; --ink: #F3F3F1; --ink-2: #BDBDB7; } }
            * { box-sizing: border-box; }
            body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding: 24px; text-align: center; background: var(--bg); color: var(--ink); font-family: Geist, ui-sans-serif, system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
            .code { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; color: var(--ink-2); height: 26px; padding: 0 10px; display: inline-flex; align-items: center; gap: 8px; border-radius: 999px; border: 1px solid var(--line); background: var(--panel); }
            .code::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }
            h1 { margin: 0; font-size: clamp(28px, 5vw, 42px); font-weight: 600; letter-spacing: -0.04em; }
            p { margin: 0; max-width: 480px; font-size: 16px; line-height: 1.55; color: var(--ink-2); }
            a { display: inline-flex; align-items: center; height: 44px; padding: 0 20px; border-radius: 12px; background: var(--accent); color: #fff; font-size: 14px; font-weight: 500; text-decoration: none; }
        </style>
    </head>
    <body>
        <span class="code">@yield('code')</span>
        <h1>@yield('heading')</h1>
        <p>@yield('message')</p>
        <a href="{{ url()->current() }}">@yield('action')</a>
    </body>
</html>
