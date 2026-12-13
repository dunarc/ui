import { onBeforeUnmount, ref, watch, type Ref } from 'vue';

type Target = { take: (files: File[]) => void; over: Ref<boolean> };

/** The page and an open chooser both listen. Only the one opened last takes the files. */
const stack: Target[] = [];
let depth = 0;

const hasFiles = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes('Files');
const top = () => stack.at(-1);

function onEnter(event: DragEvent): void {
    if (hasFiles(event) && top()) {
        event.preventDefault();
        depth += 1;
        top()!.over.value = true;
    }
}

function onOver(event: DragEvent): void {
    if (hasFiles(event) && top()) {
        event.preventDefault();
        event.dataTransfer!.dropEffect = 'copy';
    }
}

function onLeave(event: DragEvent): void {
    if (hasFiles(event) && top()) {
        depth = Math.max(0, depth - 1);

        if (!depth) {
            top()!.over.value = false;
        }
    }
}

function onDrop(event: DragEvent): void {
    const target = top();

    if (!hasFiles(event) || !target) {
        return;
    }

    event.preventDefault();
    depth = 0;
    target.over.value = false;

    target.take(Array.from(event.dataTransfer?.files ?? []));
}

const events = { dragenter: onEnter, dragover: onOver, dragleave: onLeave, drop: onDrop } as const;

function listen(on: boolean): void {
    for (const [name, handler] of Object.entries(events)) {
        if (on) {
            window.addEventListener(name, handler as EventListener);
        } else {
            window.removeEventListener(name, handler as EventListener);
        }
    }
}

/** Files dropped anywhere in the window, while `enabled` is on. `over` is true while files are dragged over it. */
export function useWindowDrop(enabled: Ref<boolean>, take: (files: File[]) => void): Ref<boolean> {
    const over = ref(false);
    const target: Target = { take, over };

    function remove(): void {
        const index = stack.indexOf(target);

        if (index >= 0) {
            stack.splice(index, 1);
            over.value = false;

            if (!stack.length) {
                listen(false);
            }
        }
    }

    watch(
        enabled,
        (on) => {
            if (typeof window === 'undefined') {
                return;
            }

            if (on && !stack.includes(target)) {
                if (!stack.length) {
                    listen(true);
                }

                stack.push(target);
            } else if (!on) {
                remove();
            }
        },
        { immediate: true },
    );

    onBeforeUnmount(remove);

    return over;
}
