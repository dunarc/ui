// @vitest-environment jsdom
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import {
    messageText,
    sourcesOf,
    toolTitle,
    XChatMessage,
    XChatPlan,
    XChatPrompt,
    XChatReasoning,
    XChatResponse,
    XChatTool,
    type XChatUIMessage,
} from './ai-chat';
import { XAiSummary } from './ai-summary';
import { diffWords, XAiWriter } from './ai-writer';
import { XVoiceInput } from './voice-input';

let mounted: VueWrapper[] = [];

function show(...args: Parameters<typeof mount>): VueWrapper {
    const wrapper = mount(args[0], { ...args[1], attachTo: document.body }) as VueWrapper;
    mounted.push(wrapper);

    return wrapper;
}

const button = (label: string) => [...document.querySelectorAll('button')].find((element) => (element.getAttribute('aria-label') ?? element.textContent)!.trim() === label)!;
const noAxeErrors = async () => {
    const { violations } = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });

    return violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`);
};

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
});

afterEach(async () => {
    mounted.forEach((wrapper) => wrapper.unmount());
    mounted = [];
    await flushPromises();
    document.body.replaceChildren();
    vi.useRealTimers();
});

const answer: XChatUIMessage = {
    id: 'a1',
    role: 'assistant',
    parts: [
        { type: 'reasoning', text: 'Look for unpaid invoices.' },
        { type: 'tool-searchInvoices', toolCallId: 't1', state: 'output-available', input: { status: 'unpaid' } },
        { type: 'text', text: 'Three customers owe **$4,400.00**. [1]' },
        { type: 'source-url', sourceId: 's1', url: 'https://example.com/unpaid', title: 'Unpaid invoices' },
    ],
};

describe('chat parts', () => {
    it('puts tool names into plain words', () => {
        expect(toolTitle('searchInvoices')).toBe('Search invoices');
        expect(toolTitle('send_payment-reminders')).toBe('Send payment reminders');
    });

    it('reads the text and sources of a message', () => {
        expect(messageText(answer)).toBe('Three customers owe **$4,400.00**. [1]');
        expect(sourcesOf(answer)).toEqual([{ url: 'https://example.com/unpaid', title: 'Unpaid invoices' }]);
    });
});

describe('XChatResponse', () => {
    it('shows Markdown, and HTML only as text', () => {
        const wrapper = show(XChatResponse, {
            props: { text: '**Bold** and `code`\n\n- one\n- two\n\n<script>alert(1)</script> <b>not bold</b>\n\n[bad](javascript:alert(1)) [good](https://example.com)' },
        });

        expect(wrapper.get('strong').text()).toBe('Bold');
        expect(wrapper.get('code').text()).toBe('code');
        expect(wrapper.findAll('li')).toHaveLength(2);
        expect(wrapper.find('script').exists()).toBe(false);
        expect(wrapper.find('b').exists()).toBe(false);
        expect(wrapper.text()).toContain('<b>not bold</b>');
        expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual(['https://example.com']);
        expect(wrapper.get('a').attributes('rel')).toBe('noopener noreferrer');
    });

    it('turns [1] into a link to the first source', () => {
        const wrapper = show(XChatResponse, { props: { text: 'Blue Harbour owes the most. [1] [3]', sources: [{ url: 'https://example.com/a', title: 'Balances' }] } });
        const link = wrapper.get('a');

        expect(link.attributes('aria-label')).toBe('Source 1: Balances');
        expect(link.attributes('href')).toBe('https://example.com/a');
        expect(wrapper.text()).toContain('[3]');
    });

    it('shows tables with their alignment', () => {
        const wrapper = show(XChatResponse, { props: { text: '| Name | Owed |\n| --- | ---: |\n| Acme | $1 |' } });

        expect(wrapper.findAll('th').map((cell) => cell.text())).toEqual(['Name', 'Owed']);
        expect(wrapper.findAll('td')[1]!.classes()).toContain('text-end');
    });
});

describe('XChatMessage', () => {
    it('shows each part of an answer, its sources and actions', async () => {
        const wrapper = show(XChatMessage, { props: { message: answer, tools: { searchInvoices: { title: 'Find invoices' } } } });

        expect(wrapper.text()).toContain('Thoughts');
        expect(wrapper.text()).toContain('Find invoices');
        expect(wrapper.text()).toContain('Done');
        expect(wrapper.get('[aria-label=Sources]').text()).toContain('1. Unpaid invoices');
        expect(button('Copy')).toBeDefined();

        await wrapper.setProps({ streaming: true });
        expect(document.querySelector('[aria-label="Answer actions"]')).toBeNull();
    });

    it('shows a question in a bubble', () => {
        const wrapper = show(XChatMessage, { props: { message: { id: 'q', role: 'user', parts: [{ type: 'text', text: 'Who owes us?' }] } } });

        expect(wrapper.attributes('data-role')).toBe('user');
        expect(wrapper.text()).toBe('You:Who owes us?');
    });

    it('asks before a tool runs, and passes the answer on', async () => {
        const message: XChatUIMessage = {
            id: 'a2',
            role: 'assistant',
            parts: [{ type: 'tool-sendReminders', toolCallId: 't2', state: 'approval-requested', input: { customers: ['Acme', 'Northwind'] }, approval: { id: 'ap1' } }],
        };
        const wrapper = show(XChatMessage, {
            props: { message, tools: { sendReminders: { approval: (input: unknown) => ({ title: `Send ${(input as { customers: string[] }).customers.length} reminders?`, confirmLabel: 'Send' }) } } },
        });

        expect(wrapper.text()).toContain('Waiting for you');
        expect(wrapper.text()).toContain('Send 2 reminders?');

        button('Send').click();
        await nextTick();
        expect(wrapper.emitted('approve')![0]![0]).toEqual({ id: 'ap1', approved: true });
    });

    it('has no accessibility errors', async () => {
        show(XChatMessage, { props: { message: answer } });

        expect(await noAxeErrors()).toEqual([]);
    });
});

describe('XChatReasoning', () => {
    it('is open while thinking and says how long it took', async () => {
        vi.useFakeTimers();

        const wrapper = show(XChatReasoning, { props: { text: 'Hmm', streaming: true } });

        expect(wrapper.text()).toContain('Thinking');
        expect(wrapper.get('button').attributes('aria-expanded')).toBe('true');

        vi.advanceTimersByTime(3000);
        await wrapper.setProps({ streaming: false });
        expect(wrapper.text()).toContain('Thought for 3 seconds');
        expect(wrapper.get('button').attributes('aria-expanded')).toBe('false');
    });
});

describe('XChatTool and XChatPlan', () => {
    it('says how a tool is going', () => {
        const states = ['input-available', 'output-available', 'output-error', 'output-denied'] as const;

        expect(states.map((state) => show(XChatTool, { props: { title: 'Search', state } }).text())).toEqual(['SearchRunning', 'SearchDone', 'SearchFailed', 'SearchNot allowed']);
    });

    it('counts the steps that are done and marks the current one', () => {
        const wrapper = show(XChatPlan, {
            props: { title: 'Close November', steps: [{ title: 'Match', status: 'done' }, { title: 'Write', status: 'running' }, { title: 'Report' }] },
        });

        expect(wrapper.text()).toContain('1 of 3');
        expect(wrapper.get('[aria-current=step]').text()).toBe('Write, In progress');
    });
});

describe('XChatPrompt', () => {
    it('sends with Enter and empties the box', async () => {
        const wrapper = show(XChatPrompt, { props: { modelValue: 'Hello', 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }), voice: false } });
        const field = wrapper.get('textarea');

        await field.trigger('keydown', { key: 'Enter', shiftKey: true });
        expect(wrapper.emitted('submit')).toBeUndefined();

        await field.trigger('keydown', { key: 'Enter' });
        expect(wrapper.emitted('submit')![0]![0]).toEqual({ text: 'Hello', files: [] });
        expect((wrapper.props() as { modelValue: string }).modelValue).toBe('');
        expect(button('Send').disabled).toBe(true);
    });

    it('becomes a stop button while an answer arrives', async () => {
        const wrapper = show(XChatPrompt, { props: { status: 'streaming', voice: false } });

        button('Stop').click();
        await nextTick();
        expect(wrapper.emitted('stop')).toHaveLength(1);
        expect(button('Send')).toBeUndefined();
    });

    it('takes pasted files', async () => {
        const wrapper = show(XChatPrompt, { props: { voice: false } });
        const file = new File(['x'], 'prices.csv', { type: 'text/csv' });
        const paste = new Event('paste', { bubbles: true, cancelable: true });

        Object.assign(paste, { clipboardData: { files: [file] } });
        wrapper.get('textarea').element.dispatchEvent(paste);
        await nextTick();

        expect(wrapper.get('[aria-label="Attached files"]').text()).toContain('prices.csv');
        expect(button('Remove prices.csv')).toBeDefined();
    });

    it('has no accessibility errors', async () => {
        show(XChatPrompt, { props: { voice: false, models: [{ value: 'fast', label: 'Fast' }] } });

        expect(await noAxeErrors()).toEqual([]);
    });
});

describe('diffWords', () => {
    const show = (before: string, after: string) => diffWords(before, after).map((piece) => (piece.type === 'same' ? piece.text : piece.type === 'removed' ? `[-${piece.text}-]` : `{+${piece.text}+}`)).join('');

    it('marks only the words that changed', () => {
        expect(show('Our shop opens at 9 and closes at 5 on weekdays.', 'Our shop opens at 8 and closes at 6 on weekdays.')).toBe('Our shop opens at [-9-] {+8+} and closes at [-5-] {+6+} on weekdays.');
    });

    it('shows a rewrite as old, then new', () => {
        expect(show('we fix phones fast and cheap', 'Phone repairs at a fair price')).toBe('[-we fix phones fast and cheap-] {+Phone repairs at a fair price+}');
    });
});

describe('XAiWriter', () => {
    async function choose(label: string) {
        button('Write with AI').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        await flushPromises();
        [...document.querySelectorAll('[role=menuitem]')].find((item) => item.textContent!.trim() === label)!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await flushPromises();
    }

    it('rewrites the selected words, then keeps or undoes the change', async () => {
        const rewrite = vi.fn().mockResolvedValue('quickly');
        const wrapper = show(XAiWriter, { props: { modelValue: 'we fix phones fast', 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }), label: 'Description', rewrite } });

        wrapper.get('textarea').element.setSelectionRange(14, 18);
        await choose('Make shorter');

        expect(rewrite).toHaveBeenCalledWith({ action: 'shorter', text: 'fast', language: undefined });
        expect(wrapper.get('[aria-label="Suggested change"]').text()).toBe('we fix phones Removed: fast Added: quickly');
        expect(document.activeElement!.textContent!.trim()).toBe('Keep');

        button('Undo').click();
        await flushPromises();
        expect((wrapper.props() as { modelValue: string }).modelValue).toBe('we fix phones fast');

        await choose('Make shorter');
        button('Keep').click();
        await flushPromises();
        expect((wrapper.props() as { modelValue: string }).modelValue).toBe('quickly');
    });

    it('says so when the rewrite fails, and keeps the text', async () => {
        const wrapper = show(XAiWriter, { props: { modelValue: 'hello', label: 'Description', rewrite: () => Promise.reject(new Error('down')) } });

        await choose('Improve writing');

        expect(wrapper.text()).toContain('The text could not be rewritten. Try again.');
        expect(wrapper.get('textarea').element.value).toBe('hello');
    });
});

describe('XAiSummary', () => {
    it('waits with placeholder lines, then shows when it was written', async () => {
        const wrapper = show(XAiSummary, { props: { title: 'This week', loading: true } });

        expect(wrapper.attributes('aria-busy')).toBe('true');
        expect(wrapper.text()).toContain('Writing the summary');

        await wrapper.setProps({ loading: false, text: 'Payments are up.', updatedAt: new Date(Date.now() - 5 * 60_000) });
        expect(wrapper.get('time').text()).toBe('Updated 5 minutes ago');
        expect(await noAxeErrors()).toEqual([]);
    });
});

describe('XVoiceInput', () => {
    it('is hidden where the browser cannot turn speech into text', async () => {
        const wrapper = show(XVoiceInput);
        await nextTick();

        expect(wrapper.find('button').exists()).toBe(false);
    });

    it('gives back the words that were spoken', async () => {
        let recognition: { onresult: (event: unknown) => void } | undefined;

        Object.assign(window, {
            SpeechRecognition: class {
                constructor() {
                    recognition = this as never;
                }

                start() {}
                abort() {}
            },
            AudioContext: class {
                createAnalyser = () => ({ fftSize: 32, getByteTimeDomainData: () => {} });
                createMediaStreamSource = () => ({ connect: () => {} });
                close = () => Promise.resolve();
            },
        });
        Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) } });

        const wrapper = show(XVoiceInput);
        await nextTick();
        // Vue drops a click that lands in the same millisecond its listener was added, so let a little time pass first.
        await new Promise((resolve) => setTimeout(resolve, 5));

        button('Speak').click();
        // Starting waits for the microphone, which can take more than one flush when the machine is busy.
        await vi.waitFor(() => expect(recognition).toBeDefined());
        recognition!.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'Show every invoice' }], { isFinal: true })] });
        await nextTick();
        expect(wrapper.text()).toContain('Show every invoice');

        button('Use this recording').click();
        await flushPromises();
        expect(wrapper.emitted('result')![0]).toEqual(['Show every invoice']);
        expect(button('Speak')).toBeDefined();

        delete (window as { SpeechRecognition?: unknown }).SpeechRecognition;
    });
});
