import { onBeforeUnmount, onMounted, readonly, ref, type Ref } from 'vue';

/** ⌘ on Apple devices, Ctrl elsewhere. */
export function useModifierKey(): Readonly<Ref<string>> {
    const key = ref('Ctrl');

    onMounted(() => {
        key.value = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl';
    });

    return readonly(key);
}

/** Runs on ⌘ or Ctrl with the key, anywhere on the page. */
export function useShortcut(key: () => string | false, run: () => void): void {
    function onKeydown(event: KeyboardEvent): void {
        const letter = key();

        if (letter && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === letter) {
            event.preventDefault();
            run();
        }
    }

    onMounted(() => window.addEventListener('keydown', onKeydown));
    onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
}
