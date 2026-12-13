import { computed, onBeforeUnmount, onMounted, ref, shallowRef, toValue, type ComponentPublicInstance, type CSSProperties, type MaybeRefOrGetter, type Ref } from 'vue';

type Target = HTMLElement | ComponentPublicInstance | null | undefined;

export type XHighlightRect = { x: number; y: number; width: number; height: number };

function elementOf(target: Target): HTMLElement | null {
    const element = target && '$el' in target ? target.$el : target;

    return element instanceof HTMLElement ? element : null;
}

/** Where an item sits inside the container, ignoring transforms such as a pressed button's smaller scale. */
function rectWithin(item: HTMLElement, root: HTMLElement): XHighlightRect {
    let x = 0;
    let y = 0;
    let node: HTMLElement | null = item;

    while (node && node !== root) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
    }

    if (node !== root) {
        const box = item.getBoundingClientRect();
        const rootBox = root.getBoundingClientRect();

        x = box.left - rootBox.left - root.clientLeft + root.scrollLeft;
        y = box.top - rootBox.top - root.clientTop + root.scrollTop;
    }

    return { x, y, width: item.offsetWidth, height: item.offsetHeight };
}

/**
 * A background that glides to the chosen or hovered item, such as the active tab.
 * Put one element with `style` inside the container, and make the container `relative`.
 * `ready` turns on once the highlight sits under an item. Bind it as `data-highlight` on the container,
 * so items stop painting their own background, with a class such as `[[data-highlight]_&]:data-[state=active]:bg-transparent`.
 * A null selector turns the highlight off.
 */
export function useXHighlight(container: Ref<Target>, selector: MaybeRefOrGetter<string | null>) {
    const rect = ref<XHighlightRect>();
    const target = shallowRef<HTMLElement | null>(null);
    const ready = ref(false);
    const visible = ref(false);
    /** Off for a frame when the highlight jumps, such as on the first paint or when the page resizes. */
    const gliding = ref(false);

    let frame = 0;
    let mutations: MutationObserver | undefined;
    let resizes: ResizeObserver | undefined;

    function place(glide: boolean): void {
        const root = elementOf(container.value);
        const query = toValue(selector);
        const item = (query && root?.querySelector<HTMLElement>(query)) || null;

        if (!root || !item || item.offsetParent === null) {
            visible.value = false;
            ready.value = ready.value && Boolean(query);
            target.value = null;

            return;
        }

        const changed = item !== target.value;
        const next = rectWithin(item, root);
        const before = rect.value;
        const moved = !before || next.x !== before.x || next.y !== before.y || next.width !== before.width || next.height !== before.height;

        if (changed) {
            gliding.value = glide && visible.value;
        } else if (moved) {
            // The layout changed under the same item, so the highlight follows at once.
            gliding.value = false;
        }

        rect.value = next;
        visible.value = true;
        ready.value = true;

        if (changed) {
            resizes?.disconnect();
            resizes?.observe(root);
            resizes?.observe(item);
        }

        target.value = item;
    }

    function schedule(glide: boolean): void {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => place(glide));
    }

    onMounted(() => {
        const root = elementOf(container.value);

        if (!root) {
            return;
        }

        place(false);
        mutations = new MutationObserver(() => schedule(true));
        mutations.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-state', 'data-highlighted', 'aria-current', 'aria-pressed', 'aria-selected'] });
        resizes = new ResizeObserver(() => schedule(false));
        resizes.observe(root);
    });

    onBeforeUnmount(() => {
        cancelAnimationFrame(frame);
        mutations?.disconnect();
        resizes?.disconnect();
    });

    /** Position and size, for the highlight element. Overwrite parts of it for other shapes, such as an underline. */
    const style = computed<CSSProperties>(() => ({
        width: `${rect.value?.width ?? 0}px`,
        height: `${rect.value?.height ?? 0}px`,
        translate: `${rect.value?.x ?? 0}px ${rect.value?.y ?? 0}px`,
        opacity: visible.value ? 1 : 0,
        transitionDuration: gliding.value ? undefined : '0s, 0s, 0s, var(--x-motion-fade), 0s',
    }));

    return { rect, target, ready, visible, style, refresh: () => schedule(false) };
}

/** Classes for the highlight element. Its transitions follow the motion setting. */
export const highlightClass =
    'pointer-events-none absolute top-0 left-0 z-0 transition-[width,height,translate,opacity,background-color] duration-(--x-motion-spring-duration) ease-spring';
