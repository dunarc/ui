<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

/** One unbroken stroke from the top of a list of children, down to the current one, ending in a one-sided arrowhead. */
const props = defineProps<{ index: number }>();

const element = ref<SVGSVGElement>();
const middle = ref<number>();
let observer: ResizeObserver | undefined;

function measure(): void {
    const list = element.value?.parentElement;
    const item = list?.querySelectorAll(':scope > li')[props.index] as HTMLElement | undefined;
    const row = item?.firstElementChild as HTMLElement | null | undefined;

    middle.value = item && row ? item.offsetTop + row.offsetHeight / 2 : undefined;
}

onMounted(() => {
    measure();
    observer = new ResizeObserver(measure);
    observer.observe(element.value!.parentElement!);
});

onBeforeUnmount(() => observer?.disconnect());

watch(() => props.index, measure, { flush: 'post' });
</script>

<template>
    <svg ref="element" aria-hidden="true" class="pointer-events-none absolute top-0 left-0 z-1 size-px overflow-visible text-foreground" fill="none">
        <path
            v-if="middle !== undefined"
            :d="`M0.75 -4 V${middle - 8} Q0.75 ${middle} 8.75 ${middle} H13 L9.5 ${middle - 3.5}`"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
        />
    </svg>
</template>
