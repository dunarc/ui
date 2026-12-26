// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { clampCrop, cropForRatio, outputSize, resizeCrop, straightenScale } from './media-library/edit';
import { checkFile, columnStyle, unwrap, unwrapPage } from './media-library/media';
import {
    acceptsMedia,
    defaultQuery,
    defineMediaLibrary,
    describeMedia,
    filterMedia,
    formatDuration,
    mediaKind,
    useMediaUploads,
    XMediaChooser,
    XMediaFileList,
    xMediaLabels,
    XMediaLibrary,
    type XMediaFile,
} from './media-library';

const files: XMediaFile[] = [
    { id: 1, name: 'living-room.jpg', url: '/living-room.jpg', mime: 'image/jpeg', size: 1_800_000, width: 4000, height: 2667, alt: 'A grey sofa', createdAt: '2026-12-12', uploadedBy: 'Ada Okafor' },
    { id: 2, name: 'house-tour.mp4', url: '/house-tour.mp4', mime: 'video/mp4', size: 24_000_000, duration: 42, createdAt: '2026-12-11', uploadedBy: 'Kelechi Obi' },
    { id: 3, name: 'kitchen.jpg', url: '/kitchen.jpg', mime: 'image/jpeg', size: 1_200_000, createdAt: '2026-12-10', uploadedBy: 'Ada Okafor', usages: [{ label: 'Listing: 3-bed flat in Lekki' }] },
    { id: 4, name: 'price-list-2027.pdf', url: '/price-list.pdf', size: 380_000, pages: 4, createdAt: '2026-12-08', uploadedBy: 'Ada Okafor' },
    { id: 5, name: 'delivery-terms.docx', url: '/terms.docx', size: 64_000, createdAt: '2026-12-05', uploadedBy: 'Kelechi Obi' },
];

const fileOf = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { type });

const wrappers: VueWrapper[] = [];

function track<T extends VueWrapper>(wrapper: T): T {
    wrappers.push(wrapper);

    return wrapper;
}

beforeAll(() => {
    globalThis.ResizeObserver = globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    } as never;
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
    document.body.innerHTML = '';
    localStorage.clear();
});

describe('media helpers', () => {
    it('works out the kind of file from its type or its name', () => {
        expect(mediaKind({ name: 'a.bin', mime: 'image/png' })).toBe('image');
        expect(mediaKind({ name: 'clip.MOV' })).toBe('video');
        expect(mediaKind({ name: 'terms.docx' })).toBe('word');
        expect(mediaKind({ name: 'prices.csv' })).toBe('excel');
        expect(mediaKind({ name: 'notes.txt' })).toBe('file');
        expect(acceptsMedia({ name: 'kitchen.jpg' }, 'image/*')).toBe(true);
        expect(acceptsMedia({ name: 'terms.docx' }, 'image/*,.pdf')).toBe(false);
    });

    it('describes a file in one line', () => {
        expect(describeMedia(files[0]!, xMediaLabels.kinds)).toBe('Image · 1.7 MB · 4000×2667');
        expect(describeMedia(files[1]!, xMediaLabels.kinds)).toBe('Video · 22.9 MB · 0:42');
        expect(describeMedia(files[3]!, xMediaLabels.kinds)).toBe('PDF · 371 KB · 4 pages');
        expect(formatDuration(3725)).toBe('1:02:05');
    });

    it('searches, filters and sorts in the browser', () => {
        const query = defaultQuery();

        expect(filterMedia(files, { ...query, search: 'sofa' }).map((file) => file.id)).toEqual([1]);
        expect(filterMedia(files, { ...query, kinds: ['image'] }).map((file) => file.id)).toEqual([1, 3]);
        expect(filterMedia(files, { ...query, from: '2026-12-09', to: '2026-12-11' }).map((file) => file.id)).toEqual([2, 3]);
        expect(filterMedia(files, { ...query, uploadedBy: 'Kelechi Obi' }).map((file) => file.id)).toEqual([2, 5]);
        expect(filterMedia(files, { ...query, sort: 'largest' })[0]!.id).toBe(2);
        expect(filterMedia(files, { ...query, sort: 'name' })[0]!.name).toBe('delivery-terms.docx');
        expect(filterMedia(files, { ...query, accept: 'image/*' })).toHaveLength(2);
    });

    it('turns a file away for its type or its size before sending it', () => {
        const words = { type: xMediaLabels.wrongType, size: xMediaLabels.tooLarge };

        expect(checkFile(fileOf('tour.mov', 3 * 1024 * 1024, 'video/quicktime'), { maxSize: 2 }, words)).toBe('Too large: 3 MB. The limit is 2 MB.');
        expect(checkFile(fileOf('terms.docx', 10, ''), { accept: 'image/*' }, words)).toBe("DOCX files can't be added here.");
        expect(checkFile(fileOf('ok.png', 10, 'image/png'), { accept: 'image/*', maxSize: 2 }, words)).toBeUndefined();
    });

    it('reads axios responses, Laravel pages and plain lists', async () => {
        const response = { data: { data: files.slice(0, 2), total: 9 }, status: 200, headers: {} };

        expect(await unwrapPage(response)).toEqual({ files: files.slice(0, 2), total: 9 });
        expect(await unwrapPage({ data: files.slice(0, 1), meta: { total: 4 } })).toEqual({ files: files.slice(0, 1), total: 4 });
        expect(await unwrapPage(Promise.resolve(files))).toEqual({ files, total: 5 });
        expect(await unwrap({ data: files[0] })).toEqual(files[0]);
        expect(defineMediaLibrary({ list: (query) => [query.page] }).list(defaultQuery())).toEqual([1]);
    });
    it('turns columns into a count at each width, each taking the one below when left out', () => {
        const counts = (columns: Parameters<typeof columnStyle>[0]) => Object.values(columnStyle(columns)).map(Number);

        expect(counts(6)).toEqual([6, 6, 6, 6, 6]);
        expect(counts({ md: 4, xl: 8 })).toEqual([2, 2, 4, 4, 8]);
        expect(counts({ base: 1, sm: 3, lg: 20 })).toEqual([1, 3, 3, 12, 12]);
        expect(columnStyle({ base: 1 })['--x-media-cols-xl']).toBe('1');
    });
});

describe('image edit', () => {
    it('fits a ratio inside the frame, centred', () => {
        expect(cropForRatio(1, { width: 4000, height: 2000 })).toEqual({ x: 0.25, y: 0, width: 0.5, height: 1 });
        expect(cropForRatio(0, { width: 4000, height: 2000 })).toEqual({ x: 0, y: 0, width: 1, height: 1 });
    });

    it('keeps the ratio while a corner is dragged, and keeps the box inside', () => {
        const square = cropForRatio(1, { width: 4000, height: 2000 });
        const bigger = resizeCrop(square, 'se', 0.1, 0, 1, 2);

        expect(bigger.width * 2).toBeCloseTo(bigger.height * 1);
        expect(bigger.y + bigger.height).toBeLessThanOrEqual(1);
        expect(clampCrop({ x: 0.9, y: -0.2, width: 0.5, height: 0.5 })).toEqual({ x: 0.5, y: 0, width: 0.5, height: 0.5 });
    });

    it('swaps the sides on a quarter turn and grows a tilted picture to fill its frame', () => {
        expect(outputSize(3600, 2400, { turns: 1, straighten: 0, flipX: false, flipY: false, crop: { x: 0, y: 0, width: 0.5, height: 1 } })).toEqual({ width: 1200, height: 3600 });
        expect(straightenScale(100, 100, 0)).toBe(1);
        expect(straightenScale(100, 100, 45)).toBeCloseTo(Math.SQRT2);
    });
});

describe('useMediaUploads', () => {
    it('checks each file, sends the rest with their progress, and keeps the saved file', async () => {
        const done = vi.fn();
        let finish: (file: XMediaFile) => void = () => {};
        const upload = vi.fn((_file: File, { progress }: { progress: (value: number | { loaded: number; total: number }) => void }) => {
            progress({ loaded: 50, total: 200 });

            return new Promise<XMediaFile>((resolve) => (finish = resolve));
        });
        const queue = useMediaUploads({ upload, maxSize: 1, accept: 'image/*', onDone: done });

        queue.add([fileOf('garden.jpg', 10, 'image/jpeg'), fileOf('tour.mov', 2 * 1024 * 1024, 'video/quicktime')]);

        const [tour, garden] = queue.items.value;

        expect(tour).toMatchObject({ name: 'tour.mov', status: 'failed', refused: true });
        expect(garden).toMatchObject({ name: 'garden.jpg', status: 'uploading', progress: 25, preview: 'blob:preview' });
        expect(upload).toHaveBeenCalledTimes(1);
        expect(queue.active.value).toBe(1);

        finish({ id: 9, name: 'garden.jpg', url: '/garden.jpg' });
        await flushPromises();

        expect(queue.items.value[1]).toMatchObject({ status: 'done', progress: 100, result: { id: 9 } });
        expect(done).toHaveBeenCalledWith({ id: 9, name: 'garden.jpg', url: '/garden.jpg' }, expect.anything());
    });

    it('sends two at a time, and tries a failed one again', async () => {
        const calls: string[] = [];
        let fail = true;
        const queue = useMediaUploads({
            upload: async (file) => {
                calls.push(file.name);

                if (file.name === 'b.jpg' && fail) {
                    fail = false;
                    throw new Error('offline');
                }

                return { id: file.name, name: file.name, url: `/${file.name}` };
            },
        });

        queue.add(['a.jpg', 'b.jpg', 'c.jpg'].map((name) => fileOf(name, 1, 'image/jpeg')));
        expect(calls).toEqual(['a.jpg', 'b.jpg']);
        await flushPromises();

        const b = queue.items.value.find((item) => item.name === 'b.jpg')!;

        expect(b).toMatchObject({ status: 'failed', error: 'Upload failed' });
        expect(calls).toEqual(['a.jpg', 'b.jpg', 'c.jpg']);

        queue.retry(b.key);
        await flushPromises();
        expect(b.status).toBe('done');

        queue.clear();
        expect(queue.items.value).toEqual([]);
    });
});

describe('XMediaLibrary', () => {
    const mountPage = (props: Record<string, unknown> = {}) => track(mount(XMediaLibrary, { props: { files, remember: false, ...props }, attachTo: document.body }));
    const names = (wrapper: VueWrapper) => wrapper.findAll('[data-media-item]').map((tile) => tile.text().split(/\s{2,}|\n/)[0]!.trim());

    it('shows the files it is given, searches them in the browser, and pages them', async () => {
        const wrapper = mountPage({ perPage: 2 });

        expect(wrapper.text()).toContain('5 files');
        expect(wrapper.findAll('[data-media-item]')).toHaveLength(2);
        expect(wrapper.text()).toContain('Showing 2 of 5');

        await wrapper.findAll('button').find((button) => button.text() === 'Load more')!.trigger('click');
        expect(wrapper.findAll('[data-media-item]')).toHaveLength(4);

        await wrapper.get('input[type="search"]').setValue('kitchen');
        expect(wrapper.findAll('[data-media-item]')).toHaveLength(1);
        expect(wrapper.text()).toContain('1 file');
    });

    it('sets the grid columns when asked, and fits as many as it can when not', () => {
        const grid = (props: object) => track(mount(XMediaLibrary, { props: { files, remember: false, ...props } })).find('ul[aria-label="Media library"]');

        expect(grid({}).attributes('style')).toBeUndefined();
        expect(grid({ columns: { base: 1, xl: 8 } }).attributes('style')).toContain('--x-media-cols-xl: 8');
        expect(grid({ columns: { base: 1, xl: 8 } }).classes().join(' ')).toContain('xl:grid-cols-[repeat(var(--x-media-cols-xl),minmax(0,1fr))]');
    });

    it('sits in one card as a panel, with no title, a footer with the size, and badges on files', async () => {
        const badged = files.map((file) => (file.id === 4 ? { ...file, badge: 'In a comment' } : file));
        const wrapper = mountPage({ files: badged, variant: 'panel', totalSize: 27_444_000, onUpload: () => {} });

        expect(wrapper.find('h2').exists()).toBe(false);
        expect(wrapper.classes()).toContain('rounded-card');
        expect(wrapper.text()).toContain('5 files · 26.2 MB');
        expect(wrapper.text()).toContain('Drop files anywhere on this page to add them.');
        expect(wrapper.findAll('[data-media-item]').find((tile) => tile.text().includes('price-list-2027.pdf'))!.text()).toContain('In a comment');
        expect(wrapper.find('button[aria-label="Sort by: Newest first"]').exists()).toBe(true);

        // The page keeps its title, and has no sort menu or footer.
        const page = mountPage();
        expect(page.get('h2').text()).toBe('Media library');
        expect(page.find('button[aria-label^="Sort by"]').exists()).toBe(false);
        expect(page.text()).not.toContain('Drop files anywhere');
    });

    it('offers no upload or delete when nothing handles them', () => {
        const wrapper = mountPage();

        expect(wrapper.text()).not.toContain('Add media file');
        expect(wrapper.find('input[type="file"]').exists()).toBe(true);
    });

    it('ticks a range with Shift, and asks for DELETE when a file is in use', async () => {
        const remove = vi.fn();
        const wrapper = mountPage({ onRemove: remove });

        await wrapper.findAll('button').find((button) => button.text() === 'Select')!.trigger('click');

        const tiles = wrapper.findAll('[data-media-item]');

        await tiles[0]!.trigger('click');
        await tiles[2]!.trigger('click', { shiftKey: true });
        expect(tiles.slice(0, 4).map((tile) => tile.attributes('aria-pressed'))).toEqual(['true', 'true', 'true', 'false']);
        expect(wrapper.text()).toContain('3 selected');

        await wrapper.findAll('button').find((button) => button.text() === 'Delete')!.trigger('click');
        await flushPromises();

        const dialog = document.querySelector('[role="alertdialog"]')!;

        expect(dialog.textContent).toContain('Delete 3 files?');
        expect(dialog.textContent).toContain('1 of them are in use');

        const confirm = [...dialog.querySelectorAll('button')].find((button) => button.textContent?.includes('Delete 3 files'))!;

        expect(confirm.disabled).toBe(true);

        const phrase = dialog.querySelector('input')!;

        phrase.value = 'DELETE';
        phrase.dispatchEvent(new Event('input'));
        await nextTick();
        confirm.click();
        await flushPromises();
        expect(remove).toHaveBeenCalledWith([1, 2, 3]);
    });

    it('moves between files with the arrow keys', async () => {
        const wrapper = mountPage();
        const tiles = wrapper.findAll('[data-media-item]');

        expect(tiles.map((tile) => tile.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1', '-1']);

        (tiles[0]!.element as HTMLElement).focus();
        await tiles[0]!.trigger('keydown', { key: 'ArrowRight' });
        expect(document.activeElement).toBe(tiles[1]!.element);
        await tiles[1]!.trigger('keydown', { key: 'End' });
        expect(document.activeElement).toBe(tiles[4]!.element);
    });

    it('fetches, uploads and deletes through the library', async () => {
        let stored = [...files];
        const library = defineMediaLibrary({
            list: vi.fn(async (query) => ({ data: filterMedia(stored, query), total: stored.length })),
            upload: vi.fn(async (file: File) => ({ id: 99, name: file.name, url: `/${file.name}`, mime: file.type })),
            remove: vi.fn(async (ids: (string | number)[]) => {
                stored = stored.filter((file) => !ids.includes(file.id));
            }),
        });
        const wrapper = track(mount(XMediaLibrary, { props: { library, remember: false }, attachTo: document.body }));

        await flushPromises();
        expect(library.list).toHaveBeenCalledWith(expect.objectContaining({ search: '', page: 1, perPage: 24 }));
        expect(names(wrapper)).toHaveLength(5);

        const input = wrapper.get('input[type="file"]');

        Object.defineProperty(input.element, 'files', { value: [fileOf('peppers.jpg', 10, 'image/jpeg')], configurable: true });
        await input.trigger('change');
        await flushPromises();

        expect(library.upload).toHaveBeenCalledWith(expect.any(File), expect.objectContaining({ folder: null }));
        expect(wrapper.findAll('[data-media-item]')).toHaveLength(6);
        expect(wrapper.text()).toContain('6 files');
        expect(document.querySelector('.x-upload-dock')?.textContent).toContain('1 file uploaded');
    });

    it('has no accessibility errors in the grid or the list', async () => {
        const wrapper = mountPage({ onUpload: () => {} });

        for (const view of ['grid', 'list']) {
            if (view === 'list') {
                await wrapper.findAll('button').find((button) => button.text() === 'List')!.trigger('click');
            }

            const { violations } = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });

            expect(violations.map((violation) => violation.id)).toEqual([]);
        }
    });
});

describe('XMediaFileList', () => {
    it('lists files with their type, size, who added them and when, opening each in a new tab', async () => {
        const wrapper = track(mount(XMediaFileList, { props: { files: files.slice(3) } }));
        // Dates show once the list is in the browser.
        await nextTick();
        const rows = wrapper.findAll('li');

        expect(wrapper.get('ul').attributes('aria-label')).toBe('Files');
        expect(rows).toHaveLength(2);
        expect(rows[0]!.text()).toContain('PDF');
        expect(rows[0]!.text()).toContain('price-list-2027.pdf');
        expect(rows[0]!.text()).toContain('371 KB · Ada ·');
        expect(rows[0]!.get('a').attributes()).toMatchObject({ href: '/price-list.pdf', target: '_blank', rel: 'noopener' });
        expect(rows[1]!.text()).toContain('DOCX');
    });

    it('writes dates in the browser only, as the server does not know the reader\'s language', async () => {
        const file: XMediaFile = { ...files[3]!, createdAt: '2026-12-04T12:00:00Z' };
        const date = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(file.createdAt!));
        const html = await renderToString(createSSRApp({ render: () => h(XMediaFileList, { files: [file] }) }));

        expect(html).toContain('371 KB · Ada');
        expect(html).not.toContain(date);

        const wrapper = track(mount(XMediaFileList, { props: { files: [file] } }));
        await nextTick();

        expect(wrapper.get('li').text()).toContain(`371 KB · Ada · ${date}`);
    });

    it('sends rows to your own page, and says when there are none', async () => {
        const open = vi.fn((_file: XMediaFile, event: MouseEvent) => event.preventDefault());
        const wrapper = track(mount(XMediaFileList, { props: { files: files.slice(0, 1), href: (file: XMediaFile) => `/files/${file.id}`, onOpen: open } }));

        expect(wrapper.get('a').attributes('href')).toBe('/files/1');
        expect(wrapper.get('a').attributes('target')).toBeUndefined();
        await wrapper.get('a').trigger('click');
        expect(open).toHaveBeenCalledWith(files[0], expect.anything());

        const empty = track(mount(XMediaFileList, { props: { files: [], emptyText: 'Nothing shared yet' } }));
        expect(empty.text()).toBe('Nothing shared yet');
    });
});

describe('XMediaChooser', () => {
    it('lists only the files that fit, keeps the order they were picked in, and stops at max', async () => {
        const pick = vi.fn();
        const Host = defineComponent(() => {
            const open = ref(true);

            return () => h(XMediaChooser, { open: open.value, 'onUpdate:open': (value: boolean) => (open.value = value), files, accept: 'image/*', max: 1, exclude: [], onPick: pick });
        });

        track(mount(Host, { attachTo: document.body }));
        await flushPromises();

        const tiles = [...document.querySelectorAll<HTMLButtonElement>('.x-media-chooser [data-media-item]')];

        expect(tiles.map((tile) => tile.querySelector('[title]')?.textContent)).toEqual(['living-room.jpg', 'kitchen.jpg']);
        expect(document.querySelector('.x-media-chooser h2')?.textContent).toBe('Choose images');

        tiles[1]!.click();
        await nextTick();
        tiles[0]!.click();
        await nextTick();

        const add = [...document.querySelectorAll('.x-media-chooser button')].find((button) => button.textContent?.trim() === 'Use this image') as HTMLButtonElement;

        add.click();
        expect(pick).toHaveBeenCalledWith([expect.objectContaining({ id: 1 })]);
    });

    it('picks several in order and says how many more fit', async () => {
        const pick = vi.fn();

        track(mount(XMediaChooser, { props: { open: true, files, max: 3, exclude: [3], onPick: pick }, attachTo: document.body }));
        await flushPromises();

        const tiles = [...document.querySelectorAll<HTMLButtonElement>('.x-media-chooser [data-media-item]')];

        tiles[3]!.click();
        await nextTick();
        tiles[2]!.click();
        await nextTick();
        tiles[0]!.click();
        await nextTick();

        expect(tiles[2]!.getAttribute('aria-disabled')).toBe('true');
        expect(document.querySelector('.x-media-chooser footer')?.textContent).toContain('2 chosen · 1 more fit');

        tiles[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        expect(pick).toHaveBeenCalledWith([expect.objectContaining({ id: 4 }), expect.objectContaining({ id: 1 })]);
    });
    it('searches stock photos a page at a time, says when nothing matches, and links the credit', async () => {
        const photo = (id: number) => ({ id: `p${id}`, url: `/stock-${id}.jpg`, alt: `Kitchen ${id}`, author: { name: 'Jakob Owens', url: 'https://unsplash.com/@jakobowens1?utm_source=test&utm_medium=referral' }, site: { name: 'Unsplash', url: 'https://unsplash.com/?utm_source=test&utm_medium=referral' } });
        const search = vi.fn((text: string, page: number) => (text === 'kitchen' ? { results: [photo(page * 2 - 1), photo(page * 2)], total: 3 } : []));
        const library = defineMediaLibrary({ list: (query) => filterMedia(files, query), stock: { search, save: vi.fn() } });

        track(mount(XMediaChooser, { props: { open: true, library, sources: ['stock'] }, attachTo: document.body }));
        await flushPromises();

        [...document.querySelectorAll<HTMLButtonElement>('.x-media-chooser button')].find((button) => button.textContent?.trim() === 'Stock photos')!.click();
        await flushPromises();

        const input = document.querySelector<HTMLInputElement>('.x-media-chooser input[type="search"]')!;
        const submit = async (text: string) => {
            input.value = text;
            input.dispatchEvent(new Event('input'));
            input.form!.dispatchEvent(new Event('submit'));
            await flushPromises();
        };

        await submit('lagoon');
        expect(document.querySelector('.x-media-chooser [role="status"]')?.textContent).toBe('No photos match "lagoon". Try another word.');

        await submit('kitchen');
        expect(search).toHaveBeenLastCalledWith('kitchen', 1);
        expect(document.querySelectorAll('.x-media-chooser li button')).toHaveLength(2);

        const author = document.querySelector<HTMLAnchorElement>('.x-media-chooser li a')!;

        expect(author.textContent).toBe('Jakob Owens');
        expect(author.href).toContain('utm_medium=referral');
        expect(author.closest('span')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Photo by Jakob Owens on Unsplash');

        [...document.querySelectorAll<HTMLButtonElement>('.x-media-chooser button')].find((button) => button.textContent?.trim() === 'Load more')!.click();
        await flushPromises();

        expect(search).toHaveBeenLastCalledWith('kitchen', 2);
        expect(document.querySelectorAll('.x-media-chooser li button')).toHaveLength(4);
    });
});
