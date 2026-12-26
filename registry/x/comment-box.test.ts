// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createSSRApp, h, nextTick } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { activityTime, XActivityFeed, type XActivity } from './activity-feed';
import { matchPeople, mentionIds, mentionParts, mentionPlainText, XCommentBox, type XCommentSubmit } from './comment-box';
import { mentionQuery, readMentions, splitMentions, writeMentions } from './comment-box/mentions';

const wrappers: VueWrapper[] = [];

const team = [
    { id: 1, name: 'Zainab Musa', description: 'Design lead' },
    { id: 2, name: 'Kelechi Obi' },
    { id: 3, name: 'Grace Nwosu' },
    { id: 4, name: 'Ada Okafor' },
];

function box(modelValue = '', props: Record<string, unknown> = {}) {
    const wrapper: VueWrapper = mount(XCommentBox, {
        props: { people: team, modelValue, 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }), ...props },
        attachTo: document.body,
    });
    wrappers.push(wrapper);

    return wrapper;
}

const model = (wrapper: VueWrapper) => (wrapper.props() as { modelValue: string }).modelValue;
const field = (wrapper: VueWrapper) => wrapper.get('textarea').element as HTMLTextAreaElement;
const options = () => [...document.body.querySelectorAll<HTMLElement>('.x-mention-menu [role="option"]')];
const names = () => options().map((item) => item.querySelector('.block')?.textContent);
const menu = () => document.body.querySelector<HTMLElement>('.x-mention-menu');

/** Types into the box with the caret at the end, or where given. */
async function type(wrapper: VueWrapper, value: string, caret = value.length) {
    const element = field(wrapper);
    element.focus();
    element.value = value;
    element.setSelectionRange(caret, caret);
    await wrapper.get('textarea').trigger('input');
    await flushPromises();
}

async function press(wrapper: VueWrapper, key: string, options: KeyboardEventInit = {}) {
    await wrapper.get('textarea').trigger('keydown', { key, ...options });
    await flushPromises();
}

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
    vi.useRealTimers();
});

describe('mention helpers', () => {
    const saved = 'Hi @[Kelechi Obi](2) and @[Ada Okafor](4), see @[Kelechi Obi](2).';

    it('reads the mentions saved in a comment', () => {
        expect(mentionIds(saved)).toEqual(['2', '4']);
        expect(mentionPlainText(saved)).toBe('Hi @Kelechi Obi and @Ada Okafor, see @Kelechi Obi.');
        expect(mentionParts('@[Ada Okafor](4) ok').map((part) => part.mention?.id ?? part.text)).toEqual(['4', ' ok']);
        expect(readMentions(saved).people).toEqual([
            { id: '2', name: 'Kelechi Obi' },
            { id: '4', name: 'Ada Okafor' },
        ]);
    });

    it('finds chosen names in the text and writes them back', () => {
        const chosen = [
            { id: 4, name: 'Ada Okafor' },
            { id: 9, name: 'Ada' },
        ];

        expect(writeMentions(splitMentions('@Ada Okafor and @Ada, not @Adaeze or me@Ada', chosen))).toBe('@[Ada Okafor](4) and @[Ada](9), not @Adaeze or me@Ada');
        // A name that was edited is plain text again.
        expect(writeMentions(splitMentions('@Ada Okafo', [chosen[0]!]))).toBe('@Ada Okafo');
    });

    it('finds the @ being typed', () => {
        expect(mentionQuery('Hi @Ke', 6)).toEqual({ start: 3, query: 'Ke' });
        expect(mentionQuery('@', 1)).toEqual({ start: 0, query: '' });
        expect(mentionQuery('Hi @Kelechi O', 13)).toEqual({ start: 3, query: 'Kelechi O' });
        expect(mentionQuery('Hi @Kelechi Obi said', 20)).toBeNull();
        expect(mentionQuery('ada@example', 11)).toBeNull();
    });

    it('matches names that start with what was typed, best first', () => {
        expect(matchPeople(team, 'o').map((person) => person.name)).toEqual(['Kelechi Obi', 'Ada Okafor']);
        expect(matchPeople(team, 'gr').map((person) => person.name)).toEqual(['Grace Nwosu']);
        expect(matchPeople(team, '')).toHaveLength(4);
        expect(matchPeople(team, 'zzz')).toEqual([]);
    });
});

describe('XCommentBox', () => {
    it('shows a saved comment with its mentions as mentions', async () => {
        const wrapper = box('Looks great. @[Kelechi Obi](2) can you check?');
        await flushPromises();

        expect(field(wrapper).value).toBe('Looks great. @Kelechi Obi can you check?');
        expect(wrapper.get('.x-mention').text()).toBe('@Kelechi Obi');
    });

    it('lists people after @ and picks one with the keyboard', async () => {
        const wrapper = box();
        await type(wrapper, 'Thanks @');

        expect(options()).toHaveLength(4);
        expect(field(wrapper).getAttribute('aria-activedescendant')).toBe(options()[0]!.id);

        await type(wrapper, 'Thanks @o');
        expect(names()).toEqual(['Kelechi Obi', 'Ada Okafor']);

        await press(wrapper, 'ArrowDown');
        expect(options()[1]!.getAttribute('aria-selected')).toBe('true');
        expect(field(wrapper).getAttribute('aria-activedescendant')).toBe(options()[1]!.id);

        await press(wrapper, 'Enter');
        expect(field(wrapper).value).toBe('Thanks @Ada Okafor ');
        expect(model(wrapper)).toBe('Thanks @[Ada Okafor](4) ');
        expect(menu()).toBeNull();
        expect(wrapper.get('.x-mention').text()).toBe('@Ada Okafor');
    });

    it('closes on Escape and leaves the @ as text', async () => {
        const wrapper = box();
        await type(wrapper, 'Cost @');
        expect(menu()).not.toBeNull();

        await press(wrapper, 'Escape');
        expect(menu()).toBeNull();

        // It stays closed while that same @ is typed on.
        await type(wrapper, 'Cost @Gr');
        expect(menu()).toBeNull();
        expect(model(wrapper)).toBe('Cost @Gr');

        // A new @ opens it again.
        await type(wrapper, 'Cost @Gr @Gr');
        expect(names()).toEqual(['Grace Nwosu']);
    });

    it('says when no one matches, and closes after a space', async () => {
        const wrapper = box();
        await type(wrapper, '@zz');
        expect(menu()?.textContent).toContain('No one found');

        await type(wrapper, '@zz ');
        expect(menu()).toBeNull();

        await type(wrapper, 'mail ada@example');
        expect(menu()).toBeNull();
    });

    it('starts a mention from the @ button', async () => {
        const wrapper = box();
        await type(wrapper, 'Over to');
        await wrapper.get('[aria-label="Mention someone"]').trigger('click');
        await flushPromises();

        expect(field(wrapper).value).toBe('Over to @');
        expect(options()).toHaveLength(4);
    });

    it('turns an edited mention back into text', async () => {
        const wrapper = box('@[Kelechi Obi](2) hi');
        await flushPromises();
        await type(wrapper, '@Kelechi Ob hi', 11);

        expect(model(wrapper)).toBe('@Kelechi Ob hi');
        expect(wrapper.find('.x-mention').exists()).toBe(false);
    });

    it('posts with the keyboard shortcut and sends the ids as they were given', async () => {
        const submitted: XCommentSubmit[] = [];
        const wrapper = box('', { onSubmit: (comment: XCommentSubmit) => submitted.push(comment) });
        const button = () => wrapper.findAll('button').find((each) => each.text() === 'Comment')!;

        expect(button().attributes('disabled')).toBeDefined();
        await press(wrapper, 'Enter', { metaKey: true });
        expect(submitted).toHaveLength(0);

        await wrapper.setProps({ modelValue: ' @[Grace Nwosu](3) and @[Grace Nwosu](3), ok  ' });
        await flushPromises();
        expect(button().attributes('disabled')).toBeUndefined();

        await press(wrapper, 'Enter', { ctrlKey: true });
        expect(submitted).toEqual([{ text: '@[Grace Nwosu](3) and @[Grace Nwosu](3), ok', mentions: [3], files: [] }]);

        // The text stays until the app clears it, so a failed save loses nothing.
        expect(field(wrapper).value).toContain('Grace');

        await wrapper.setProps({ busy: true });
        await button().trigger('click');
        expect(submitted).toHaveLength(1);
    });

    it('has no list or @ button without people, and a cancel button when asked', async () => {
        const cancelled: unknown[] = [];
        const wrapper = box('', { people: [], cancelText: 'Cancel', onCancel: () => cancelled.push(true) });
        await type(wrapper, 'Hi @');

        expect(menu()).toBeNull();
        expect(wrapper.find('[aria-label="Mention someone"]').exists()).toBe(false);
        expect(field(wrapper).placeholder).toBe('Write a comment');

        await wrapper.findAll('button').find((each) => each.text() === 'Cancel')!.trigger('click');
        expect(cancelled).toHaveLength(1);
    });
});

describe('XActivityFeed', () => {
    const minutes = (count: number) => new Date(Date.now() - count * 60_000).toISOString();

    it('keeps the rows of a list short', () => {
        const items: XActivity[] = [
            { id: 1, actor: { name: 'Zainab Musa' }, action: 'commented on **Brand refresh**', comment: 'The heavier H is in.', at: minutes(5) },
            { id: 2, actor: { name: 'Kelechi Obi' }, action: 'added a file', files: [{ name: 'logo.svg', href: '#' }], at: minutes(9) },
        ];
        const wrapper = mount(XActivityFeed, { props: { items, variant: 'list' }, slots: { actions: '<button>Delete</button>' } });
        wrappers.push(wrapper);

        expect(wrapper.findAll('ol > li')).toHaveLength(2);
        expect(wrapper.text()).toContain('Zainab Musa commented on Brand refresh');
        expect(wrapper.text()).not.toContain('heavier');
        expect(wrapper.find('a').exists()).toBe(false);
        expect(wrapper.find('button').exists()).toBe(false);
    });

    it('writes what happened and when', () => {
        const now = new Date(2026, 11, 16, 15, 0);

        expect(activityTime(new Date(2026, 11, 16, 14, 59, 40), now)).toBe('Just now');
        expect(activityTime(new Date(2026, 11, 16, 14, 48), now)).toBe('12 min ago');
        expect(activityTime(new Date(2026, 11, 16, 13, 0), now)).toBe('2 hours ago');
        expect(activityTime(new Date(2026, 11, 15, 23, 0), now)).toBe('Yesterday');
        expect(activityTime(new Date(2026, 11, 5, 9, 0), now)).toBe('5 Dec');
        expect(activityTime('2025-12-05T09:00', now)).toBe('5 Dec 2025');
    });

    it('groups items by day, with the time of day under earlier days, and marks the reader, badges and highlights', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 16, 15, 0));
        const items: XActivity[] = [
            { id: 4, actor: { name: 'Tunde Bakare' }, action: 'mentioned you in **Mobile app v2**', badge: 'Mentions you', highlight: true, comment: 'Can you sign off?', at: minutes(8) },
            { id: 3, actor: { name: 'Amara Okafor' }, you: true, action: 'finished **Beta**', at: minutes(12) },
            { id: 2, actor: { name: 'Ifeoma Obi' }, action: 'created **Lagos launch**', at: new Date(2026, 11, 15, 17, 20).toISOString() },
            { id: 1, actor: { name: 'Kofi Mensah' }, action: 'added a file', at: new Date(2026, 11, 5, 9, 0).toISOString() },
        ];
        const wrapper = mount(XActivityFeed, { props: { items, groupByDay: true } });
        wrappers.push(wrapper);
        // Times show once the feed is in the browser.
        await nextTick();

        const rows = wrapper.findAll('ol > li');
        const day = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(2026, 11, 5));
        expect(rows.map((row) => (row.find('p').exists() ? row.get('p').text().split(' ')[0] : row.text()))).toEqual(['Today', 'Tunde', 'Amara', 'Yesterday', 'Ifeoma', day, 'Kofi']);
        expect(rows[1]!.classes()).toContain('bg-primary/8');
        expect(rows[1]!.get('p').text()).toBe('Tunde Bakare mentioned you in Mobile app v2 Mentions you 8 min ago');
        expect(rows[2]!.get('p').text()).toBe('Amara Okafor (you) finished Beta 12 min ago');
        expect(rows[4]!.get('p').text()).toBe('Ifeoma Obi created Lagos launch 5:20 PM');
        // The line between pictures stops at the end of each day.
        expect(rows.map((row) => row.find('.w-px').exists())).toEqual([false, true, false, false, false, false, false]);
        vi.useRealTimers();
    });

    it('shows people, bold parts, comments with mentions, files and things the app did', async () => {
        // An afternoon, so "90 minutes ago" is still today whenever the tests run.
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 16, 15, 0));
        const items: XActivity[] = [
            { id: 3, actor: { name: 'Zainab Musa' }, action: 'moved the project to **Review**', at: minutes(12) },
            { id: 2, actor: { name: 'Grace Nwosu' }, comment: 'Ask @[Kelechi Obi](2).', edited: true, files: [{ name: 'palette.pdf', href: '/files/palette.pdf', size: '1.2 MB' }], at: minutes(90) },
            { id: 1, icon: { render: () => h('svg') }, tone: 'success', action: '**Final logo files** was marked done', at: minutes(60 * 30) },
        ];
        const wrapper = mount(XActivityFeed, { props: { items }, slots: { actions: '<button>Delete</button>' } });
        wrappers.push(wrapper);
        // Times show once the feed is in the browser.
        await nextTick();

        const rows = wrapper.findAll('ol > li');
        expect(wrapper.get('ol').attributes('aria-label')).toBe('Activity');
        expect(rows).toHaveLength(3);
        expect(rows[0]!.get('p').text()).toBe('Zainab Musa moved the project to Review 12 min ago');
        expect(rows[0]!.find('.font-medium:nth-of-type(2)').text()).toBe('Review');
        expect(rows[0]!.get('time').attributes('datetime')).toBe(items[0]!.at);
        expect(rows[1]!.get('p').text()).toBe('Grace Nwosu commented 1 hour ago · edited');
        expect(rows[1]!.get('.x-mention').text()).toBe('@Kelechi Obi');
        expect(rows[1]!.get('a').attributes('href')).toBe('/files/palette.pdf');
        expect(rows[2]!.get('p').text()).toBe('Final logo files was marked done Yesterday');
        expect(rows[2]!.find('svg').exists()).toBe(true);
        // Buttons show under comments only.
        expect(wrapper.findAll('button').map((button) => button.text())).toEqual(['Delete']);
    });

    it('shows the context, the first file and a count of the rest in the compact variant', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 16, 15, 0));
        const files = ['logo-final.svg', 'logo-mono.svg', 'favicon-32.png'].map((name) => ({ name, href: `/files/${name}` }));
        const items: XActivity[] = [
            { id: 2, actor: { name: 'Kofi Mensah' }, action: 'added 3 files', files, context: { label: 'Brand refresh', href: '/projects/HAL-1', color: '#257de0' }, at: minutes(12) },
            { id: 1, actor: { name: 'Tunde Bakare' }, action: 'mentioned you', badge: 'Mentions you', comment: 'Can you sign off?', context: { label: 'Mobile app v2' }, at: minutes(20) },
        ];
        const wrapper = mount(XActivityFeed, { props: { items, variant: 'compact' } });
        wrappers.push(wrapper);
        // Times show once the feed is in the browser.
        await nextTick();

        const rows = wrapper.findAll('ol > li');
        const [sentence, chip, meta] = rows[0]!.findAll('p');
        expect(sentence!.text()).toBe('Kofi Mensah added 3 files');
        expect(chip!.text()).toBe('SVGlogo-final.svg+2 more');
        expect(meta!.text()).toBe('Brand refresh·12 min ago');
        expect(meta!.get('a').attributes('href')).toBe('/projects/HAL-1');
        expect(rows[1]!.findAll('p').at(-1)!.text()).toBe('Mobile app v2·Mentions you·20 min ago');
        // No line joins the pictures.
        expect(wrapper.find('.w-px').exists()).toBe(false);
    });

    it('draws the same on the server whatever its clock and time zone, as the reader\'s may differ', async () => {
        const items: XActivity[] = [{ id: 1, actor: { name: 'Zainab Musa' }, action: 'moved the project', at: '2026-12-16T23:30:00.000Z' }];
        const draw = async (now: string) => {
            vi.useFakeTimers({ toFake: ['Date'] });
            vi.setSystemTime(new Date(now));
            const html = await renderToString(createSSRApp({ render: () => h(XActivityFeed, { items, groupByDay: true }) }));
            vi.useRealTimers();

            return html;
        };

        expect(await draw('2026-12-16T23:40:00.000Z')).toBe(await draw('2026-12-18T09:00:00.000Z'));
    });

    it('puts the comment slot in place of one bubble and keeps the others', () => {
        const items: XActivity[] = [
            { id: 2, actor: { name: 'Ada Okafor' }, comment: 'Being edited', at: minutes(5) },
            { id: 1, actor: { name: 'Zainab Musa' }, comment: 'Ask @[Kelechi Obi](2).', at: minutes(9) },
        ];
        const wrapper = mount(XActivityFeed, {
            props: { items },
            slots: { comment: ({ item }: { item: XActivity }) => (item.id === 2 ? h('textarea', { class: 'editor' }, item.comment ?? '') : null) },
        });
        wrappers.push(wrapper);

        const rows = wrapper.findAll('ol > li');
        expect(rows[0]!.find('.editor').exists()).toBe(true);
        expect(rows[0]!.find('.rounded-xl.bg-muted').exists()).toBe(false);
        expect(rows[1]!.find('.rounded-xl.bg-muted').exists()).toBe(true);
        expect(rows[1]!.find('.editor').exists()).toBe(false);
        expect(rows[1]!.get('.x-mention').text()).toBe('@Kelechi Obi');
    });

    it('says when there is nothing yet', () => {
        const wrapper = mount(XActivityFeed, { props: { items: [], emptyText: 'No comments yet' } });
        wrappers.push(wrapper);

        expect(wrapper.text()).toBe('No comments yet');
    });
});
