// @vitest-environment jsdom
import { mount, type VueWrapper } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { XTerminal, type XTerminalLine, type XTerminalStep } from './terminal';
import { durationText, parseOutput, rowsText, toRows } from './terminal/lines';

let mounted: VueWrapper[] = [];

function show(...args: Parameters<typeof mount>): VueWrapper {
    const wrapper = mount(args[0], { ...args[1], attachTo: document.body }) as VueWrapper;
    mounted.push(wrapper);

    return wrapper;
}

const noAxeErrors = async () => {
    const { violations } = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });

    return violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`);
};

afterEach(() => {
    mounted.forEach((wrapper) => wrapper.unmount());
    mounted = [];
});

describe('terminal lines', () => {
    it('reads commands, tones and line breaks', () => {
        const rows = toRows(['$ npm run deploy', { text: '✓ Done', tone: 'success' }, 'one\ntwo']);

        expect(rows.map((row) => row.command)).toEqual([true, false, false, false]);
        expect(rows[0]!.parts).toEqual([{ text: 'npm run deploy', tone: 'strong' }]);
        expect(rows[1]!.parts[0]!.tone).toBe('success');
        expect(rowsText(rows)).toBe('$ npm run deploy\n✓ Done\none\ntwo');
    });

    it('turns colour codes into theme tones, and drops the rest', () => {
        const [row] = parseOutput('\x1b[44;37m INFO \x1b[39;49m Running \x1b[32;1mDONE\x1b[0m \x1b[2K\x1b[38;5;208mx\x1b[0m');

        expect(row!.parts).toEqual([
            { text: ' INFO ', tone: 'info' },
            { text: ' Running ', tone: undefined },
            { text: 'DONE', tone: 'success' },
            { text: ' ', tone: undefined },
            { text: 'x', tone: undefined },
        ]);
    });

    it('keeps a colour across lines, and lets a carriage return rewrite a line', () => {
        const rows = parseOutput('\x1b[31mfirst\nsecond\x1b[0m\r\nloading 10%\rloading 100%\n');

        expect(rows.map((row) => row.parts.map((part) => [part.text, part.tone]))).toEqual([[['first', 'error']], [['second', 'error']], [['loading 100%', undefined]]]);
    });

    it('puts raw output after the lines', () => {
        expect(rowsText(toRows(['$ php artisan migrate'], 'Migrated'))).toBe('$ php artisan migrate\nMigrated');
    });

    it('writes durations like a person would', () => {
        expect([durationText(14), durationText(75), durationText('about a minute'), durationText(undefined)]).toEqual(['14s', '1m 15s', 'about a minute', '']);
    });
});

describe('XTerminal', () => {
    it('says how the command ended', async () => {
        const wrapper = show(XTerminal, { props: { title: 'Deploy', lines: ['$ npm run deploy'], running: true } });

        expect(wrapper.find('[role="status"]').text()).toBe('Running');
        expect(wrapper.find('.x-terminal-cursor').exists()).toBe(true);

        await wrapper.setProps({ running: false, exitCode: 0, duration: 14 });
        expect(wrapper.find('[role="status"]').text()).toBe('Finished in 14s');
        expect(wrapper.find('.x-terminal-cursor').exists()).toBe(false);

        await wrapper.setProps({ exitCode: 1 });
        expect(wrapper.find('[role="status"]').text()).toBe('Failed, exit code 1');
        expect(await noAxeErrors()).toEqual([]);
    });

    it('has no header without a title, and the output can take focus', async () => {
        const wrapper = show(XTerminal, { props: { lines: ['$ '], cursor: true } });

        expect(wrapper.find('button').exists()).toBe(false);
        expect(wrapper.find('[data-scroll]').attributes('tabindex')).toBe('0');
        expect(await noAxeErrors()).toEqual([]);
    });

    it('runs typed commands, brings them back with Up, and clears', async () => {
        let lines: XTerminalLine[] = ['Type help to see the commands.'];
        const wrapper = show(XTerminal, {
            props: { title: 'Console', interactive: true, clearable: true, lines, 'onUpdate:lines': (value: XTerminalLine[]) => wrapper.setProps({ lines: (lines = value) }) },
        });
        const input = wrapper.find('input');

        await input.setValue('status');
        await wrapper.find('form').trigger('submit');

        expect(wrapper.emitted('command')).toEqual([['status']]);
        expect(lines.at(-1)).toEqual({ text: 'status', command: true });
        expect((input.element as HTMLInputElement).value).toBe('');

        await input.trigger('keydown', { key: 'ArrowUp' });
        expect((input.element as HTMLInputElement).value).toBe('status');

        await wrapper.find('button[aria-label="Clear"]').trigger('click');
        expect(lines).toEqual([]);
        expect(wrapper.emitted('clear')).toHaveLength(1);
        expect(await noAxeErrors()).toEqual([]);
    });

    it('waits for a running command before taking the next one', async () => {
        const wrapper = show(XTerminal, { props: { interactive: true, running: true } });

        await wrapper.find('input').setValue('help');
        await wrapper.find('form').trigger('submit');

        expect(wrapper.emitted('command')).toBeUndefined();
    });

    it('opens a step when it runs, and closes it when it finishes', async () => {
        const steps = (build: XTerminalStep['status']): XTerminalStep[] => [
            { title: 'Install packages', status: 'done', duration: 12, lines: ['added 412 packages'] },
            { title: 'Build', status: build, lines: ['Compiling 1,284 modules'] },
        ];
        const wrapper = show(XTerminal, { props: { title: 'Build 218', steps: steps('running'), running: true } });
        const triggers = () => wrapper.findAll('button[aria-expanded]');

        expect(triggers().map((trigger) => trigger.attributes('aria-expanded'))).toEqual(['false', 'true']);
        expect(triggers()[0]!.text()).toContain('Install packages, Done');

        await wrapper.setProps({ steps: steps('done') });
        await nextTick();
        expect(triggers()[1]!.attributes('aria-expanded')).toBe('false');

        await wrapper.setProps({ steps: steps('failed') });
        expect(triggers()[1]!.attributes('aria-expanded')).toBe('true');
        expect(await noAxeErrors()).toEqual([]);
    });
});
