import { computed, onBeforeUnmount, onMounted, ref, shallowReactive, watch } from 'vue';
import type { Ref } from 'vue';

type Layer = { side: () => string };

/** Every open drawer, the newest last. Each side of the screen is a stack of its own. */
const layers = shallowReactive<Layer[]>([]);

/** How many drawers are in front of this one, and whether it opened over another. */
export function useDrawerStack(open: Ref<boolean>, side: () => string) {
    const layer: Layer = { side };
    const index = computed(() => layers.indexOf(layer));
    const others = (from: number, to?: number) => layers.slice(from, to).filter((other) => other.side() === side()).length;
    const above = computed(() => (index.value < 0 ? 0 : others(index.value + 1)));
    const nested = ref(false);

    function remove(): void {
        if (index.value >= 0) {
            layers.splice(index.value, 1);
        }
    }

    onMounted(() => {
        watch(open, (isOpen) => (isOpen ? layers.push(layer) : remove()), { immediate: true, flush: 'sync' });

        // Kept while it closes, so its backdrop does not flash.
        watch(() => (index.value < 0 ? nested.value : others(0, index.value) > 0), (value) => (nested.value = value), { immediate: true, flush: 'sync' });
    });

    onBeforeUnmount(remove);

    return { above, nested };
}
