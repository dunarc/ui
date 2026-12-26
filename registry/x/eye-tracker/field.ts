import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

export interface XWatchedField {
    /** The field that has the keyboard. */
    field: Ref<HTMLInputElement | HTMLTextAreaElement | undefined>;
    /** It holds a password. */
    secret: Ref<boolean>;
    /** The password can be read, because someone pressed Show. */
    shown: Ref<boolean>;
}

const wordTypes = ['text', 'email', 'search', 'tel', 'url', 'number', 'password'];

function wordField(target: EventTarget | null): HTMLInputElement | HTMLTextAreaElement | undefined {
    if (target instanceof HTMLTextAreaElement) {
        return target;
    }

    return target instanceof HTMLInputElement && wordTypes.includes(target.type) ? target : undefined;
}

/** Knows which field on the page someone is typing in, and whether it is a password. */
export function useWatchedField(enabled: () => boolean, changed: () => void): XWatchedField {
    const field = ref<HTMLInputElement | HTMLTextAreaElement>();
    const secret = ref(false);
    const shown = ref(false);
    let types: MutationObserver | undefined;

    function read(): void {
        shown.value = secret.value && field.value?.type !== 'password';
        changed();
    }

    function focusCame(event: FocusEvent): void {
        const next = enabled() ? wordField(event.target) : undefined;

        // The Show button beside a password is part of the field.
        if (!next && secret.value && field.value?.parentElement?.contains(event.target as Node)) {
            return;
        }

        types?.disconnect();
        field.value = next;
        secret.value = next !== undefined && (next.type === 'password' || next.autocomplete.includes('password'));
        read();

        if (next && secret.value) {
            types = new MutationObserver(read);
            types.observe(next, { attributes: true, attributeFilter: ['type'] });
        }
    }

    function focusLeft(event: FocusEvent): void {
        // The next focusin says where it went. With nowhere to go, nobody is typing.
        if (!event.relatedTarget) {
            types?.disconnect();
            field.value = undefined;
            secret.value = false;
            read();
        }
    }

    onMounted(() => {
        document.addEventListener('focusin', focusCame);
        document.addEventListener('focusout', focusLeft);
        document.addEventListener('input', changed);
    });

    onBeforeUnmount(() => {
        types?.disconnect();
        document.removeEventListener('focusin', focusCame);
        document.removeEventListener('focusout', focusLeft);
        document.removeEventListener('input', changed);
    });

    return { field, secret, shown } as XWatchedField;
}

/** Where the typing is on the screen: the caret, or the end of the text in fields that keep the caret to themselves. */
export function caretPoint(field: HTMLInputElement | HTMLTextAreaElement): { x: number; y: number } {
    const box = field.getBoundingClientRect();
    const style = getComputedStyle(field);
    const start = Number.parseFloat(style.paddingInlineStart) || 0;

    const ruler = document.createElement('canvas').getContext('2d');

    if (!ruler || field instanceof HTMLTextAreaElement) {
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    }

    ruler.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

    const words = field.value.slice(0, field.selectionEnd ?? undefined);
    const along = Math.min(box.width - start, start + ruler.measureText(words).width - field.scrollLeft);

    return { x: style.direction === 'rtl' ? box.right - along : box.left + along, y: box.top + box.height / 2 };
}
