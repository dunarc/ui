import { createApp, h, shallowRef } from 'vue';
import type { Directive, DirectiveBinding, ShallowRef } from 'vue';
import { xConfig } from '@/components/x/config';
import type { XTooltipOptions, XTooltipRequest, XTooltipSide } from './types';
import XTooltipHost from './XTooltipHost.vue';

export type XTooltipValue = string | XTooltipOptions | null | undefined;

type Binding = DirectiveBinding<XTooltipValue, XTooltipSide>;

const sides = ['top', 'right', 'bottom', 'left'] as const;
const elements = new WeakMap<EventTarget, ShallowRef<XTooltipOptions>>();
const hovered = new WeakSet<EventTarget>();
const request = shallowRef<XTooltipRequest>();
let started = false;
let count = 0;

function read({ value, modifiers }: Binding): XTooltipOptions {
    const side = sides.find((name) => modifiers[name]);

    return { ...xConfig.components.tooltip, ...(side && { side }), ...(typeof value === 'object' && value ? value : { text: value ?? '' }) };
}

const isOff = (options: XTooltipOptions) => !options.text || options.disabled;

function open(element: HTMLElement, focus: boolean): void {
    const options = elements.get(element);
    const isOpen = request.value?.element === element && request.value.root?.open.value;

    if (!options || isOff(options.value) || isOpen) {
        return;
    }

    request.value = { id: ++count, element, options, focus };

    if (!started) {
        started = true;

        // Its own app, with its own ids, so nothing has to be added to the layout.
        const app = createApp(() => h(XTooltipHost, { request: request.value }));
        app.config.idPrefix = 'x-tooltip';
        app.mount(document.createElement('div'));
    }
}

function close({ currentTarget }: Event): void {
    if (request.value?.element === currentTarget) {
        request.value?.root?.onClose();
    }
}

const listeners: Record<string, (event: Event) => void> = {
    // Not "pointerenter", so a page that scrolls under a still pointer opens nothing.
    pointermove(event) {
        const element = event.currentTarget as HTMLElement;

        // Phones cannot hover.
        if ((event as PointerEvent).pointerType !== 'touch' && !hovered.has(element)) {
            hovered.add(element);
            open(element, false);
        }
    },
    pointerleave({ currentTarget }) {
        hovered.delete(currentTarget!);

        if (request.value?.element === currentTarget) {
            request.value?.root?.onTriggerLeave();
        }
    },
    // Only for the keyboard. A dialog that closes and gives the focus back opens nothing.
    focusin(event) {
        if ((event.target as Element).matches(':focus-visible')) {
            open(event.currentTarget as HTMLElement, true);
        }
    },
    focusout: close,
    pointerdown: close,
    click: close,
};

/** `v-tooltip="'Copy link'"`, or `v-tooltip.bottom` for another side. */
export const vTooltip: Directive<HTMLElement, XTooltipValue, XTooltipSide> = {
    mounted(element, binding) {
        elements.set(element, shallowRef(read(binding)));
        // Reka's name for elements with a tooltip. It closes a bubble that covers the next one.
        element.setAttribute('data-grace-area-trigger', '');
        Object.entries(listeners).forEach(([name, listener]) => element.addEventListener(name, listener));
    },
    updated(element, binding) {
        const options = elements.get(element)!;
        const next = read(binding);

        if (!isOff(next)) {
            options.value = next;
        } else if (!isOff(options.value)) {
            // The old text stays while the bubble fades out.
            options.value = { ...options.value, disabled: true };

            if (request.value?.element === element) {
                request.value.root?.onClose();
            }
        }
    },
    beforeUnmount(element) {
        Object.entries(listeners).forEach(([name, listener]) => element.removeEventListener(name, listener));

        if (request.value?.element === element) {
            request.value = undefined;
        }
    },
};
