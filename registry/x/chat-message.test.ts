// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { XChatMessage, type XChatUIMessage } from './chat-message';

const question: XChatUIMessage = { id: 'q', role: 'user', parts: [{ type: 'text', text: 'How much?' }] };
const answer: XChatUIMessage = { id: 'a', role: 'assistant', parts: [{ type: 'text', text: 'Five.' }, { type: 'tool-writePage', toolCallId: '1', state: 'output-available', input: { title: 'Page' } }] };
const show = (props: Record<string, unknown>, slots = {}) => mount(XChatMessage, { props: props as never, slots, attachTo: document.body });

afterEach(() => document.body.replaceChildren());

describe('XChatMessage', () => {
    it('changes a question in its place', async () => {
        const message = show({ message: question, editable: true });

        await message.get('[aria-label="Edit your question"]').trigger('click');

        const field = message.get('textarea');

        expect(document.activeElement).toBe(field.element);
        expect(message.text()).not.toContain('is kept');
        await field.setValue('How much for two?');
        await field.trigger('keydown', { key: 'Enter', shiftKey: true });
        expect(message.emitted('edit')).toBeUndefined();
        await field.trigger('keydown', { key: 'Enter' });
        expect(message.emitted('edit')).toEqual([['How much for two?', []]]);

        await message.setProps({ versions: 1 });
        await message.get('[aria-label="Edit your question"]').trigger('click');
        expect(message.text()).toContain('The answer you have now is kept.');
        await message.get('textarea').trigger('keydown', { key: 'Escape' });
        expect(message.find('textarea').exists()).toBe(false);
        expect(message.emitted('edit')).toHaveLength(1);
    });

    it('has no buttons under a question unless asked', () => {
        expect(show({ message: question }).find('button').exists()).toBe(false);
        expect(show({ message: question, versions: 2 }).text()).toContain('1 of 2');
    });

    it('goes through versions while an answer is being written', async () => {
        const message = show({ message: answer, versions: 2, version: 2, streaming: true });

        expect(message.find('.x-chat-actions').exists()).toBe(false);
        await message.get('[aria-label="Previous version"]').trigger('click');
        expect(message.emitted('update:version')).toEqual([[1]]);
    });

    it('says when an answer went wrong', async () => {
        const message = show({ role: 'assistant', error: true });

        expect(message.get('[role=alert]').text()).toBe('The answer stopped half way.');
        await message.get('button').trigger('click');
        expect(message.emitted('retry')).toHaveLength(1);
    });

    it('shows a tool your own way', () => {
        const message = show({ message: answer }, { 'tool-writePage': '<template #tool-writePage="{ part }"><i>{{ part.input.title }}</i></template>' });

        expect(message.get('i').text()).toBe('Page');
        expect(message.find('.x-chat-tool').exists()).toBe(false);
    });
});
