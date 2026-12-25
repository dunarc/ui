import { onBeforeUnmount, ref, type Ref } from 'vue';
import { copyToClipboard } from '@/components/x/code-block/clipboard';

/** Copies text, and says so for a moment. */
export function useCopied(): { copied: Ref<boolean>; copy: (text: string, event: MouseEvent) => Promise<void> } {
    const copied = ref(false);
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function copy(text: string, event: MouseEvent): Promise<void> {
        copied.value = await copyToClipboard(text, event.currentTarget as HTMLElement);
        clearTimeout(timer);
        timer = setTimeout(() => (copied.value = false), 1600);
    }

    onBeforeUnmount(() => clearTimeout(timer));

    return { copied, copy };
}
