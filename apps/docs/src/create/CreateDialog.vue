<script setup lang="ts">
import { Check, Copy } from '@dunarc/icons';
import { computed, onBeforeUnmount, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { copyToClipboard } from '@/components/x/code-block/clipboard';
import { XDialog } from '@/components/x/dialog';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XSwitch } from '@/components/x/switch';
import type { Design } from '../../../../packages/cli/src/preset';
import type { Template } from '../../../../packages/cli/src/create';
import type { Indent } from '../../../../packages/cli/src/indent';
import { frameworks } from '../docs/start';
import FrameworkTiles from '../site/FrameworkTiles.vue';
import SiteGlow from '../site/SiteGlow.vue';
import { indentChoices, managers, projectCommands, projectPrompt, shown, type Manager } from './design';

const open = defineModel<boolean>('open', { required: true });
const props = defineProps<{ design: Design }>();

const isNew = ref(true);
const template = ref<Template>('laravel');
const all = ref(false);
const indent = ref<Indent>(4);
const tab = ref<Manager | 'prompt'>('npm');

const kinds = [
    { value: true, label: 'New project' },
    { value: false, label: 'Existing project' },
];
const tabs = [...managers.map((value) => ({ value, label: value as string })), { value: 'prompt' as const, label: 'AI prompt' }];

const project = computed(() => ({ isNew: isNew.value, template: template.value, all: all.value, indent: indent.value }));
const lines = computed(() => (tab.value === 'prompt' ? [projectPrompt(props.design, project.value)] : projectCommands(props.design, project.value, tab.value)));

const tabClass = cn('rounded-[0.6875rem] font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground', focusClass, 'focus-visible:-outline-offset-2');

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy(event: MouseEvent): Promise<void> {
    copied.value = await copyToClipboard(lines.value.join('\n'), event.currentTarget as HTMLElement);
    clearTimeout(timer);
    timer = setTimeout(() => (copied.value = false), 1600);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <!-- On phones it sits at the bottom, like a sheet. -->
    <XDialog
        v-model:open="open"
        title="Create project"
        :description="`${shown(design, 'style')} style, ${shown(design, 'primary')} color, ${shown(design, 'font')} font`"
        class="isolate max-w-140 max-sm:top-auto max-sm:bottom-0 max-sm:w-full max-sm:max-w-none max-sm:translate-y-0 max-sm:rounded-b-none"
    >
        <div class="flex flex-col gap-5 pt-6">
            <SiteGlow class="inset-x-0 top-0 h-24 rounded-t-card border-b border-border opacity-60 dark:opacity-100" :blur="38" :bands="[{ left: -10, width: 45, opacity: 0.22 }, { left: 38, width: 30, opacity: 0.12 }, { left: 66, width: 46, opacity: 0.24 }]" />

            <div role="group" aria-label="Kind of project" class="flex gap-1">
                <button v-for="kind in kinds" :key="kind.label" type="button" :aria-pressed="isNew === kind.value" :class="['h-9 px-3.5 text-sm', tabClass]" @click="isNew = kind.value">{{ kind.label }}</button>
            </div>
            <div v-if="isNew" class="flex flex-col gap-3">
                <FrameworkTiles v-model="template" class="*:h-24 max-sm:*:h-20 max-sm:*:gap-2" />
                <p class="text-sm text-muted-foreground">{{ frameworks[template].about }}</p>
                <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span id="create-indent" class="text-sm font-medium">Indentation</span>
                    <div role="group" aria-labelledby="create-indent" class="flex gap-0.5 rounded-[0.8125rem] border border-border p-0.5">
                        <button v-for="choice in indentChoices" :key="choice.value" type="button" :aria-pressed="indent === choice.value" :class="['h-8 px-3 text-[0.8125rem]', tabClass]" @click="indent = choice.value">{{ choice.label }}</button>
                    </div>
                </div>
            </div>
            <p v-else class="text-sm text-muted-foreground">Run this in the main folder of a Laravel, Vite, Nuxt or Astro project that has Vue 3 and Tailwind 4. The command finds out which one it is.</p>
            <XSwitch v-model="all" reverse label="Add every component" hint="Leave this off to add them one at a time." />

            <div class="overflow-hidden rounded-[1.125rem] border border-border">
                <div role="group" aria-label="How to run it" class="flex scrollbar-none gap-0.5 overflow-x-auto border-b border-border p-1.5">
                    <button v-for="item in tabs" :key="item.value" type="button" :aria-pressed="tab === item.value" :class="['h-8 px-3 text-[0.8125rem]', tabClass]" @click="tab = item.value">{{ item.label }}</button>
                </div>
                <!-- A command breaks between its settings, never inside one. -->
                <div class="flex min-h-17 flex-col px-4.5 py-4 font-mono text-[0.8125rem] leading-relaxed">
                    <p v-for="line in lines" :key="line"><template v-for="(word, index) in line.split(' ')" :key="index">{{ index ? ' ' : '' }}<span class="inline-block max-w-full wrap-anywhere">{{ word }}</span></template></p>
                </div>
            </div>
            <XButton block @click="copy"><template #leading><component :is="copied ? Check : Copy" class="size-4" :stroke-width="1.5" /></template>{{ copied ? 'Copied' : tab === 'prompt' ? 'Copy prompt' : 'Copy command' }}</XButton>
            <span role="status" class="sr-only">{{ copied ? 'Copied' : '' }}</span>
        </div>
    </XDialog>
</template>
