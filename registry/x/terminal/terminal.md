# XTerminal

Shows what a command is doing while it runs, such as a deploy, a backup or a set of tests. Lines arrive as the command prints them, the header says whether it is running, finished or failed, and the output can be copied. For commands people copy into their own terminal, use [XCode](/components/code-block) with `terminal` instead.

```vue
<script setup lang="ts">
import { XTerminal, type XTerminalLine } from '@/components/x/terminal';

const lines: XTerminalLine[] = [
    '$ npm run deploy',
    'Building for production',
    { text: '✓ 1,284 modules in 2.1s', tone: 'success' },
    { text: '! logo.png is larger than 500 KB', tone: 'warning' },
    'Uploading 46 files',
    { text: '✓ Live at https://example.com', tone: 'success' },
];
</script>

<template>
    <XTerminal title="Deploy" :lines="lines" :exit-code="0" :duration="14" rerunnable @rerun="deploy" />
</template>
```

A line that starts with `$ ` is a command, with the prompt drawn in green. Other lines are muted, so the commands, results and problems stand out. Give a line a `tone` to colour it: `strong`, `success`, `warning`, `error` or `info`. New lines scroll into view, unless the reader has scrolled up to look at older ones.

## Raw output and colours

Pass what a command prints as `output`, in one piece, and it is split into lines for you. Colour codes are kept and drawn in the theme's colours, so they read well in light and dark mode. A carriage return rewrites its line, as progress bars do, and the codes that move the cursor around are dropped. Lines given in `lines` come first, so the command can sit above what it prints.

```html
<XTerminal title="Migrations" :lines="['$ php artisan migrate']" :output="output" :exit-code="0" />
```

## Exit code

`exit-code` tells the header how the command ended. `0` shows “Finished”, and anything else shows “Failed, exit code 1” in red. Add `duration`, in seconds or as your own text, to show “Finished in 14s”. While `running` is set, the header shows “Running” and a cursor blinks after the last line.

```html
<XTerminal title="Tests" :lines="lines" :exit-code="1" />
```

## Steps

For a job made of several commands, such as a build, pass `steps` in place of lines. A step opens by itself when it starts or fails, and closes again when it finishes, unless someone opened it by hand.

```html
<XTerminal title="Build 218" :steps="steps" :running="running" rerunnable @rerun="build" />
```

Each step has a `title`, a `status` (`waiting`, `running`, `done` or `failed`), an optional `duration`, and its own `lines` or `output`:

```ts
const steps: XTerminalStep[] = [
    { title: 'Install packages', status: 'done', duration: 12, lines: ['added 412 packages in 11s'] },
    { title: 'Check code style', status: 'done', duration: 4 },
    { title: 'Build', status: 'running', lines: ['Compiling 1,284 modules'] },
    { title: 'Deploy', status: 'waiting' },
];
```

## Commands

With `interactive`, people can type commands. Enter adds the command to the lines and sends it to `@command`, where you add the answer. Use `v-model:lines`, so the terminal can add the command and empty the lines when Clear is pressed. The terminal has no commands of its own, so `clear` below is answered in `run` like any other.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XTerminal, type XTerminalLine } from '@/components/x/terminal';

const lines = ref<XTerminalLine[]>(['Type help to see the commands.']);

const answers: Record<string, XTerminalLine> = {
    help: 'help, status, clear',
    status: { text: '✓ All services are running', tone: 'success' },
};

function run(command: string) {
    if (command === 'clear') {
        lines.value = [];
    } else {
        lines.value.push(answers[command] ?? { text: `${command}: command not found`, tone: 'error' });
    }
}
</script>

<template>
    <XTerminal v-model:lines="lines" title="Console" interactive clearable class="h-64" @command="run" />
</template>
```

The Up and Down arrows bring back earlier commands, and Ctrl+L clears the lines when `clearable` is set. While `running` is set, Enter waits until the last command has finished.

## Without a header

Leave out `title` for a plain block of output, such as a picture of a command on a landing page. `cursor` shows the blinking cursor even when nothing is running, and an empty `$ ` line puts it on a fresh prompt.

```html
<XTerminal :lines="['$ npx dunarc create shop', '', '◆ Laravel project created', '◆ Theme added', '◆ 82 components ready', '', '$ ']" cursor />
```

## Laravel

Laravel can run a command and send its output to the page as it is printed. The route runs it with the Process facade and streams each piece, and `--ansi` keeps Artisan's colours. Running commands from a web page is powerful, so keep the route behind a login and a gate, and never put what people type into the command.

```php
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Route;

Route::post('/maintenance/migrate', function () {
    return response()->stream(function () {
        $result = Process::path(base_path())->run('php artisan migrate --force --ansi', function (string $type, string $output) {
            echo $output;
            ob_flush();
            flush();
        });

        echo $result->successful() ? "\n\e[32m✓ Done\e[0m" : "\n\e[31m✗ Failed with exit code {$result->exitCode()}\e[0m";
    }, headers: ['X-Accel-Buffering' => 'no']);
})->middleware(['auth', 'can:run-maintenance']);
```

On the page, `useStream` from `@laravel/stream-vue` posts to the route and gathers what arrives into `data`:

```vue
<script setup lang="ts">
import { useStream } from '@laravel/stream-vue';
import { XTerminal } from '@/components/x/terminal';

const { data, isStreaming, send } = useStream('/maintenance/migrate');
</script>

<template>
    <XTerminal title="Migrations" :lines="['$ php artisan migrate']" :output="data" :running="isStreaming" rerunnable @rerun="send()" />
</template>
```

## Height

The terminal grows with its lines up to 28rem, then scrolls. Give it a height of your own with a class, such as `h-72` to keep it the same size while lines arrive, or `max-h-none` to show every line.

```html
<XTerminal title="Deploy" :lines="lines" running class="h-72" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `title` | Shown in the header. Without it there is no header | |
| `icon` | An icon component in place of the terminal icon | |
| `lines` | Lines of text, or `{ text, tone }`. Also works with `v-model:lines` | `[]` |
| `output` | Raw text from a command, colour codes included | |
| `steps` | Steps that open and close, used in place of lines | |
| `running` | Shows “Running” and a blinking cursor | `false` |
| `exit-code` | `0` shows “Finished”, anything else “Failed” | |
| `duration` | Seconds, or your own text, as in “Finished in 14s” | |
| `copyable` | Shows the Copy button | `true` |
| `clearable` | Shows the Clear button | `false` |
| `rerunnable` | Shows the Run again button | `false` |
| `interactive` | Adds a line to type commands in | `false` |
| `placeholder` | Shown in the empty command line | |
| `cursor` | Shows the blinking cursor | While running |
| `@command` | Receives a command that was typed | |
| `@rerun` | Run again was pressed | |
| `@clear` | Clear was pressed, after the lines were emptied | |

## Slots

| Slot | Purpose |
| --- | --- |
| `actions` | Buttons of your own in the header, before Copy, such as a link to the full log |

## Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Moves to the buttons, the steps, then the output or the command line |
| Arrow keys | Scroll the output once it has focus |
| `Enter` | Runs the typed command, or opens and closes a step |
| `Up`, `Down` | Bring back earlier commands in the command line |
| `Ctrl` `L` | Clears the lines, when `clearable` is set |

## Accessibility

The output is a log, so screen readers announce new lines as they arrive, and commands are read as “Command: npm run deploy”. Changes to the status, such as “Failed, exit code 1”, are announced once. Each step says whether it is done, running, waiting or failed. The output can take focus, so it scrolls with the keyboard, and the whole terminal shows the focus ring while someone types a command. The cursor stops blinking when reduced motion is on.
