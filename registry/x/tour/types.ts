import type { xTourLabels } from './labels';

/** An element, a selector such as '#new-invoice', or a function that returns one, such as () => search.value. */
export type XTourTarget = string | Element | (() => Element | null | undefined);

export type XTourPlacement = 'top' | 'bottom' | 'left' | 'right' | 'auto';

export type XTourProgress = 'text' | 'dots' | 'bar';

/** A clip for a step: one address, or several in the order the browser should try them, such as AV1 and then H.264. */
export type XTourVideo = string | { src: string; type?: string }[];

export type XTourStep = {
    /** Names the step for its own slot, #step-<id>. */
    id?: string;
    /** What the step points at. Without it the step shows in the middle of the screen, like a small dialog. */
    target?: XTourTarget;
    title: string;
    text?: string;
    /** Where the card sits beside the element. auto picks the side with the most room. */
    placement?: XTourPlacement;
    /** A picture above the title. */
    image?: string | { src: string; alt?: string };
    /** A short silent clip above the title. It plays muted and on a loop, and only its poster shows with reduced motion. */
    video?: XTourVideo;
    /** The picture shown before the clip plays, and in place of it with reduced motion. */
    poster?: string;
    /** The address the step lives on. The tour goes there first. */
    page?: string;
    /** The element can be used during the step. */
    interactive?: boolean;
    /** Waits for a click on the element, then moves on. The element can be used, and Next is hidden. */
    advanceOn?: 'click';
    /** Runs before the step shows, such as to open a menu. The tour waits for it. */
    before?: () => unknown;
    /** Runs when the tour leaves the step, such as to close that menu again. */
    after?: () => unknown;
    /** Space around the element inside the cutout, in pixels. */
    padding?: number;
    /** Corner of the cutout, in pixels. It follows the element's own corners by default. */
    radius?: number;
    /** Width of this step's card: pixels, or any CSS width such as '36rem'. Phones always dock the card across the screen. */
    width?: number | string;
};

export type XTourLabels = Partial<typeof xTourLabels>;

/** What the #step slot receives. */
export type XTourSlotProps = { step: XTourStep; index: number; total: number; next: () => void; back: () => void; stop: () => void };

export type XTourHintPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
