<script setup lang="ts">
import { Check, Copy } from '@dunarc/icons';
import { onBeforeUnmount, ref } from 'vue';
import { copyToClipboard } from '@/components/x/code-block/clipboard';
import { focusClass } from '@/components/x/lib/control';

const props = defineProps<{ command: string; /** A sentence for an AI tool, not a command. */ prompt?: boolean }>();

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy(event: MouseEvent): Promise<void> {
    copied.value = await copyToClipboard(props.command, event.currentTarget as HTMLElement);
    clearTimeout(timer);
    timer = setTimeout(() => (copied.value = false), 1600);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <div class="inline-flex min-h-12 max-w-full items-center gap-3.5 rounded-lg border border-border bg-card py-1 ps-4.5 pe-1.5 font-mono text-sm">
        <span v-if="!prompt" class="text-muted-foreground select-none" aria-hidden="true">$</span>
        <!-- A long command breaks between its settings, never inside one. -->
        <span class="flex-1 py-1.5 text-start wrap-anywhere"><template v-for="(part, index) in command.split(/ (?=--)/)" :key="index">{{ index ? ' ' : '' }}<span :class="index > 0 && 'whitespace-nowrap'">{{ part }}</span></template></span>
        <button type="button" :aria-label="copied ? 'Copied' : prompt ? 'Copy prompt' : 'Copy command'" :class="['flex size-10 shrink-0 items-center justify-center rounded-md bg-muted transition-colors hover:bg-border', focusClass]" @click="copy">
            <component :is="copied ? Check : Copy" :class="['size-4', copied && 'text-success-ink']" :stroke-width="1.5" aria-hidden="true" />
        </button>
        <span role="status" class="sr-only">{{ copied ? 'Copied' : '' }}</span>
    </div>
</template>
