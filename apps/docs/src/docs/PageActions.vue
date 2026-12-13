<script setup lang="ts">
import { ArrowLeft, ArrowRight, Check, ChevronDown, Close, Copy, FileText } from '@dunarc/icons';
import { computed, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XButtonGroup } from '@/components/x/button-group';
import { copyToClipboard } from '@/components/x/code-block/clipboard';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { vTooltip } from '@/components/x/tooltip';
import { ChatGptIcon, ClaudeIcon } from '../site/productIcons';
import { SITE } from '../site/links';
import { pageMenuOpen } from './tour';

type Page = { title: string; href: string };

const props = defineProps<{ /** Address of this page, such as /components/drawer. */ path: string; previous?: Page; next?: Page }>();

const file = `${props.path}.md`;
const question = encodeURIComponent(`Read ${SITE}${file} from the DunarcUI docs. I want to ask questions about it and use it in my Vue project.`);

const result = ref<'copied' | 'failed'>();
const label = computed(() => ({ copied: 'Copied', failed: 'Could not copy' })[result.value!] ?? 'Copy page');
const icon = computed(() => ({ copied: Check, failed: Close })[result.value!] ?? Copy);
let timer: number | undefined;

async function load(): Promise<string> {
    const response = await fetch(file);

    if (!response.ok) {
        throw new Error(`${file} is missing`);
    }

    return response.text();
}

/** Safari only copies during the click itself, so it gets the promise and not the text. */
async function copyText(button: HTMLElement): Promise<boolean> {
    const text = load();

    try {
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then((content) => new Blob([content], { type: 'text/plain' })) })]);

        return true;
    } catch {
        return text.then((content) => copyToClipboard(content, button)).catch(() => false);
    }
}

async function copy(event: MouseEvent): Promise<void> {
    result.value = (await copyText(event.currentTarget as HTMLElement)) ? 'copied' : 'failed';
    clearTimeout(timer);
    timer = window.setTimeout(() => (result.value = undefined), 2000);
}
</script>

<template>
    <div class="flex items-center gap-2">
        <XButtonGroup aria-label="This page as Markdown">
            <XButton size="xs" severity="secondary" data-tour="copy-page" @click="copy"><component :is="icon" class="size-4" :stroke-width="1.5" />{{ label }}</XButton>
            <XDropdownMenu v-model:open="pageMenuOpen">
                <template #trigger>
                    <XButton icon size="xs" severity="secondary" aria-label="More ways to use this page"><ChevronDown class="size-4" :stroke-width="1.5" /></XButton>
                </template>
                <XDropdownMenuItem external :icon="FileText" :href="file">View as Markdown</XDropdownMenuItem>
                <XDropdownMenuItem external :icon="ChatGptIcon" :href="`https://chatgpt.com/?q=${question}`">Open in ChatGPT</XDropdownMenuItem>
                <XDropdownMenuItem external :icon="ClaudeIcon" :href="`https://claude.ai/new?q=${question}`">Open in Claude</XDropdownMenuItem>
            </XDropdownMenu>
        </XButtonGroup>
        <span role="status" class="sr-only">{{ result && label }}</span>
        <span v-if="previous || next" class="flex gap-2" data-tour="page-arrows">
            <XButton v-if="previous" v-tooltip="previous.title" as-child icon size="xs" severity="secondary"><RouterLink rel="prev" :to="previous.href" :aria-label="`Previous page: ${previous.title}`"><ArrowLeft class="size-4" :stroke-width="1.5" /></RouterLink></XButton>
            <XButton v-if="next" v-tooltip="next.title" as-child icon size="xs" severity="secondary"><RouterLink rel="next" :to="next.href" :aria-label="`Next page: ${next.title}`"><ArrowRight class="size-4" :stroke-width="1.5" /></RouterLink></XButton>
        </span>
    </div>
</template>
