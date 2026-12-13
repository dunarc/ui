import { nextTick, ref } from 'vue';
import type { XTourStep } from '@/components/x/tour';
import { tourClips } from '../components/media';

/** The Copy page menu, opened by the tour for its own step. */
export const pageMenuOpen = ref(false);

/** The first element matching `selector` under a heading of the page, before the next heading. */
function under(heading: string, selector: string): () => Element | null {
    return () => {
        let element = document.getElementById(heading)?.nextElementSibling;

        while (element && !element.matches(selector)) {
            element = element.tagName === 'H2' ? null : element.nextElementSibling;
        }

        return element ?? null;
    };
}

/** The tour on /components/tour: our own page, a trip to Popover, and back. Steps whose element is hidden on small screens are skipped. */
export const docsTour: XTourStep[] = [
    { id: 'hello', title: 'This page is a tour too', text: 'A minute around the Tour page, a hop to Popover and back. The arrow keys work too.', ...tourClips.glide },
    { target: '[data-tour="copy-page"]', title: 'Copy page', text: 'Copies this whole page as Markdown, ready for your notes or your AI.' },
    {
        target: '.x-dropdown-menu',
        title: 'Hand this page to your AI',
        text: 'Open it in ChatGPT or Claude with the question already asked, or read it as plain Markdown.',
        placement: 'left',
        ...tourClips.copy,
        before: async () => {
            pageMenuOpen.value = true;
            await nextTick();
        },
        after: () => (pageMenuOpen.value = false),
    },
    { target: '[data-tour="page-arrows"]', title: 'Read in order', text: 'The arrows open the page before and after this one, in the order of the side menu.' },
    { target: 'nav[aria-label="On this page"]', title: 'On this page', text: 'Jump to any section. The bar follows you as you read.', placement: 'left' },
    {
        target: 'nav[aria-label="Docs"] a[href="/components/popover"]',
        title: 'Over to Popover',
        text: 'Click Popover to carry on. A tour can follow people from page to page.',
        placement: 'right',
        advanceOn: 'click',
    },
    { target: '#preview', page: '/components/popover', title: 'Popover', text: 'Tour cards float like a popover, and use the same layer.' },
    { target: 'nav[aria-label="Docs"] a[href="/components/tour"]', page: '/components/popover', title: 'Back to Tour', text: 'Press Next and the tour takes you back.', placement: 'right' },
    {
        target: under('steps', '.x-code'),
        page: '/components/tour',
        title: 'Your own tour is one list of steps',
        text: 'Each step points at an element and says what it is for. This is the code of the example above it.',
    },
    { target: under('props', 'div'), title: 'Every option', text: 'Spotlight, progress, once, navigate and the rest, with their defaults.' },
    { id: 'goodbye', title: 'That is the tour', text: 'Take it again any time. To point out one new button, a hint like these is lighter than a tour.', ...tourClips.hints },
];
