<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import { framePage } from './content';

defineProps<{ html: string; title: string }>();

const emit = defineEmits<{ broken: [message: string, line?: number] }>();

const frame = useTemplateRef<HTMLIFrameElement>('frame');
/** The page is added in the browser, so an early error is not missed. */
const ready = ref(false);

function listen(event: MessageEvent): void {
    if (frame.value && event.source === frame.value.contentWindow && typeof event.data?.xArtifactError === 'string') {
        emit('broken', event.data.xArtifactError, Number(event.data.line) || undefined);
    }
}

onMounted(() => {
    window.addEventListener('message', listen);
    ready.value = true;
});

onBeforeUnmount(() => window.removeEventListener('message', listen));
</script>

<!-- Without allow-same-origin, scripts in the page can't reach your site, its cookies or the person's account. -->
<template>
    <iframe v-if="ready" ref="frame" :title="title" :srcdoc="framePage(html)" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" class="size-full border-0 bg-white" />
</template>
