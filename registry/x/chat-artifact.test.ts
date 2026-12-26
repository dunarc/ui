// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { nextTick, ref } from 'vue';
import { useChatArtifacts, XChatArtifact, XChatArtifactCard, type XArtifact } from './chat-artifact';
import { filenameOf, framePage, markNew } from './chat-artifact/content';
import type { XChatToolPart, XChatToolState } from './chat-tool';

const page: XArtifact = { id: 'page', title: 'Open house page', kind: 'html', versions: ['<h1>One</h1>', '<h1>One</h1>\n<p>Two</p>'] };
const letter: XArtifact = { id: 'letter', title: 'Letter', kind: 'markdown', versions: ['Dear **neighbours**'] };

const show = (props: Record<string, unknown>) => {
    const panel = mount(XChatArtifact, {
        props: {
            artifacts: [page],
            modelValue: 'page',
            'onUpdate:modelValue': (modelValue: string | null | undefined) => panel.setProps({ modelValue }),
            'onUpdate:version': (version: number | undefined) => panel.setProps({ version }),
            'onUpdate:view': (view: 'preview' | 'code' | undefined) => panel.setProps({ view }),
            ...props,
        } as never,
        attachTo: document.body,
    });

    return panel;
};
const named = (panel: ReturnType<typeof show>, name: string) => panel.findAll('button').find((button) => button.attributes('aria-label') === name || button.text() === name)!;

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    Element.prototype.scrollTo = () => {};
});

afterEach(() => document.body.replaceChildren());

describe('XChatArtifact', () => {
    it('shows the newest version in a frame that cannot reach the site', async () => {
        const panel = show({});

        await nextTick();

        const frame = panel.get('iframe');

        expect(frame.attributes('srcdoc')).toContain('<p>Two</p>');
        expect(frame.attributes('sandbox')).not.toContain('allow-same-origin');
        expect(panel.text()).toContain('2 of 2');
        panel.unmount();
    });

    it('goes to an older version, back to the newest, and restores', async () => {
        const panel = show({});

        await named(panel, 'Previous version').trigger('click');
        expect(panel.text()).toContain('You are looking at an older version.');
        await named(panel, 'Use this one').trigger('click');
        expect(panel.emitted('restore')).toEqual([['page', 1]]);
        await named(panel, 'Go to the newest').trigger('click');
        expect(panel.emitted('update:version')?.at(-1)).toEqual([undefined]);
        expect(panel.text()).toContain('2 of 2');
        panel.unmount();
    });

    it('follows a new version, unless an older one is open', async () => {
        const panel = show({});

        await panel.setProps({ artifacts: [{ ...page, versions: [...page.versions, '<p>Three</p>'] }] });
        expect(panel.text()).toContain('3 of 3');
        await panel.setProps({ version: 1, artifacts: [{ ...page, versions: [...page.versions, '<p>Three</p>', '<p>Four</p>'] }] });
        expect(panel.text()).toContain('1 of 4');
        panel.unmount();
    });

    it('marks the lines that are new', async () => {
        const panel = show({ view: 'code' });

        expect(panel.findAll('code .bg-success-ink\\/10').map((line) => line.text())).toEqual(['2+<p>Two</p>']);
        await panel.setProps({ changes: false });
        expect(panel.find('code .bg-success-ink\\/10').exists()).toBe(false);
        panel.unmount();
    });

    it('keeps the last whole page while the next is written, and shows code for the very first', async () => {
        const panel = show({ streaming: true, artifacts: [{ ...page, versions: ['<h1>One</h1>', '<h1>On'] }] });

        await nextTick();
        expect(panel.get('iframe').attributes('srcdoc')).toContain('<h1>One</h1>');
        await panel.setProps({ artifacts: [{ ...page, versions: ['<h1>On'] }] });
        expect(panel.find('iframe').exists()).toBe(false);
        expect(panel.get('code').text()).toContain('<h1>On');
        await panel.setProps({ streaming: false });
        expect(panel.find('iframe').exists()).toBe(true);
        panel.unmount();
    });

    it('offers to fix a page that broke, and only listens to its own frame', async () => {
        const panel = show({});

        await nextTick();

        const tell = (source: Window | null) => window.dispatchEvent(new MessageEvent('message', { source, data: { xArtifactError: 'rooms is not defined', line: 8 } }));

        tell(window);
        await nextTick();
        expect(panel.find('[role=alert]').exists()).toBe(false);
        tell(panel.get('iframe').element.contentWindow);
        await nextTick();
        expect(panel.get('[role=alert]').text()).toContain('rooms is not defined (line 8)');
        await named(panel, 'Ask to fix it').trigger('click');
        expect(panel.emitted('fix')).toEqual([['page', 'rooms is not defined']]);
        await named(panel, 'See the code').trigger('click');
        expect(panel.find('code').exists()).toBe(true);
        panel.unmount();
    });

    it('shows a document without a switch, and no menu for a single one', async () => {
        const panel = show({ artifacts: [letter], modelValue: 'letter' });

        expect(panel.get('strong').text()).toBe('neighbours');
        // The arrow keys can scroll it.
        expect(panel.get('strong').element.closest('[tabindex="0"]')).not.toBeNull();
        expect(panel.find('.x-select-button').exists()).toBe(false);
        expect((await axe.run(panel.element.parentElement!, { rules: { region: { enabled: false } } })).violations).toEqual([]);
        await named(panel, 'Close').trigger('click');
        expect(panel.find('section').exists()).toBe(false);
        panel.unmount();
    });

    it('draws your own kind in the preview slot', () => {
        const panel = mount(XChatArtifact, { props: { modelValue: 'x', artifacts: [{ id: 'x', title: 'Visitors', kind: 'table', versions: ['[1,2]'] }] }, slots: { preview: '<template #preview="{ content }"><i>{{ JSON.parse(content).length }}</i></template>' } });

        expect(panel.get('i').text()).toBe('2');
    });
});

describe('XChatArtifactCard', () => {
    it('says how far it is, then which version it is', async () => {
        const card = mount(XChatArtifactCard, { props: { artifact: page, streaming: true } });

        expect(card.text()).toBe('Making Open house page2 lines so far');
        await card.setProps({ streaming: false, version: 1, active: true });
        expect(card.text()).toBe('Open house pageVersion 1Open');
        await card.trigger('click');
        expect(card.emitted('open')).toHaveLength(1);
    });
});

describe('useChatArtifacts', () => {
    const part = (id: string, input: unknown, state: XChatToolState = 'output-available'): XChatToolPart => ({ type: 'tool-writePage', toolCallId: id, state, input });
    const chat = (...parts: { type: string }[]) => [{ parts: [{ type: 'text' }, ...parts] }];

    it('puts calls with the same title together as versions', () => {
        const [one, two] = [part('1', { title: 'Page', kind: 'html', content: 'a' }), part('2', { title: 'Page', content: 'b' })];
        const made = useChatArtifacts(chat(one, two, part('3', { title: 'Letter', content: 'c' }), { type: 'tool-other' }), 'writePage');

        expect(made.artifacts.value).toMatchObject([{ id: 'Page', kind: 'html', versions: ['a', 'b'] }, { id: 'Letter', kind: 'markdown', versions: ['c'] }]);

        made.toggle(one);
        expect([made.open.value, made.version.value, made.card(one)?.active, made.card(two)?.active]).toEqual(['Page', 1, true, false]);
        made.toggle(two);
        expect([made.version.value, made.card(two)?.active]).toEqual([undefined, true]);
        made.toggle(two);
        expect(made.open.value).toBeNull();
    });

    it('opens what is being made, once its title is whole', async () => {
        const messages = ref(chat());
        const { artifacts, open, streaming } = useChatArtifacts(messages, 'writePage');

        messages.value = chat(part('1', { title: 'Open ho' }, 'input-streaming'));
        await nextTick();
        expect(artifacts.value).toEqual([]);
        messages.value = chat(part('1', { title: 'Open house', kind: 'html', content: '<h' }, 'input-streaming'));
        await nextTick();
        expect([open.value, streaming.value]).toEqual(['Open house', true]);
        messages.value = chat(part('1', { title: 'Open house', kind: 'html', content: '<h1>' }));
        expect(streaming.value).toBe(false);
    });
});

describe('content', () => {
    it('finds new lines in the middle and at the end', () => {
        expect(markNew('a\nb\nc', 'a\nx\nb\nc\ny')).toBe(' a\n+x\n b\n c\n+y');
        expect(markNew('a\nb', 'a')).toBeUndefined();
        expect(markNew('a', 'b')).toBeUndefined();
        expect(markNew('a\nb', 'a\nb')).toBeUndefined();
    });

    it('names files', () => {
        expect(filenameOf(page)).toBe('open-house-page.html');
        expect(filenameOf(letter)).toBe('letter.md');
        expect(filenameOf({ ...page, kind: 'code', lang: 'php' })).toBe('open-house-page.php');
        expect(filenameOf({ ...page, kind: 'code', title: '???' })).toBe('file.txt');
    });

    it('keeps the doctype first and the line numbers the same', () => {
        const html = framePage('<!DOCTYPE html>\n<p>Hi</p>');

        expect(html.startsWith('<!DOCTYPE html><script>')).toBe(true);
        expect(html.split('\n')).toHaveLength(2);
        expect(framePage('<p>Hi</p>').startsWith('<!doctype html><script>')).toBe(true);
    });
});
