import { onMounted, readonly, ref, toValue, watchEffect, type MaybeRefOrGetter, type Ref } from 'vue';

/** False on the server and until mounted, so server-rendered pages hydrate cleanly. */
export function useMediaQuery(query: MaybeRefOrGetter<string>): Readonly<Ref<boolean>> {
    const matches = ref(false);

    onMounted(() =>
        watchEffect((onCleanup) => {
            const list = window.matchMedia(toValue(query));
            const update = () => {
                matches.value = list.matches;
            };

            update();
            list.addEventListener('change', update);
            onCleanup(() => list.removeEventListener('change', update));
        }),
    );

    return readonly(matches);
}
