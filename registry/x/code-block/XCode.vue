<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui';
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass, scrollFocusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { copyToClipboard } from './clipboard';
import type { XCodeToken } from './highlight';
import { copyText, diffLines, parseLines, plainLines, terminalLines, type XCodeLine } from './lines';
import { convertCommand, packageManagers, usePackageManager, type XPackageManager } from './package-manager';
import type { XCodeFile } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = withDefaults(
    defineProps<{
        code?: string;
        /** Several files with a tab each, in place of `code`. */
        files?: XCodeFile[];
        /** vue, ts, js, php, blade, bash, json, css, html, sql, yaml or md. Without it, the file name's ending is used. */
        lang?: string;
        /** Shown in the header. */
        filename?: string;
        /** Lines to mark, such as `4` or `4-6,9`. */
        highlight?: string;
        /** Colours lines that start with + or -. */
        diff?: boolean;
        /** Command style. npm and npx commands get a tab for each package manager, unless `filename` is set. */
        terminal?: boolean;
        lineNumbers?: boolean;
        /** Lines to show before a "Show all" button. */
        collapse?: number;
        /** Only the lines, with no box, header or copy button, for a panel that has its own. */
        plain?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { code: '', lineNumbers: true, ...xConfig.components.code },
);

const dots: Record<string, string> = { vue: 'bg-success-ink', ts: 'bg-info-ink', js: 'bg-warning-ink', php: 'bg-chart-7', css: 'bg-chart-5' };

const titleId = useId();
const { manager, setManager } = usePackageManager();
const fileIndex = ref('0');
const expanded = ref(false);
const copied = ref(false);
const tokens = shallowRef<XCodeToken[][]>();
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

const languageOf = (file: Partial<XCodeFile>) => file.lang ?? /\.(\w+)$/.exec(file.filename?.replace('.blade.php', '.blade') ?? '')?.[1] ?? '';

const hasManagers = computed(() => props.terminal && !props.files && !props.filename && packageManagers.every((name) => convertCommand(props.code, name) !== undefined));
const tabs = computed(() => {
    if (props.files) {
        return props.files.map((file, index) => ({ value: String(index), label: file.filename, dot: dots[languageOf(file)] ?? 'bg-muted-foreground' }));
    }

    return hasManagers.value ? packageManagers.map((name) => ({ value: name as string, label: name, dot: '' })) : [];
});
const activeTab = computed({
    get: () => (props.files ? fileIndex.value : manager.value),
    set: (value) => {
        if (props.files) {
            fileIndex.value = value;
            expanded.value = false;
        } else {
            setManager(value as XPackageManager);
        }
    },
});

const file = computed<Partial<XCodeFile> & { code: string }>(() => {
    if (props.files) {
        return props.files[Number(fileIndex.value)] ?? props.files[0] ?? { code: '' };
    }

    return { code: hasManagers.value ? convertCommand(props.code, manager.value)! : props.code, filename: props.filename, lang: props.lang, highlight: props.highlight };
});
const language = computed(() => languageOf(file.value));
const title = computed(() => file.value.filename ?? (props.terminal ? 'Terminal' : 'Code'));

const lines = computed<XCodeLine[]>(() => (props.terminal ? terminalLines : props.diff ? diffLines : plainLines)(file.value.code));
const source = computed(() => lines.value.map((line) => line.text).join('\n'));
const marked = computed(() => parseLines(file.value.highlight));
const isLong = computed(() => props.collapse !== undefined && lines.value.length > props.collapse);
const shown = computed(() => (isLong.value && !expanded.value ? lines.value.slice(0, props.collapse) : lines.value));
const numbered = computed(() => props.lineNumbers && !props.terminal);
const count = (sign: XCodeLine['sign']) => lines.value.filter((line) => line.sign === sign).length;

// Pages send plain text, and the colours follow in the browser. Terminals never download the highlighter.
onMounted(() =>
    watch(
        [source, language],
        async ([code, lang], previous, onCleanup) => {
            let current = true;
            onCleanup(() => (current = false));
            // Lines that did not change keep their colours, so code does not flicker while it is being written.
            tokens.value = lang === previous?.[1] ? tokens.value : undefined;

            if (props.terminal || !lang) {
                return;
            }

            const next = await import('./highlight').then(({ highlightCode }) => highlightCode(code, lang)).catch(() => undefined);

            if (current) {
                tokens.value = next;
            }
        },
        { immediate: true },
    ),
);

onBeforeUnmount(() => clearTimeout(copiedTimer));

/** The colours of a line, unless its text has changed since. */
function tokensOf(line: XCodeLine, index: number): XCodeToken[] | undefined {
    const found = tokens.value?.[index];

    return found?.map((token) => token.content).join('') === line.text ? found : undefined;
}

function lineClass(line: XCodeLine, number: number): string {
    if (line.sign === '+') {
        return 'border-success-ink bg-success-ink/10';
    }

    if (line.sign === '−') {
        return 'border-destructive-ink bg-destructive-ink/10';
    }

    return marked.value.has(number) ? 'border-foreground bg-foreground/8' : 'border-transparent hover:bg-foreground/3';
}

async function copy(event: MouseEvent): Promise<void> {
    copied.value = await copyToClipboard(copyText(lines.value), event.currentTarget as HTMLElement);
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (copied.value = false), 1600);
}
</script>

<!-- "overflow-clip", because a column layout can squeeze a box with "overflow-hidden" and cut off its last lines. -->
<template>
    <TabsRoot v-model="activeTab" :class="cn('x-code @container relative min-w-0 overflow-clip rounded-card border border-border bg-card text-start text-card-foreground', scrollFocusClass, plain && 'overflow-visible rounded-none border-0 bg-transparent', props.class)">
        <div v-if="!plain" class="flex min-h-12 items-center gap-2 border-b border-border bg-muted/50 ps-4 pe-2">
            <span v-if="files" class="me-1 hidden shrink-0 gap-1.5 @md:flex" aria-hidden="true"><span v-for="dot in 3" :key="dot" class="size-2.5 rounded-pill bg-border" /></span>
            <XIcon name="terminal" v-else-if="terminal" class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />

            <TabsList v-if="tabs.length" :aria-label="files ? 'Files' : 'Package manager'" class="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]">
                <TabsTrigger
                    v-for="tab in tabs"
                    :key="tab.value"
                    :value="tab.value"
                    :class="
                        cn(
                            'inline-flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-[0.8125rem] font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground data-[state=active]:bg-foreground/10 data-[state=active]:text-foreground',
                            !files && 'font-mono',
                            focusClass,
                            'focus-visible:-outline-offset-2',
                        )
                    "
                >
                    <span v-if="tab.dot" :class="cn('size-2 rounded-[2px]', tab.dot)" aria-hidden="true" />
                    {{ tab.label }}
                </TabsTrigger>
            </TabsList>
            <span v-else :id="titleId" class="truncate text-[0.8125rem] font-medium">{{ title }}</span>

            <div class="ms-auto flex shrink-0 items-center gap-1.5">
                <span v-if="diff" class="flex gap-1.5 font-mono text-xs font-medium">
                    <span class="text-success-ink"><span class="sr-only">Lines added: </span>+{{ count('+') }}</span>
                    <span class="text-destructive-ink"><span class="sr-only">Lines removed: </span>−{{ count('−') }}</span>
                </span>
                <span v-if="!terminal && (language || diff)" class="hidden rounded-sm border border-border px-2 py-0.5 font-mono text-[0.6875rem] text-muted-foreground @sm:inline">{{ diff ? 'diff' : language }}</span>
                <button
                    type="button"
                    :aria-label="copied ? 'Copied' : 'Copy code'"
                    :class="cn('inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-md border border-border bg-card px-2 text-xs font-medium transition-colors hover:border-border-strong', focusClass, 'focus-visible:-outline-offset-2')"
                    @click="copy"
                >
                    <XIcon :icon="copied ? xIcons.check : xIcons.copy" :class="cn('size-3.5', copied && 'text-success-ink')" aria-hidden="true" />
                    <span :class="cn('@max-xs:hidden', copied && 'text-success-ink')">{{ copied ? 'Copied' : 'Copy' }}</span>
                </button>
                <span role="status" class="sr-only">{{ copied ? 'Copied' : '' }}</span>
            </div>
        </div>

        <!-- Focusable, so the arrow keys can scroll long lines. -->
        <component
            :is="(tabs.length ? TabsContent : 'div') as Component"
            :key="activeTab"
            v-bind="tabs.length ? { value: activeTab } : { role: 'group', tabindex: 0, ...(plain ? { 'aria-label': title } : { 'aria-labelledby': titleId }) }"
            dir="ltr"
            data-scroll
            class="overflow-x-auto outline-none"
        >
            <!-- Lines are joined by real line breaks, so selected code pastes correctly. -->
            <pre class="w-max min-w-full py-3.5 font-mono text-[0.8125rem] leading-[1.75]"><code><template v-for="(line, index) in shown" :key="index"><span :class="cn('inline-block min-h-[1lh] min-w-full border-s-[3px] pe-5 align-top', numbered ? 'ps-2' : 'ps-4', lineClass(line, index + 1))"><span v-if="numbered" class="me-4 inline-block w-8 text-end text-muted-foreground select-none" aria-hidden="true">{{ index + 1 }}</span><span v-if="diff || terminal" :class="cn('inline-block w-[2ch] select-none', line.sign === '+' ? 'text-success-ink' : line.sign === '−' ? 'text-destructive-ink' : 'text-muted-foreground')" aria-hidden="true">{{ line.sign }}</span><template v-if="tokensOf(line, index)"><span v-for="(token, part) in tokensOf(line, index)" :key="part" :style="{ color: token.color }">{{ token.content }}</span></template><span v-else :class="line.output && 'text-muted-foreground'">{{ line.text }}</span></span>{{ index < shown.length - 1 ? '\n' : '' }}</template></code></pre>
        </component>

        <div v-if="isLong" :class="cn('flex justify-center pb-4', !expanded && 'pointer-events-none absolute inset-x-0 bottom-0 items-end bg-linear-to-b from-transparent to-card to-70% pt-16')">
            <button type="button" :aria-expanded="expanded" :class="cn('pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-pill border border-border bg-card px-3.5 text-[0.8125rem] font-medium transition-colors hover:border-border-strong', focusClass)" @click="expanded = !expanded">
                {{ expanded ? 'Show less' : `Show all ${lines.length} lines` }}
                <XIcon name="chevronDown" :class="cn('size-3.5 transition-transform motion-reduce:transition-none', expanded && 'rotate-180')" aria-hidden="true" />
            </button>
        </div>
    </TabsRoot>
</template>
