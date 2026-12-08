// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { XCode } from './code-block';
import { copyText, diffLines, parseLines, terminalLines } from './code-block/lines';
import { convertCommand } from './code-block/package-manager';

const writeText = vi.fn().mockResolvedValue(undefined);

beforeEach(() => {
    writeText.mockClear();
    localStorage.clear();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
});

describe('package managers', () => {
    it.each([
        ['npx dunarc add drawer', 'pnpm dlx dunarc add drawer', 'yarn dlx dunarc add drawer', 'bunx dunarc add drawer'],
        ['npm install -D shiki', 'pnpm add -D shiki', 'yarn add -D shiki', 'bun add -d shiki'],
        ['npm i', 'pnpm install', 'yarn install', 'bun install'],
        ['npm run dev', 'pnpm run dev', 'yarn run dev', 'bun run dev'],
        ['composer install\n$ npm i zod', 'composer install\n$ pnpm add zod', 'composer install\n$ yarn add zod', 'composer install\n$ bun add zod'],
    ])('translates %j', (npm, pnpm, yarn, bun) => {
        expect([convertCommand(npm, 'npm'), convertCommand(npm, 'pnpm'), convertCommand(npm, 'yarn'), convertCommand(npm, 'bun')]).toEqual([npm, pnpm, yarn, bun]);
    });

    it.each(['php artisan test', 'npm i -g dunarc', 'npm i && npm run dev', 'npm run dev -- --host', 'npm create vue', 'npx -y dunarc'])('leaves %j alone', (command) => {
        expect(convertCommand(command, 'pnpm')).toBeUndefined();
    });
});

describe('lines', () => {
    it('reads changes written by hand and from git', () => {
        for (const code of ['a({\n-  b: 1,\n+  b: 2,\n  c: 3,\n})', ' a({\n-  b: 1,\n+  b: 2,\n   c: 3,\n })']) {
            expect(copyText(diffLines(code))).toBe('a({\n  b: 2,\n  c: 3,\n})');
            expect(diffLines(code).map((line) => line.sign)).toEqual(['', '−', '+', '', '']);
        }
    });

    it('copies commands without what they printed', () => {
        expect(copyText(terminalLines('$ npm i\nadded 3 packages\n$ npm run \\\n  dev\nready'))).toBe('npm i\nnpm run \\\n  dev');
        expect(terminalLines('# Install\nnpm i \\\n  zod').map((line) => line.sign)).toEqual(['', '$', '']);
    });

    it('reads line ranges', () => {
        expect([...parseLines('4-6, 9')]).toEqual([4, 5, 6, 9]);
    });
});

describe('XCode', () => {
    it('colours the code and copies it', async () => {
        const wrapper = mount(XCode, { props: { filename: 'a.ts', code: 'const a = 1;\n\nconst b = 2;\n', lineNumbers: false } });

        expect(wrapper.get('pre').text()).toBe('const a = 1;\n\nconst b = 2;');
        await vi.waitFor(() => expect(wrapper.get('pre').html()).toContain('var(--destructive-ink)'));
        expect(wrapper.get('pre').text()).toBe('const a = 1;\n\nconst b = 2;');

        await wrapper.get('button').trigger('click');
        await flushPromises();
        expect(writeText).toHaveBeenCalledWith('const a = 1;\n\nconst b = 2;');
        expect(wrapper.get('[role=status]').text()).toBe('Copied');
    });

    it('still copies on a local site without the clipboard API', async () => {
        Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
        document.execCommand = vi.fn().mockReturnValue(true);

        const wrapper = mount(XCode, { props: { code: 'a' }, attachTo: document.body });

        await wrapper.get('button').trigger('click');
        await flushPromises();
        expect(document.execCommand).toHaveBeenCalledWith('copy');
        expect(wrapper.get('[role=status]').text()).toBe('Copied');
        expect(wrapper.find('textarea').exists()).toBe(false);
        wrapper.unmount();
    });

    it('remembers the package manager for every command', async () => {
        const first = mount(XCode, { props: { terminal: true, code: 'npx dunarc init' }, attachTo: document.body });
        const second = mount(XCode, { props: { terminal: true, code: 'npm i zod' }, attachTo: document.body });

        await first.findAll('[role=tab]')[1]!.trigger('mousedown', { button: 0 });
        expect(first.get('pre').text()).toContain('pnpm dlx dunarc init');
        expect(second.get('pre').text()).toContain('pnpm add zod');
        expect(localStorage.getItem('package-manager')).toBe('pnpm');

        await first.findAll('[role=tab]')[0]!.trigger('mousedown', { button: 0 });
        first.unmount();
        second.unmount();
    });

    it('shows a title in place of tabs when a terminal has a file name', () => {
        const wrapper = mount(XCode, { props: { terminal: true, filename: 'Terminal', code: 'npx dunarc init' } });

        expect(wrapper.find('[role=tab]').exists()).toBe(false);
        expect(wrapper.text()).toContain('Terminal');
    });

    it('switches files, and opens a long one', async () => {
        const files = [
            { filename: 'a.vue', code: '<A />' },
            { filename: 'b.txt', code: '1\n2\n3' },
        ];
        const wrapper = mount(XCode, { props: { files, collapse: 2, lineNumbers: false }, attachTo: document.body });

        await wrapper.findAll('[role=tab]')[1]!.trigger('mousedown', { button: 0 });
        expect(wrapper.get('pre').text()).toBe('1\n2');

        await wrapper.get('[aria-expanded]').trigger('click');
        expect(wrapper.get('pre').text()).toBe('1\n2\n3');
        wrapper.unmount();
    });

    it('sends the code in server-rendered pages', async () => {
        expect(await renderToString(createSSRApp({ render: () => h(XCode, { filename: 'a.ts', code: 'const a = 1;' }) }))).toContain('const a = 1;');
    });
});
