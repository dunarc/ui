// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { answersToText, XChatQuestion, type XChatAnswer, type XChatQuestionItem } from './chat-question';
import { XChatMessage } from './chat-message';

const questions: XChatQuestionItem[] = [
    {
        question: 'Which currency?',
        options: [{ label: 'Naira', suggested: true }, { label: 'US dollar', value: 'usd' }],
    },
    {
        question: 'Who should review it?',
        multiple: true,
        other: false,
        options: [{ label: 'Amara' }, { label: 'Kwame' }, { label: 'Zainab' }],
    },
];

const show = (props: Record<string, unknown>) => mount(XChatQuestion, { props, attachTo: document.body });
type Card = ReturnType<typeof show>;
const button = (card: Card, text: string) => card.findAll('button').find((item) => item.text() === text)!;
const row = (card: Card, text: string) => card.findAll('[role=radio], [role=checkbox]').find((item) => item.text().startsWith(text))!;

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
});

afterEach(() => document.body.replaceChildren());

describe('XChatQuestion', () => {
    it('asks one question after the other and gives every answer', async () => {
        const card = show({ questions });

        expect(button(card, 'Next').attributes('disabled')).toBeDefined();
        await row(card, 'US dollar').trigger('click');
        await button(card, 'Next').trigger('click');

        expect(card.text()).toContain('2 of 2');
        expect(document.activeElement?.textContent).toContain('Who should review it?');

        // Picked out of order, given in the order they are listed.
        await row(card, 'Zainab').trigger('click');
        await row(card, 'Amara').trigger('click');
        await button(card, 'Send').trigger('click');

        expect(card.emitted('answer')).toEqual([
            [
                [
                    { question: 'Which currency?', answers: ['usd'], skipped: false },
                    { question: 'Who should review it?', answers: ['Amara', 'Zainab'], skipped: false },
                ],
            ],
        ]);
        card.unmount();
    });

    it('takes a typed answer only once there is one', async () => {
        const card = show({ questions: [questions[0]] });

        await row(card, 'Something else').trigger('click', { detail: 1 });
        await card.vm.$nextTick();
        expect(document.activeElement?.tagName).toBe('INPUT');
        expect(button(card, 'Send').attributes('disabled')).toBeDefined();

        await card.get('input').setValue(' Euro ');
        await card.get('input').trigger('keydown', { key: 'Enter' });

        expect((card.emitted('answer')![0]![0] as XChatAnswer[])[0]!.answers).toEqual(['Euro']);
        card.unmount();
    });

    it('goes back with the answer kept, and skips', async () => {
        const card = show({ questions });

        await row(card, 'Naira').trigger('click');
        await button(card, 'Next').trigger('click');
        await button(card, 'Back').trigger('click');
        expect(row(card, 'Naira').attributes('aria-checked')).toBe('true');

        await button(card, 'Skip').trigger('click');
        await button(card, 'Skip').trigger('click');

        expect((card.emitted('answer')![0]![0] as XChatAnswer[]).map((answer) => answer.skipped)).toEqual([true, true]);
        card.unmount();
    });

    it('picks with the number keys, but not from the text box', async () => {
        const card = show({ questions: [questions[1]] });

        await card.trigger('keydown', { key: '1' });
        await card.trigger('keydown', { key: '2' });
        expect(button(card, 'Send 2 answers')).toBeDefined();
        await card.trigger('keydown', { key: '2' });
        expect(row(card, 'Kwame').attributes('aria-checked')).toBe('false');
        card.unmount();

        const other = show({ questions: [questions[0]] });

        await other.trigger('keydown', { key: '3' });
        await other.get('input').trigger('keydown', { key: '1' });
        expect(row(other, 'Something else').attributes('aria-checked')).toBe('true');
        other.unmount();
    });

    it('waits while the questions arrive, half written or not there yet', () => {
        const card = show({ streaming: true, questions: [{ question: 'Which', options: [{ label: 'Naira' }, {}] }] });

        expect(card.attributes('aria-busy')).toBe('true');
        expect(card.findAll('[role=radio]')).toHaveLength(1);
        expect(button(card, 'Send').attributes('disabled')).toBeDefined();
        card.unmount();
        show({ streaming: true, questions: [] }).unmount();
    });

    it('becomes a record of the answers', async () => {
        const answers = [
            { question: 'Which currency?', answers: ['Naira'], skipped: false },
            { question: 'When?', answers: [], skipped: true },
        ];
        const card = show({ questions });

        button(card, 'Skip').element.focus();
        await card.setProps({ answers });
        await card.vm.$nextTick();

        expect(card.findAll('dd').map((item) => item.text())).toEqual(['Naira', 'Skipped']);
        expect(document.activeElement).toBe(card.element);
        expect(answersToText(answers)).toBe('Which currency?\nNaira\n\nWhen?\nSkipped');

        await card.setProps({ answers: answers.slice(1) });
        expect(card.text()).toBe('You skipped this');
        card.unmount();
    });

    it('has no accessibility errors', async () => {
        for (const props of [{ questions }, { questions: [questions[1]] }, { questions, streaming: true }, { answers: [{ question: 'When?', answers: ['Now'], skipped: false }] }]) {
            const card = show(props);
            const { violations } = await axe.run(card.element, { rules: { 'color-contrast': { enabled: false } } });

            expect(violations.map(({ id }) => id)).toEqual([]);
            card.unmount();
        }
    });
});

describe('XChatMessage', () => {
    const part = { type: 'tool-askQuestions', toolCallId: 't1', state: 'input-available', input: { questions: [questions[0]] } } as const;
    const message = (parts: unknown[]) => ({ id: '1', role: 'assistant', parts }) as never;
    const tools = { askQuestions: { question: true as const } };

    it('asks a tool\'s questions, and shows its answers', async () => {
        const wrapper = mount(XChatMessage, { props: { message: message([part]), tools } });

        expect(wrapper.find('.x-chat-tool').exists()).toBe(false);
        await wrapper.findAll('[role=radio]')[0]!.trigger('click');
        await wrapper.findAll('button').find((item) => item.text() === 'Send')!.trigger('click');

        const answers = [{ question: 'Which currency?', answers: ['Naira'], skipped: false }];

        expect(wrapper.emitted('answer')).toEqual([[answers, part]]);
        await wrapper.setProps({ message: message([{ ...part, state: 'output-available', output: answers }]) });
        expect(wrapper.get('dd').text()).toBe('Naira');
    });

    it('shows a tool that failed as a tool', () => {
        const wrapper = mount(XChatMessage, { props: { message: message([{ ...part, state: 'output-error', errorText: 'No' }]), tools } });

        expect(wrapper.find('.x-chat-tool').exists()).toBe(true);
        expect(wrapper.find('.x-chat-question').exists()).toBe(false);
    });
});
