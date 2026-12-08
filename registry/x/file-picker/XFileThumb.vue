<script setup lang="ts">
import { Check, File as FileIcon, FileText, FileWarning, Image } from '@lucide/vue';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { XLoader } from '@/components/x/loaders';

const props = defineProps<{ name: string; /** Photos show themselves. */ file?: File; src?: string | null; state?: 'ready' | 'busy' | 'done' | 'failed' }>();

const preview = ref<string>();
const broken = ref(false);

const picture = computed(() => (broken.value ? undefined : (preview.value ?? props.src)));
const icon = computed(() => {
    if (props.state === 'failed') {
        return FileWarning;
    }

    if (/\.(jpe?g|png|webp|gif|avif|heic|svg)$/i.test(props.name)) {
        return Image;
    }

    return /\.(pdf|docx?|txt|md)$/i.test(props.name) ? FileText : FileIcon;
});

onMounted(() => {
    if (props.file?.type.startsWith('image/')) {
        // Missing in jsdom, where tests run.
        preview.value = URL.createObjectURL?.(props.file);
    }
});

onBeforeUnmount(() => preview.value && URL.revokeObjectURL(preview.value));
</script>

<template>
    <span :class="cn('relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground', state === 'failed' && 'bg-destructive-ink/10 text-destructive-ink')" aria-hidden="true">
        <img v-if="picture" :src="picture" alt="" class="size-full object-cover" @error="broken = true" />
        <span v-if="state === 'busy' || state === 'done'" :class="cn('flex items-center justify-center', picture && 'absolute inset-0 bg-background/70 text-foreground')">
            <XLoader v-if="state === 'busy'" variant="ring" size="sm" />
            <Check v-else class="size-4 text-success-ink" :stroke-width="2" />
        </span>
        <component :is="icon" v-else-if="!picture" class="size-4" :stroke-width="1.5" />
    </span>
</template>
