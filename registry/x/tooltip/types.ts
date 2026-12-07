import type { injectTooltipRootContext } from 'reka-ui';
import type { HTMLAttributes, ShallowRef } from 'vue';

export type XTooltipSide = 'top' | 'right' | 'bottom' | 'left';

export type XTooltipOptions = {
    text: string;
    side?: XTooltipSide;
    /** Milliseconds before it opens on hover. */
    delay?: number;
    disabled?: boolean;
    class?: HTMLAttributes['class'];
};

/** An element with `v-tooltip` that asks for the bubble. */
export type XTooltipRequest = {
    id: number;
    element: HTMLElement;
    options: ShallowRef<XTooltipOptions>;
    /** Opened by keyboard focus, which never waits. */
    focus: boolean;
    root?: ReturnType<typeof injectTooltipRootContext>;
};
