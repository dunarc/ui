<script setup lang="ts">
import { Check, Copy, FolderOpen, Lock, Redo2, Shuffle, Undo2 } from '@lucide/vue';
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui';
import { onBeforeUnmount, reactive, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { copyToClipboard } from '@/components/x/code-block/clipboard';
import { XDialog } from '@/components/x/dialog';
import { XInput } from '@/components/x/input';
import { focusClass, menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { useMediaQuery } from '@/components/x/lib/media';
import { decodePreset, type Design } from '../../../../packages/cli/src/preset';
import SiteGlow from '../site/SiteGlow.vue';
import { groups, shown, shuffled, titles, type Setting } from './design';
import DesignMenu from './DesignMenu.vue';
import DesignVisual from './DesignVisual.vue';
import { loadAllFonts } from './fonts';

const design = defineModel<Design>({ required: true });
const props = defineProps<{ code: string; canUndo: boolean; canRedo: boolean }>();
defineEmits<{ undo: []; redo: []; create: [] }>();

const isPhone = useMediaQuery('(width < 48rem)');
const locked = reactive(new Set<Setting>());

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

const opening = ref(false);
const typed = ref('');
const problem = ref('');

const partClass = ['border border-foreground/7 bg-card/80 transition-colors', focusClass];
const actionClass = ['flex h-10 items-center gap-2 rounded-[0.875rem] text-sm font-medium hover:border-border-strong max-md:h-11', partClass];
const iconClass = ['flex size-8.5 items-center justify-center rounded-[0.625rem] transition-colors hover:bg-foreground/6 disabled:pointer-events-none disabled:opacity-40', focusClass];

function toggleLock(setting: Setting): void {
    if (!locked.delete(setting)) {
        locked.add(setting);
    }
}

/** What the small picture shows when a setting follows another one. */
function visual(setting: Setting): string | number {
    if (setting === 'headingFont') {
        return design.value.headingFont ?? design.value.font;
    }

    return (setting === 'chart' ? (design.value.chart ?? design.value.primary) : design.value[setting]) ?? '';
}

async function copyCode(event: MouseEvent): Promise<void> {
    copied.value = await copyToClipboard(`--preset ${props.code}`, event.currentTarget as HTMLElement);
    clearTimeout(timer);
    timer = setTimeout(() => (copied.value = false), 1600);
}

/** Takes a code, the copied "--preset" text, a whole command or a link. */
function openPreset(): void {
    const found = typed.value.split(/[\s=&]+/).map((word) => decodePreset(word)).find(Boolean);

    if (!found) {
        problem.value = 'This is not a preset code. Copy it again and paste all of it.';

        return;
    }

    design.value = found;
    opening.value = false;
}

function startOpening(): void {
    typed.value = '';
    problem.value = '';
    opening.value = true;
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <aside aria-label="Design settings" class="relative isolate flex shrink-0 flex-col gap-2 overflow-hidden rounded-[1.75rem] border border-foreground/10 bg-card/50 p-2 md:w-63">
        <SiteGlow class="inset-0 opacity-60 dark:opacity-100" :blur="38" :bands="[{ left: -30, width: 90, opacity: 0.22 }, { left: 45, width: 80, opacity: 0.18 }]" />

        <h1 class="sr-only md:hidden">Your design</h1>
        <div class="hidden h-10 shrink-0 items-center ps-3 pe-1 md:flex">
            <h1 class="flex-1 text-sm font-semibold">Your design</h1>
            <button type="button" aria-label="Undo" :disabled="!canUndo" :class="iconClass" @click="$emit('undo')"><Undo2 class="size-4" :stroke-width="1.5" /></button>
            <button type="button" aria-label="Redo" :disabled="!canRedo" :class="iconClass" @click="$emit('redo')"><Redo2 class="size-4" :stroke-width="1.5" /></button>
        </div>

        <!-- One column of cards. On phones, one line of rows that moves sideways. -->
        <div class="flex min-h-0 flex-1 scrollbar-none gap-1.5 overflow-auto rounded-[1.25rem] max-md:flex-none md:flex-col md:gap-2">
            <div v-for="group in groups" :key="group[0]" class="shrink-0 rounded-[1.25rem] border border-foreground/7 bg-card/80 max-md:contents md:divide-y md:divide-foreground/7 md:overflow-hidden">
                <div v-for="setting in group" :key="setting" class="group relative flex h-13 shrink-0 items-center transition-colors hover:bg-foreground/5 has-data-[state=open]:bg-foreground/5 max-md:h-14 max-md:w-38 max-md:rounded-[1.125rem] max-md:border max-md:border-foreground/7 max-md:bg-card/80">
                    <PopoverRoot @update:open="$event && titles[setting].endsWith('font') && loadAllFonts()">
                        <PopoverTrigger :class="cn('flex h-full min-w-0 flex-1 items-center gap-2 rounded-[1.125rem] px-3.5 text-start', focusClass, 'focus-visible:-outline-offset-3')">
                            <span class="flex min-w-0 flex-1 flex-col leading-tight">
                                <span class="text-xs text-muted-foreground">{{ titles[setting] }}</span>
                                <span class="truncate text-sm font-medium">{{ shown(design, setting) }}</span>
                            </span>
                            <DesignVisual :setting="setting" :value="visual(setting)" :brand="design.primary" :radius="design.radius" />
                        </PopoverTrigger>
                        <PopoverPortal>
                            <PopoverContent
                                :side="isPhone ? 'top' : 'right'"
                                :align="isPhone ? 'center' : 'start'"
                                :side-offset="isPhone ? 14 : 16"
                                :collision-padding="10"
                                :aria-label="titles[setting]"
                                :class="['site-menu flex max-h-[min(var(--reka-popover-content-available-height),34rem)] w-67 flex-col overflow-y-auto p-1.5 max-md:max-h-[50dvh] max-md:w-[calc(100vw-1.25rem)]', menuClass, 'rounded-[1.25rem]']"
                            >
                                <DesignMenu v-model="design" :setting="setting" />
                            </PopoverContent>
                        </PopoverPortal>
                    </PopoverRoot>
                    <button type="button" :aria-label="`Keep ${titles[setting].toLowerCase()} when shuffling`" :aria-pressed="locked.has(setting)" :class="['absolute end-10 hidden size-7 items-center justify-center rounded-md opacity-0 transition-opacity group-hover:opacity-60 hover:opacity-100! focus-visible:opacity-100 aria-pressed:opacity-100! md:flex', focusClass]" @click="toggleLock(setting)"><Lock class="size-3.5" :stroke-width="1.5" /></button>
                </div>
            </div>
        </div>

        <div class="flex shrink-0 gap-1.5 md:flex-col">
            <button type="button" :class="[actionClass, 'justify-between px-3 font-mono text-[0.8125rem] font-normal md:ps-3.5']" @click="copyCode">
                <span class="truncate"><span class="sr-only">Copy </span><span class="max-md:hidden">--preset </span>{{ code }}</span><component :is="copied ? Check : Copy" class="size-3.75 shrink-0" :stroke-width="1.5" aria-hidden="true" />
            </button>
            <div class="flex gap-1.5 md:*:flex-1">
                <button type="button" aria-label="Open a preset" :class="[actionClass, 'justify-center max-md:w-11']" @click="startOpening"><FolderOpen class="size-4" :stroke-width="1.5" aria-hidden="true" /><span class="max-md:hidden">Open</span></button>
                <button type="button" aria-label="Shuffle" :class="[actionClass, 'justify-center max-md:w-11']" @click="design = shuffled(design, locked)"><Shuffle class="size-4" :stroke-width="1.5" aria-hidden="true" /><span class="max-md:hidden">Shuffle</span></button>
            </div>
            <XButton class="h-11 flex-1 rounded-[0.875rem] px-4 md:flex-none" aria-label="Create project" @click="$emit('create')"><span>Create<span class="max-md:hidden"> project</span></span></XButton>
        </div>
        <span role="status" class="sr-only">{{ copied ? 'Copied' : '' }}</span>

        <XDialog v-model:open="opening" size="sm" title="Open a preset" description="Paste a preset code to see its design.">
            <form class="flex flex-col gap-4" @submit.prevent="openPreset">
                <XInput v-model="typed" label="Preset code" autocomplete="off" spellcheck="false" :placeholder="code" :error="problem" class="font-mono" @input="problem = ''" />
                <XButton type="submit" block>Open</XButton>
            </form>
        </XDialog>
    </aside>
</template>
