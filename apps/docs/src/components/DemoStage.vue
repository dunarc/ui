<script setup lang="ts">
import { ConfigProvider } from 'reka-ui';
import { onMounted, onUnmounted, shallowRef } from 'vue';

defineProps<{ name?: string; /** For an example further down the page. */ small?: boolean }>();

/** Holds the demo's open panels at the end of the page, so their links are stopped too. */
const panels = shallowRef<HTMLElement>();

/** Links in a demo go nowhere. */
function stopLinks(event: MouseEvent): void {
    if ((event.target as Element).closest('a[href]:not([download], [target])')) {
        event.preventDefault();
    }
}

onMounted(() => {
    panels.value = document.createElement('div');
    panels.value.addEventListener('click', stopLinks, true);
    document.body.append(panels.value);
});

onUnmounted(() => panels.value?.remove());
</script>

<!-- Drawers, dialogs and menus open over the whole page, as they do in a real app. Only the sidebar, a page frame, is kept inside the box. A hover card starts at the top, with room to open below. -->
<template>
    <div
        :class="[
            'relative flex rounded-3xl border border-border bg-(--stage)',
            small ? 'min-h-44' : 'min-h-110',
            name === 'sidebar' && 'h-110 overflow-hidden contain-layout [&_.x-sidebar]:h-full [&_.x-sidebar]:min-h-0 [&_aside]:h-full',
            name === 'drawer' || name === 'sidebar' ? '*:w-full' : ['justify-center p-5 sm:p-8', name === 'hover-card' ? 'items-start' : 'items-center'],
        ]"
        @click.capture="stopLinks"
    >
        <ConfigProvider :teleport-to="panels"><slot /></ConfigProvider>
    </div>
</template>
