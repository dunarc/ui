// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { nextTick, ref } from 'vue';
import { useChatVersions, XChatChoice, XChatVersions } from './chat-versions';

/** A chat of short words, which answers when told to. */
function chat(...start: string[]) {
    const messages = ref(start);
    const status = ref('ready');
    const versions = useChatVersions(messages, status);

    return {
        messages,
        status,
        versions,
        /** Replaces the chat from a message on, as trying again and editing do. */
        async replace(index: number, ...next: string[]) {
            versions.keep(index);
            messages.value = [...messages.value.slice(0, index), ...next];
            await nextTick();
        },
    };
}

describe('useChatVersions', () => {
    it('keeps an answer when another takes its place, and moves between them', async () => {
        const { messages, versions, replace } = chat('q', 'a1');

        expect(versions.of(1)).toEqual({ version: 1, versions: 1 });
        await replace(1, 'a2');
        await replace(1, 'a3');
        expect(versions.of(1)).toEqual({ version: 3, versions: 3 });

        versions.show(1, 1);
        expect(messages.value).toEqual(['q', 'a1']);
        versions.show(1, 2);
        expect(messages.value).toEqual(['q', 'a2']);
        versions.show(1, 3);
        expect(messages.value).toEqual(['q', 'a3']);
    });

    it('brings back what came after a version, with its own versions', async () => {
        const { messages, versions, replace } = chat('q1', 'a1', 'q2', 'b1');

        await replace(3, 'b2');
        await replace(0, 'edited', 'c1');
        expect(versions.of(0)).toEqual({ version: 2, versions: 2 });
        expect(versions.of(3).versions).toBe(1);

        versions.show(0, 1);
        expect(messages.value).toEqual(['q1', 'a1', 'q2', 'b2']);
        expect(versions.of(3)).toEqual({ version: 2, versions: 2 });
        versions.show(3, 1);
        expect(messages.value).toEqual(['q1', 'a1', 'q2', 'b1']);

        versions.show(0, 2);
        expect(messages.value).toEqual(['edited', 'c1']);
        versions.show(0, 1);
        expect(messages.value).toEqual(['q1', 'a1', 'q2', 'b1']);
    });

    it('shows an older answer while a new one is written, without touching it', async () => {
        const { messages, status, versions } = chat('q', 'a1');

        versions.keep(1);
        messages.value = ['q'];
        status.value = 'streaming';
        messages.value = ['q', 'a2 st'];
        await nextTick();

        versions.show(1, 1);
        expect(versions.shown.value).toEqual(['q', 'a1']);
        messages.value = ['q', 'a2 star'];
        expect(versions.shown.value).toEqual(['q', 'a1']);

        // Going back finds it where it is now.
        versions.show(1, 2);
        expect(versions.shown.value).toEqual(['q', 'a2 star']);

        versions.show(1, 1);
        messages.value = ['q', 'a2 done'];
        status.value = 'ready';
        await nextTick();
        expect(messages.value).toEqual(['q', 'a1']);
        versions.show(1, 2);
        expect(messages.value).toEqual(['q', 'a2 done']);
    });

    it('follows a new answer through an edited question', async () => {
        const { messages, status, versions } = chat('q1', 'a1');

        versions.keep(0);
        messages.value = ['q2'];
        status.value = 'submitted';
        await nextTick();
        versions.show(0, 1);
        messages.value = ['q2', 'b1'];
        status.value = 'streaming';
        await nextTick();
        expect(versions.shown.value).toEqual(['q1', 'a1']);
        status.value = 'ready';
        await nextTick();
        versions.show(0, 2);
        expect(messages.value).toEqual(['q2', 'b1']);
    });

    it('drops a try that gave no answer', async () => {
        const { messages, versions, replace } = chat('q', 'a1');

        await replace(1);
        expect(versions.of(1)).toEqual({ version: 2, versions: 2 });
        // Trying again uses the same place.
        await replace(1);
        expect(versions.of(1).versions).toBe(2);

        versions.show(1, 1);
        expect(messages.value).toEqual(['q', 'a1']);
        expect(versions.of(1)).toEqual({ version: 1, versions: 1 });
    });

    it('starts again for another chat', async () => {
        const { versions, replace } = chat('q', 'a1');

        await replace(1, 'a2');
        versions.clear();
        expect(versions.of(1)).toEqual({ version: 1, versions: 1 });
    });
});

describe('XChatVersions', () => {
    it('moves with the arrows and keeps the focus at the ends', async () => {
        const view = mount(XChatVersions, { props: { total: 2, modelValue: 1, 'onUpdate:modelValue': (value: number | undefined) => view.setProps({ modelValue: value }) }, attachTo: document.body });
        const [previous, next] = view.findAll('button');

        expect(previous!.attributes('aria-disabled')).toBe('true');
        next!.element.focus();
        await next!.trigger('click');
        expect(view.text()).toBe('2 of 2');
        await next!.trigger('click');
        expect(view.text()).toBe('2 of 2');
        expect(document.activeElement).toBe(next!.element);
        expect((await axe.run(view.element, { rules: { region: { enabled: false } } })).violations).toEqual([]);
        view.unmount();
    });

    it('hides for a single version', () => {
        expect(mount(XChatVersions, { props: { total: 1 } }).find('button').exists()).toBe(false);
        expect(mount(XChatVersions, { props: { total: 1, always: true } }).text()).toBe('1 of 1');
    });
});

describe('XChatChoice', () => {
    it('chooses one of two answers', async () => {
        const view = mount(XChatChoice, { props: { answers: ['Short.', 'A **longer** one.'] }, attachTo: document.body });

        await view.findAll('button')[1]!.trigger('click');
        expect(view.emitted('update:modelValue')).toEqual([[1]]);
        await view.setProps({ modelValue: 1 });
        expect(view.findAll('button').map((button) => [button.text(), button.attributes('aria-pressed')])).toEqual([['Choose A', 'false'], ['Chosen', 'true']]);
        expect((await axe.run(view.element, { rules: { region: { enabled: false } } })).violations).toEqual([]);
        view.unmount();
    });
});
