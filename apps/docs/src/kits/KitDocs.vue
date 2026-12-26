<script setup lang="ts">
import { ChevronDown, Menu } from '@dunarc/icons';
import { DialogClose, DialogContent, DialogOverlay, DialogRoot, DialogTitle } from 'reka-ui';
import { computed, nextTick, onMounted, ref, shallowRef, useTemplateRef, watch, type VNode } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { backdropClass, guardClose } from '@/components/x/lib/overlay';
import XIcon from '@/components/x/lib/XIcon.vue';
import DocsMenu from '../docs/DocsMenu.vue';
import type { MenuGroup } from '../site/catalog';

const props = defineProps<{ /** The name of the kit. */ title: string; /** The kit's own page, where closing leads. */ home: string; groups: MenuGroup[] }>();
const emit = defineEmits<{ use: []; /** Call `preventDefault()` to send the focus somewhere else than the button that opens the docs. */ closeAutoFocus: [event: Event] }>();

const route = useRoute();
const router = useRouter();
const open = computed(() => Boolean(route.meta.sheet));
/** Someone who comes straight to an address of the docs finds the sheet open, without watching it arrive. */
const landed = ref(open.value);
const menuOpen = ref(false);
const body = useTemplateRef<HTMLElement>('body');
const current = computed(() => props.groups.flatMap(({ pages }) => pages).find(({ href }) => href === route.path.replace(/\/$/, '')));

/** The last page that was open, which stays while the sheet slides away. */
const last = shallowRef<VNode>();
const keep = (page?: VNode) => (last.value = page ?? last.value);

const close = () => router.push(props.home);

/** Goes to the heading in the address, or to the top of a new page. */
async function place(): Promise<void> {
    await nextTick();

    const heading = route.hash && document.getElementById(decodeURIComponent(route.hash.slice(1)));

    if (heading) {
        heading.scrollIntoView();
    } else {
        body.value?.scrollTo({ top: 0 });
    }
}

onMounted(() => open.value && route.hash && place());

watch(() => route.fullPath, () => {
    menuOpen.value = false;
    landed.value &&= open.value;

    if (open.value) {
        place();
    }
});

/** Safari does not focus a link that is tapped, so the button that opened the docs is found by its address. */
function returnFocus(event: Event): void {
    emit('closeAutoFocus', event);

    if (event.defaultPrevented) {
        return;
    }

    const opener = [...document.querySelectorAll<HTMLElement>(`a[href="${props.home}/docs"]`)].find((link) => link.offsetParent);

    if (opener) {
        event.preventDefault();
        opener.focus({ preventScroll: true });
    }
}

/** Dragging the top of the sheet down closes it, on touch screens. */
const drag = ref(0);
let from: number | undefined;

function grab(event: PointerEvent): void {
    if (event.pointerType === 'mouse' || (event.target as Element).closest('a, button')) {
        return;
    }

    from = event.clientY;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
}

function pull(event: PointerEvent): void {
    if (from !== undefined) {
        drag.value = Math.max(0, event.clientY - from);
    }
}

function letGo(event: PointerEvent): void {
    if (from !== undefined && event.type === 'pointerup' && drag.value > 100) {
        close();
    } else {
        drag.value = 0;
    }

    from = undefined;
}

watch(open, (isOpen) => isOpen && (drag.value = 0));
</script>

<!--
    The docs of a kit, over the kit's page. Each page has its own address, so this is open when the address is one of them.
    It is not moved to the end of the page with a portal, because then the built page would come without its text.
-->
<template>
    <DialogRoot :open="open" @update:open="$event || close()">
        <DialogOverlay :class="[backdropClass, landed && 'data-[state=open]:animate-none']" />
        <DialogContent
            :aria-describedby="undefined"
            :class="[
                'fixed inset-x-0 top-5 bottom-0 z-50 flex flex-col rounded-t-[1.625rem] border-t border-border bg-background outline-none [--page-height:calc(100dvh-5.25rem)] [--x-slide:0_100%] data-[state=closed]:animate-slide-out motion-reduce:animate-none md:border-x',
                !landed && 'data-[state=open]:animate-slide-in',
                !drag && 'transition-[translate] duration-200 motion-reduce:transition-none',
            ]"
            :style="drag ? { translate: `0 ${drag}px` } : undefined"
            @open-auto-focus.prevent="($event.target as HTMLElement).focus({ preventScroll: true })"
            @close-auto-focus="returnFocus"
            @interact-outside="guardClose"
        >
            <header class="shrink-0 border-b border-border max-md:touch-none max-md:pb-3" @pointerdown="grab" @pointermove="pull" @pointerup="letGo" @pointercancel="letGo">
                <span class="absolute top-2.5 left-1/2 h-1 w-10 -translate-x-1/2 rounded-pill bg-border-strong md:hidden" aria-hidden="true" />
                <div class="flex h-16 items-center gap-4 ps-6 pe-7 max-md:h-auto max-md:ps-5 max-md:pe-2 max-md:pt-5">
                    <DialogTitle as="p" class="min-w-0 flex-1 truncate font-semibold tracking-tight">{{ title }} <span class="font-normal text-muted-foreground">documentation</span></DialogTitle>
                    <XButton severity="secondary" class="h-10 px-4.5 max-md:hidden" @click="$emit('use')">Use this kit</XButton>
                    <DialogClose as-child><XButton icon severity="secondary" scheme="ghost" aria-label="Close" class="size-10 max-md:size-11"><XIcon name="close" class="size-4.5" /></XButton></DialogClose>
                </div>
                <button type="button" :aria-expanded="menuOpen" aria-controls="kit-docs-menu" :class="['mx-5 mt-2 flex h-11 w-[calc(100%-2.5rem)] items-center gap-3 rounded-lg border border-border bg-card px-4 text-sm font-medium md:hidden', focusClass]" @click="menuOpen = !menuOpen">
                    <Menu class="size-4" :stroke-width="1.5" aria-hidden="true" /><span class="sr-only">Pages, now on </span>{{ current?.title }}<ChevronDown :class="['ms-auto size-4 transition-transform', menuOpen && 'rotate-180']" :stroke-width="1.5" aria-hidden="true" />
                </button>
            </header>

            <!-- DocsPage follows the headings inside "data-page-scroll". -->
            <div ref="body" data-page-scroll class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <div class="container-page flex items-start gap-10 max-md:px-5 xl:gap-14">
                    <nav
                        id="kit-docs-menu"
                        :aria-label="`${title} documentation`"
                        :class="['w-56 shrink-0 overflow-y-auto overscroll-contain py-9 [scrollbar-width:none] md:sticky md:top-0 md:max-h-(--page-height) max-md:w-full max-md:py-6 max-md:[&_a]:min-h-11 max-md:[&_a]:text-base', !menuOpen && 'max-md:hidden']"
                        @click="($event.target as Element).closest('a') && (menuOpen = false)"
                    >
                        <DocsMenu :groups="groups" />
                    </nav>
                    <div :class="['flex min-w-0 flex-1 max-md:[&_article]:pt-6 max-md:[&_h1]:text-[2.125rem]', menuOpen && 'max-md:hidden']">
                        <RouterView v-slot="{ Component }"><component :is="keep(Component)" /></RouterView>
                    </div>
                </div>
            </div>
        </DialogContent>
    </DialogRoot>
</template>
