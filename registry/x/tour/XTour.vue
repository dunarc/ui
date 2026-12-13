<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, useSlots, useTemplateRef, watch } from 'vue';
import { xConfig } from '@/components/x/config';
import { motionOf, motionTime } from '@/components/x/lib/motion';
import { xTourLabels } from './labels';
import { between, holeOf, placeCard, waitForTarget, type Box, type Placed } from './place';
import { endTour, isShowing, registerTour, setStep, start, useXTour } from './state';
import type { XTourLabels, XTourProgress, XTourSlotProps, XTourStep } from './types';
import XTourCard from './XTourCard.vue';
import XTourSpotlight from './XTourSpotlight.vue';

const props = withDefaults(
    defineProps<{
        /** Names the tour for useXTour().start(id). */
        id: string;
        steps: XTourStep[];
        /** Remembers in localStorage that it was seen, so start() does nothing the next time. useXTour().reset(id) forgets it. */
        once?: boolean;
        /** 'dim' darkens the page round the element. 'none' only draws a ring and leaves the page usable. */
        spotlight?: 'dim' | 'none';
        progress?: XTourProgress;
        /** Goes to a step's page, such as Vue Router's router.push. Without it the browser loads the page, and the tour carries on there. */
        navigate?: (url: string) => unknown;
        /** Esc and the close button end the tour. */
        dismissible?: boolean;
        labels?: XTourLabels;
        /** How long to wait for a step's element to appear, in milliseconds, before skipping the step. */
        timeout?: number;
        /** Width of a card beside an element: pixels, or any CSS width such as '22rem'. A step's own width wins. */
        width?: number | string;
        /** Width of a card in the middle of the screen, for a step without an element such as a welcome. */
        centerWidth?: number | string;
        /** Blurs the dimmed page as well. true blurs by 8 pixels, or give the pixels. */
        blur?: boolean | number;
    }>(),
    {
        once: false,
        spotlight: 'dim',
        progress: 'text',
        navigate: undefined,
        dismissible: true,
        labels: undefined,
        timeout: 3000,
        width: '20rem',
        centerWidth: '30rem',
        blur: false,
        ...xConfig.components.tour,
    },
);

const emit = defineEmits<{
    start: [];
    step: [index: number, step: XTourStep];
    finish: [];
    skip: [index: number];
    close: [];
    /** A step's element never appeared, so the step was skipped. */
    missing: [index: number, step: XTourStep];
}>();

const open = defineModel<boolean>('open', { default: false });
const index = defineModel<number>('index', { default: 0 });

defineSlots<{ step?: (props: XTourSlotProps) => unknown } & Record<`step-${string}`, (props: XTourSlotProps) => unknown>>();

type Shown = { index: number; step: XTourStep; element: Element | null };

const key = Symbol(props.id);
const tour = useXTour();
const slots = useSlots();
const words = computed(() => ({ ...xTourLabels, ...props.labels }));
const showing = computed(() => isShowing(props.id, key));
const at = computed(() => tour.index.value);
const shown = shallowRef<Shown | null>(null);
const hole = ref<Box>();
const radius = ref(12);
const placed = ref<Placed>();
const measuring = ref(true);
const announcement = ref('');
const screen = reactive({ width: 0, height: 0 });
const docked = computed(() => screen.width > 0 && screen.width < 640);
const interactive = computed(() => !!shown.value && (!!shown.value.step.interactive || shown.value.step.advanceOn === 'click'));
const length = (value: number | string) => (typeof value === 'number' ? `${value}px` : value);
/** The step's own width, else the tour's width for a card beside an element or in the middle. */
const cardWidth = computed(() => {
    const step = shown.value?.step;

    return length(step?.width ?? (step?.target ? props.width : props.centerWidth));
});
const blurPixels = computed(() => (props.blur === true ? 8 : props.blur || 0));
const layer = useTemplateRef<HTMLElement>('layer');
/** The layer goes into body only in the browser, so pages rendered on the server hydrate cleanly. */
const mounted = ref(false);
const card = useTemplateRef<{ el: HTMLElement | null }>('card');
const slotName = computed((): 'step' | `step-${string}` | undefined => {
    const id = shown.value?.step.id;

    return id && slots[`step-${id}`] ? `step-${id}` : slots.step ? 'step' : undefined;
});
const slotProps = computed<XTourSlotProps | undefined>(() =>
    shown.value ? { step: shown.value.step, index: shown.value.index, total: props.steps.length, next, back, stop: () => finish('close') } : undefined,
);

/** Each step that starts cancels any step still on its way. */
let ticket = 0;
let previous = -1;
let returnTo: HTMLElement | null = null;
let frame = 0;
let glide: { from: Box; fromRadius: number; started: number; duration: number } | undefined;
let resizer: ResizeObserver | undefined;
let hidden: MutationObserver | undefined;
let clickTarget: Element | null = null;
/** Listeners are attached. Kept apart from `showing`, which can turn false just before the component goes away. */
let listening = false;

const unregister = registerTour(props.id, key, { next, back, go, stop: () => finish('close'), once: () => props.once });

function next(): void {
    if (at.value < props.steps.length - 1) {
        setStep(at.value + 1);
    } else {
        finish('finish');
    }
}

function back(): void {
    if (at.value > 0) {
        setStep(at.value - 1);
    }
}

function go(to: number): void {
    setStep(Math.min(Math.max(Math.trunc(to), 0), props.steps.length - 1));
}

function finish(how: 'finish' | 'skip' | 'close'): void {
    const leaving = shown.value;
    const on = at.value;

    ticket++;
    void leaving?.step.after?.();
    endTour(props.id, props.once);

    if (how === 'skip') {
        emit('skip', on);
    } else if (how === 'finish') {
        emit('finish');
    } else {
        emit('close');
    }
}

function onPage(page: string): boolean {
    const trim = (path: string) => path.replace(/\/+$/, '') || '/';

    return trim(new URL(page, location.href).pathname) === trim(location.pathname);
}

/** A plain page load. The tour picks up again on the next page from sessionStorage. */
function load(url: string): Promise<never> {
    location.assign(url);

    return new Promise(() => {});
}

/** Scrolls the element into view, unless it is already there, and waits until it stops moving. */
async function bringIntoView(element: Element): Promise<void> {
    const rect = element.getBoundingClientRect();

    if (rect.top >= 16 && rect.bottom <= innerHeight - 16 && rect.left >= 0 && rect.right <= innerWidth) {
        return;
    }

    element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: motionOf(element) === 'none' ? 'instant' : 'smooth' });
    await settle(element);
}

/** Resolves once the element has stayed put for a few frames, or after a second. */
function settle(element: Element): Promise<void> {
    return new Promise((resolve) => {
        const begun = performance.now();
        let last = '';
        let still = 0;

        const check = () => {
            const { top, left } = element.getBoundingClientRect();
            const now = `${Math.round(top)},${Math.round(left)}`;

            still = now === last ? still + 1 : 0;
            last = now;

            if (still >= 3 || performance.now() - begun > 1000) {
                resolve();
            } else {
                requestAnimationFrame(check);
            }
        };

        requestAnimationFrame(check);
    });
}

async function show(to: number): Promise<void> {
    const mine = ++ticket;
    const cancelled = () => mine !== ticket;
    const leaving = shown.value;
    const forward = to >= previous;

    previous = to;

    if (leaving && leaving.index !== to) {
        await leaving.step.after?.();
    }

    const step = props.steps[to];

    if (cancelled()) {
        return;
    }

    if (!step) {
        finish('finish');

        return;
    }

    measuring.value = true;
    shown.value = leaving ? { ...leaving, index: -1 } : null;

    if (step.page && !onPage(step.page)) {
        await (props.navigate ?? load)(step.page);
        // The new page draws after the router settles, so the old page's elements are not mistaken for its own.
        await nextTick();
        await new Promise(requestAnimationFrame);
    }

    if (cancelled()) {
        return;
    }

    await step.before?.();

    const element = step.target ? await waitForTarget(step.target, props.timeout, cancelled) : null;

    if (cancelled()) {
        return;
    }

    if (step.target && !element) {
        console.warn(`XTour "${props.id}": step ${to + 1} ("${step.title}") was skipped, because its element never appeared.`, step.target);
        emit('missing', to, step);
        const onward = forward ? to + 1 : to - 1;

        if (onward >= 0 && onward < props.steps.length) {
            setStep(onward);
        } else {
            finish(forward ? 'finish' : 'close');
        }

        return;
    }

    if (element) {
        await bringIntoView(element);
    }

    if (cancelled()) {
        return;
    }

    startGlide(element, step);
    shown.value = { index: to, step, element };
    watchClicks(element, step);
    announcement.value = words.value.announce(to + 1, props.steps.length, step.title);
    index.value = to;
    emit('step', to, step);
    await nextTick();
    place();
}

/** Moves the cutout from where it was to the new element, with the motion setting. It jumps when motion is off. */
function startGlide(element: Element | null, step: XTourStep): void {
    const from = hole.value;
    const duration = element && from && motionOf(element) !== 'none' ? motionTime(element, 'duration') || 250 : 0;

    glide = from && duration ? { from, fromRadius: radius.value, started: performance.now(), duration } : undefined;

    if (!element) {
        hole.value = undefined;
        glide = undefined;

        return;
    }

    track(element, step);
}

function track(element: Element, step: XTourStep): void {
    const target = holeOf(element, step.padding ?? 8, step.radius);

    if (glide) {
        const progress = Math.min((performance.now() - glide.started) / glide.duration, 1);
        const eased = 1 - (1 - progress) ** 3;

        hole.value = between(glide.from, target.box, eased);
        radius.value = glide.fromRadius + (target.radius - glide.fromRadius) * eased;

        if (progress >= 1) {
            glide = undefined;
        } else {
            schedule();
        }
    } else {
        hole.value = target.box;
        radius.value = target.radius;
    }
}

function schedule(): void {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(measure);
}

function measure(): void {
    screen.width = innerWidth;
    screen.height = innerHeight;

    const current = shown.value;

    if (current?.element?.isConnected && current.index >= 0) {
        track(current.element, current.step);
    }

    place();
}

/** Puts the card beside the cutout. On phones it docks at the bottom, and the page scrolls the element into the room above it. */
function place(): void {
    const element = card.value?.el;

    if (!element || !shown.value || shown.value.index < 0) {
        return;
    }

    if (docked.value || !hole.value) {
        placed.value = undefined;
        measuring.value = false;

        if (docked.value && hole.value && shown.value.element) {
            const room = screen.height - element.offsetHeight;
            const rect = shown.value.element.getBoundingClientRect();

            if (rect.top < 16 || rect.bottom > room - 16) {
                scrollBy({ top: rect.top - Math.max(16, (room - rect.height) / 2), behavior: 'instant' });
            }
        }

        return;
    }

    placed.value = placeCard(hole.value, { width: element.offsetWidth, height: element.offsetHeight }, screen, shown.value.step.placement);
    measuring.value = false;
}

function watchClicks(element: Element | null, step: XTourStep): void {
    clickTarget?.removeEventListener('click', onTargetClick);
    clickTarget = step.advanceOn === 'click' ? element : null;
    clickTarget?.addEventListener('click', onTargetClick);
}

function onTargetClick(): void {
    clickTarget?.removeEventListener('click', onTargetClick);
    clickTarget = null;
    next();
}

/**
 * Reka closes an open menu or popover when a press or focus lands outside it, and the tour is outside it.
 * Its checks listen on the document while bubbling, so the tour keeps these events to itself.
 * A press on the dimmed page also keeps focus where it is.
 */
function shield(event: Event): void {
    event.stopPropagation();

    if (event.type === 'pointerdown' && !(event.target as Element).closest('.x-tour-card')) {
        event.preventDefault();
    }
}

const editable = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName));

function onKey(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
        return;
    }

    if (event.key === 'Escape' && props.dismissible) {
        finish('close');
    } else if (!editable(event.target) && !(interactive.value && shown.value?.element?.contains(event.target as Node))) {
        if (event.key === 'ArrowRight' && shown.value?.step.advanceOn !== 'click') {
            event.preventDefault();
            next();
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            back();
        }
    }
}

function begin(): void {
    listening = true;
    returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    screen.width = innerWidth;
    screen.height = innerHeight;
    previous = at.value;
    addEventListener('resize', schedule);
    addEventListener('scroll', schedule, { capture: true, passive: true });
    document.addEventListener('keydown', onKey);
    resizer = new ResizeObserver(schedule);
    resizer.observe(document.documentElement);
    emit('start');
}

function cleanUp(): void {
    listening = false;
    ticket++;
    cancelAnimationFrame(frame);
    removeEventListener('resize', schedule);
    removeEventListener('scroll', schedule, { capture: true });
    document.removeEventListener('keydown', onKey);
    resizer?.disconnect();
    hidden?.disconnect();
    watchClicks(null, { title: '' });
    shown.value = null;
    hole.value = undefined;
    placed.value = undefined;
    glide = undefined;

    if (returnTo?.isConnected) {
        returnTo.focus({ preventScroll: true });
    }

    returnTo = null;
}

watch(
    showing,
    (now) => {
        if (now && !listening) {
            begin();
        } else if (!now && listening) {
            cleanUp();
        }

        open.value = now;
    },
    { flush: 'post' },
);

watch([showing, at], ([now, to]) => now && void show(to), { flush: 'post' });

watch(shown, (current, before) => {
    if (before?.element && before.element !== current?.element) {
        resizer?.unobserve(before.element);
    }

    if (current?.element) {
        resizer?.observe(current.element);
    }
});

/** A menu that opens hides the rest of the page from screen readers, the tour included. The tour stays readable. */
watch(layer, (element) => {
    hidden?.disconnect();

    if (element) {
        hidden = new MutationObserver(() => element.getAttribute('aria-hidden') && element.removeAttribute('aria-hidden'));
        hidden.observe(element, { attributes: true, attributeFilter: ['aria-hidden'] });
    }
});

watch(open, (want) => {
    if (want && !showing.value) {
        start(props.id, index.value);
    } else if (!want && showing.value) {
        finish('close');
    }
});

watch(index, (to) => showing.value && to !== at.value && go(to));

onMounted(() => {
    mounted.value = true;

    if (showing.value) {
        open.value = true;
        begin();
        void show(at.value);
    } else if (open.value) {
        start(props.id, index.value);
    }
});

onBeforeUnmount(() => {
    if (listening) {
        cleanUp();
    }

    unregister();
});
</script>

<template>
    <Teleport v-if="mounted" to="body">
        <div v-if="showing" ref="layer" class="x-tour pointer-events-none fixed inset-0 z-[70]" @pointerdown="shield" @focusin="shield">
            <XTourSpotlight :hole="hole" :radius="radius" :screen="screen" :spotlight="spotlight" :interactive="interactive" :blur="blurPixels" />
            <XTourCard
                v-if="shown && shown.index >= 0 && slotProps"
                :key="shown.index"
                ref="card"
                :step="shown.step"
                :index="shown.index"
                :total="steps.length"
                :labels="words"
                :progress="progress"
                :placed="placed"
                :docked="docked"
                :measuring="measuring"
                :dismissible="dismissible"
                :interactive="interactive"
                :custom="!!slotName"
                :width="cardWidth"
                @next="next"
                @back="back"
                @skip="finish('skip')"
                @close="finish('close')"
            >
                <template v-if="slotName" #default><slot :name="slotName" v-bind="slotProps" /></template>
            </XTourCard>
            <div role="status" aria-live="polite" class="sr-only">{{ announcement }}</div>
        </div>
    </Teleport>
</template>
