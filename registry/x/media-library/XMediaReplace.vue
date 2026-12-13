<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { cn } from '@/components/x/lib/utils';
import type { xMediaLabels } from './labels';
import { mediaKind } from './media';
import type { XMediaFile } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    file: XMediaFile;
    labels: typeof xMediaLabels;
    /** Sends the new file. The dialog waits for it, and stays open if it fails. */
    save: (file: File) => Promise<void>;
}>();

const input = ref<HTMLInputElement>();
const over = ref(false);
const busy = ref(false);
const error = ref('');

/** The file chooser only offers the same kind of file. */
const accept = computed(() => ({ image: 'image/*', video: 'video/*', audio: 'audio/*', pdf: '.pdf' } as Record<string, string>)[mediaKind(props.file)]);

watch(open, () => (error.value = ''));

async function take(files: FileList | null | undefined): Promise<void> {
    const next = files?.[0];

    if (!next) {
        return;
    }

    if (mediaKind(next) !== mediaKind(props.file)) {
        error.value = props.labels.wrongKind;

        return;
    }

    busy.value = true;
    error.value = '';

    try {
        await props.save(next);
        open.value = false;
    } catch {
        error.value = props.labels.failed;
    } finally {
        busy.value = false;
    }
}

function onDrop(event: DragEvent): void {
    over.value = false;
    void take(event.dataTransfer?.files);
}
</script>

<template>
    <XDialog v-model:open="open" :title="labels.replaceTitle(file.name)" :description="labels.replaceText" size="sm" :persistent="busy">
        <div
            :class="cn('flex flex-col items-center gap-2 rounded-xl border border-dashed border-border-strong p-6 text-center transition-colors', over && 'border-primary bg-muted/60')"
            @dragover.prevent.stop="over = true"
            @dragleave="over = false"
            @drop.prevent.stop="onDrop"
        >
            <XIcon tone name="upload" class="size-6 text-muted-foreground" />
            <span class="text-sm">{{ labels.replaceDrop }}</span>
            <XButton size="sm" severity="neutral" scheme="outline" :loading="busy" @click="input?.click()">{{ labels.chooseFile }}</XButton>
            <input ref="input" type="file" class="sr-only" tabindex="-1" aria-hidden="true" :accept="accept" @change="take(($event.target as HTMLInputElement).files)" />
        </div>
        <p :class="cn('mt-3 text-xs', error ? 'text-destructive-ink' : 'text-muted-foreground')" role="status">{{ error || labels.sameKind }}</p>
    </XDialog>
</template>
