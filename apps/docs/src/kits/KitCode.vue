<script setup lang="ts">
import { Check, Copy } from '@dunarc/icons';
import { focusClass } from '@/components/x/lib/control';
import { useCopied } from './copied';

const props = defineProps<{ code: string }>();

const { copied, copy } = useCopied();
</script>

<template>
    <div class="relative rounded-xl border border-border bg-card">
        <!-- Focusable, so the arrow keys can scroll long lines. -->
        <pre tabindex="0" :class="['overflow-x-auto rounded-xl py-3.5 ps-4.5 pe-14 font-mono text-[0.8125rem] leading-[1.75]', focusClass]"><code>{{ props.code }}</code></pre>
        <button type="button" :aria-label="copied ? 'Copied' : 'Copy'" :class="['absolute end-2 top-2 flex size-9 items-center justify-center rounded-md bg-card text-muted-foreground transition-colors hover:text-foreground', focusClass]" @click="copy(code, $event)">
            <component :is="copied ? Check : Copy" class="size-4" :stroke-width="1.5" />
        </button>
        <span role="status" class="sr-only">{{ copied ? 'Copied' : '' }}</span>
    </div>
</template>
