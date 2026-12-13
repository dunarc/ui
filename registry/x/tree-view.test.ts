// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { XTreeView } from './tree-view';
import type { XTreeId, XTreeItem } from './tree-view';

const files: XTreeItem[] = [
    {
        id: 'app',
        label: 'app',
        children: [
            { id: 'app/InvoiceController.php', label: 'InvoiceController.php' },
            { id: 'app/notes.md', label: 'notes.md' },
        ],
    },
    { id: 'composer.json', label: 'composer.json' },
    { id: 'logo.png', label: 'logo.png', disabled: true },
];

const permissions: XTreeItem[] = [
    {
        id: 'invoices',
        label: 'Invoices',
        children: [
            { id: 'invoices.view', label: 'View' },
            { id: 'invoices.send', label: 'Create and send' },
            { id: 'invoices.delete', label: 'Delete' },
        ],
    },
    { id: 'reports', label: 'Reports' },
];

const wrappers: VueWrapper[] = [];

function mountTree(props: Record<string, unknown> & { items: XTreeItem[] }) {
    const wrapper = mount(XTreeView, { props: { label: 'Files', ...props }, attachTo: document.body });
    wrappers.push(wrapper);

    return wrapper;
}

/** The row for a label. */
const row = (wrapper: VueWrapper, label: string) => wrapper.findAll('[role="treeitem"]').find((item) => item.text().includes(label))!;
const labels = (wrapper: VueWrapper) => wrapper.findAll('[role="treeitem"]').map((item) => item.text());

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe('XTreeView', () => {
    it('renders a named tree of rows with their levels', async () => {
        const wrapper = mountTree({ items: files, expanded: ['app'] });

        const tree = wrapper.get('[role="tree"]');
        expect(tree.attributes('aria-label')).toBe('Files');
        expect(tree.attributes('aria-multiselectable')).toBeUndefined();
        expect(row(wrapper, 'app').attributes('aria-checked')).toBeUndefined();
        expect(labels(wrapper)).toEqual(['app', 'InvoiceController.php', 'notes.md', 'composer.json', 'logo.png']);
        expect(row(wrapper, 'app').attributes()).toMatchObject({ 'aria-level': '1', 'aria-expanded': 'true' });
        expect(row(wrapper, 'notes.md').attributes('aria-level')).toBe('2');
        expect(row(wrapper, 'composer.json').attributes('aria-expanded')).toBeUndefined();
        expect(row(wrapper, 'logo.png').attributes('aria-disabled')).toBe('true');
    });

    it('draws one guide line for each level above a row', () => {
        const wrapper = mountTree({ items: files, expanded: ['app'] });

        expect(row(wrapper, 'app').findAll('.bg-border')).toHaveLength(0);
        expect(row(wrapper, 'notes.md').findAll('.bg-border')).toHaveLength(1);
    });

    it('opens and closes a folder on click and keeps v-model:expanded in step', async () => {
        const wrapper = mountTree({ items: files, 'onUpdate:expanded': (ids: XTreeId[]) => wrapper.setProps({ expanded: ids }) });

        expect(labels(wrapper)).toEqual(['app', 'composer.json', 'logo.png']);
        await row(wrapper, 'app').trigger('click');
        expect(wrapper.emitted('update:expanded')!.at(-1)).toEqual([['app']]);
        expect(labels(wrapper)).toContain('notes.md');

        await row(wrapper, 'app').trigger('click');
        expect(wrapper.emitted('update:expanded')!.at(-1)).toEqual([[]]);
        expect(labels(wrapper)).not.toContain('notes.md');
    });

    it('opens with the right arrow and closes with the left arrow', async () => {
        const wrapper = mountTree({ items: files, 'onUpdate:expanded': (ids: XTreeId[]) => wrapper.setProps({ expanded: ids }) });

        await row(wrapper, 'app').trigger('keydown', { key: 'ArrowRight' });
        expect(row(wrapper, 'app').attributes('aria-expanded')).toBe('true');
        await row(wrapper, 'app').trigger('keydown', { key: 'ArrowLeft' });
        expect(row(wrapper, 'app').attributes('aria-expanded')).toBe('false');
    });

    it('selects one row by id through v-model', async () => {
        const wrapper = mountTree({ items: files, modelValue: 'composer.json', 'onUpdate:modelValue': (id: XTreeId) => wrapper.setProps({ modelValue: id }) });

        expect(row(wrapper, 'composer.json').attributes('aria-selected')).toBe('true');
        await row(wrapper, 'app').trigger('click');
        expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual(['app']);
        expect(row(wrapper, 'composer.json').attributes('aria-selected')).toBe('false');

        // Clicking the selected row again keeps it selected.
        await row(wrapper, 'app').trigger('click');
        expect(row(wrapper, 'app').attributes('aria-selected')).toBe('true');
    });

    it('emits open when a file is clicked or has Enter pressed, but not for folders or disabled rows', async () => {
        const wrapper = mountTree({ items: files });

        await row(wrapper, 'composer.json').trigger('click');
        expect(wrapper.emitted('open')).toEqual([[files[1]]]);

        await row(wrapper, 'composer.json').trigger('keydown', { key: 'Enter' });
        expect(wrapper.emitted('open')).toHaveLength(2);

        await row(wrapper, 'composer.json').trigger('keydown', { key: ' ' });
        await row(wrapper, 'app').trigger('click');
        await row(wrapper, 'logo.png').trigger('click');
        expect(wrapper.emitted('open')).toHaveLength(2);
    });

    it('renders and animates rows with real transitions', async () => {
        const wrapper = mount(XTreeView, {
            props: { label: 'Files', items: files, 'onUpdate:expanded': (ids: XTreeId[]) => wrapper.setProps({ expanded: ids }) },
            global: { stubs: { transition: false, 'transition-group': false } },
        });
        wrappers.push(wrapper);

        await row(wrapper, 'app').trigger('click');
        expect(labels(wrapper)).toContain('notes.md');
        await row(wrapper, 'app').trigger('click');
        // Closing rows stay until their animation ends.
        await vi.waitFor(() => expect(labels(wrapper)).toEqual(['app', 'composer.json', 'logo.png']));
    });

    it('picks a file icon from the extension unless the item has its own', () => {
        const Custom = { name: 'CustomIcon', render: () => null };
        const wrapper = mountTree({ items: [...files, { id: 'x', label: 'x.php', icon: Custom }], expanded: ['app'] });
        const icon = (label: string) => row(wrapper, label).findAllComponents({ name: 'XIcon' }).at(-1)!.props();

        expect(icon('app').name).toBe('folderOpen');
        expect(icon('InvoiceController.php').name).toBe('fileCode');
        expect(icon('notes.md').name).toBe('fileText');
        expect(icon('composer.json').name).toBe('fileJson');
        expect(icon('logo.png').name).toBe('fileImage');
        expect(icon('x.php').icon).toBe(Custom);
    });

    describe('with checkboxes', () => {
        function mountChecks(modelValue: XTreeId[]) {
            const wrapper = mountTree({
                items: permissions,
                selection: 'multiple',
                expanded: ['invoices'],
                modelValue,
                'onUpdate:modelValue': (ids: XTreeId[]) => wrapper.setProps({ modelValue: ids }),
                'onUpdate:expanded': (ids: XTreeId[]) => wrapper.setProps({ expanded: ids }),
            });

            return wrapper;
        }
        const check = (wrapper: VueWrapper, label: string) => row(wrapper, label).get('[data-tree-check]');
        const last = (wrapper: VueWrapper) => [...(wrapper.emitted('update:modelValue')!.at(-1)![0] as XTreeId[])].sort();

        it('shows a folder as partly ticked when some of its rows are', () => {
            const wrapper = mountChecks(['invoices.view', 'invoices.send']);

            expect(wrapper.get('[role="tree"]').attributes('aria-multiselectable')).toBe('true');
            expect(check(wrapper, 'Invoices').attributes('data-state')).toBe('indeterminate');
            expect(check(wrapper, 'View').attributes('data-state')).toBe('checked');
            expect(check(wrapper, 'Delete').attributes('data-state')).toBe('unchecked');
            expect(row(wrapper, 'Invoices').attributes('aria-checked')).toBe('mixed');
            expect(row(wrapper, 'View').attributes('aria-checked')).toBe('true');
            expect(row(wrapper, 'Reports').attributes('aria-checked')).toBe('false');
        });

        it('ticks the folder once every row inside is ticked', async () => {
            const wrapper = mountChecks(['invoices.view', 'invoices.send']);

            await row(wrapper, 'Delete').trigger('click');
            expect(last(wrapper)).toEqual(['invoices', 'invoices.delete', 'invoices.send', 'invoices.view']);
            expect(check(wrapper, 'Invoices').attributes('data-state')).toBe('checked');
            expect(row(wrapper, 'Invoices').attributes('aria-checked')).toBe('true');
        });

        it('ticks and clears every row inside when the folder box is clicked', async () => {
            const wrapper = mountChecks([]);

            await check(wrapper, 'Invoices').trigger('click');
            expect(last(wrapper)).toEqual(['invoices', 'invoices.delete', 'invoices.send', 'invoices.view']);
            expect(row(wrapper, 'Invoices').attributes('aria-expanded')).toBe('true');

            await check(wrapper, 'Invoices').trigger('click');
            expect(last(wrapper)).toEqual([]);
        });

        it('opens a folder without ticking it when its name is clicked', async () => {
            const wrapper = mountChecks([]);

            await row(wrapper, 'Invoices').trigger('click');
            expect(row(wrapper, 'Invoices').attributes('aria-expanded')).toBe('false');
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });

        it('ticks with Space from the keyboard', async () => {
            const wrapper = mountChecks([]);

            await row(wrapper, 'Reports').trigger('keydown', { key: ' ' });
            expect(last(wrapper)).toEqual(['reports']);
            expect(wrapper.emitted('open')).toBeUndefined();
        });
    });

    describe('loading when opened', () => {
        const lazy: XTreeItem[] = [{ id: 'receipts', label: 'Receipts 2026', hasChildren: true }];

        it('marks the folder as openable, shows a loading row, and loads only once', async () => {
            let finish!: (items: XTreeItem[]) => void;
            const load = vi.fn(() => new Promise<XTreeItem[]>((resolve) => (finish = resolve)));
            const wrapper = mountTree({ items: lazy, load, 'onUpdate:expanded': (ids: XTreeId[]) => wrapper.setProps({ expanded: ids }) });

            expect(row(wrapper, 'Receipts 2026').attributes('aria-expanded')).toBe('false');
            await row(wrapper, 'Receipts 2026').trigger('click');
            await nextTick();
            expect(load).toHaveBeenCalledWith(lazy[0]);
            expect(row(wrapper, 'Receipts 2026').attributes('aria-busy')).toBe('true');
            expect(wrapper.get('[role="status"]').text()).toBe('Loading…');

            finish([{ id: 'r1', label: 'March.pdf' }]);
            await flushPromises();
            expect(wrapper.find('[role="status"]').exists()).toBe(false);
            expect(row(wrapper, 'March.pdf').attributes('aria-level')).toBe('2');
            expect(row(wrapper, 'Receipts 2026').attributes('aria-busy')).toBeUndefined();

            await row(wrapper, 'Receipts 2026').trigger('click');
            await row(wrapper, 'Receipts 2026').trigger('click');
            await flushPromises();
            expect(labels(wrapper)).toContain('March.pdf');
            expect(load).toHaveBeenCalledTimes(1);
        });

        it('loads a folder that starts open', async () => {
            const load = vi.fn(async () => [{ id: 'r1', label: 'March.pdf' }]);
            const wrapper = mountTree({ items: lazy, load, expanded: ['receipts'] });

            await flushPromises();
            expect(load).toHaveBeenCalledTimes(1);
            expect(labels(wrapper)).toContain('March.pdf');
        });

        it('closes the folder again when loading fails, so the next open retries', async () => {
            const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([{ id: 'r1', label: 'March.pdf' }]);
            const wrapper = mountTree({ items: lazy, load, 'onUpdate:expanded': (ids: XTreeId[]) => wrapper.setProps({ expanded: ids }) });

            await row(wrapper, 'Receipts 2026').trigger('click');
            await flushPromises();
            expect(row(wrapper, 'Receipts 2026').attributes('aria-expanded')).toBe('false');

            await row(wrapper, 'Receipts 2026').trigger('click');
            await flushPromises();
            expect(load).toHaveBeenCalledTimes(2);
            expect(labels(wrapper)).toContain('March.pdf');
        });
    });
});
