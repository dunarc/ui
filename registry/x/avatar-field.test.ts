// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { XAvatarField, xAvatarPresets } from './avatar-field';

async function violations(): Promise<string[]> {
    const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });

    return result.violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`);
}

const show = (props: Record<string, unknown>) => mount(XAvatarField, { props: { name: 'Ada Lovelace', ...props }, attachTo: document.body });

describe('XAvatarField', () => {
    it.each(['row', 'setting', 'centered', 'drop-zone', 'logo', 'cover', 'presets'])('%s has no accessibility errors, with and without a photo', async (variant) => {
        for (const src of [null, '/ada.jpg']) {
            const wrapper = show({ variant, src, cover: '/cover.jpg', error: src ? 'Choose one under 5 MB.' : undefined });

            expect(wrapper.get('[role="group"]').attributes()).toMatchObject(['setting', 'centered', 'cover'].includes(variant) ? { 'aria-label': 'Photo' } : {});
            expect(await violations()).toEqual([]);
            wrapper.unmount();
        }
    });

    it('turns away a picture that is too large, when dropped', async () => {
        const wrapper = show({ variant: 'drop-zone', maxSize: 1 });
        const file = new File([new Uint8Array(2 * 1024 * 1024)], 'big.png', { type: 'image/png' });

        await wrapper.get('[role="group"]').trigger('drop', { dataTransfer: { files: [file] } });

        expect(wrapper.text()).toContain('Choose a photo smaller than 1 MB.');
        expect(wrapper.emitted('upload')).toBeUndefined();
        wrapper.unmount();
    });

    it('turns away a picture narrower than min-pixels', async () => {
        const original = globalThis.createImageBitmap;
        globalThis.createImageBitmap = (async () => ({ width: 200, height: 900, close: () => undefined })) as unknown as typeof createImageBitmap;
        const wrapper = show({ variant: 'drop-zone', minPixels: 256 });
        const file = new File([new Uint8Array(10)], 'small.png', { type: 'image/png' });

        await wrapper.get('[role="group"]').trigger('drop', { dataTransfer: { files: [file] } });
        await flushPromises();

        expect(wrapper.text()).toContain('Choose a photo at least 256 pixels across.');
        globalThis.createImageBitmap = original;
        wrapper.unmount();
    });

    it('shows the label and hint beside the photo in the setting look', () => {
        const wrapper = show({ variant: 'setting', label: 'Profile photo', hint: 'Shown next to your name.', src: '/ada.jpg' });

        expect(wrapper.text()).toContain('Profile photo');
        expect(wrapper.text()).toContain('Shown next to your name.');
        expect(wrapper.get('[aria-label="Change photo"]').text()).toBe('Change');
        expect(wrapper.get('[aria-label="Remove photo"]').text()).toBe('Remove');
        wrapper.unmount();
    });

    it('is about a logo when the setting look is square', async () => {
        const wrapper = show({ variant: 'setting', shape: 'square', label: 'Team logo', src: '/halcyon.png' });

        expect(wrapper.get('[aria-label="Change logo"]').text()).toBe('Change');
        expect(wrapper.get('.x-avatar').element.parentElement!.className).toContain('rounded-[1.125rem]');

        await wrapper.get('[aria-label="Remove logo"]').trigger('click');

        expect(document.body.textContent).toContain('Remove this logo?');
        expect(document.body.textContent).toContain('The initials will show instead.');
        wrapper.unmount();
    });

    it('opens the studio crop window, with a way to choose another picture', async () => {
        const wrapper = show({ cropStyle: 'studio' });
        const file = new File([new Uint8Array(10)], 'ada.png', { type: 'image/png' });

        await wrapper.get('[role="group"]').trigger('drop', { dataTransfer: { files: [file] } });
        await flushPromises();

        expect(document.body.textContent).toContain('Choose another');
        wrapper.unmount();
    });

    it('talks about a logo, and asks before removing it', async () => {
        const wrapper = show({ variant: 'logo', src: '/logo.png', label: 'Logo' });

        expect(wrapper.text()).toContain('Change logo');
        expect(wrapper.text()).toContain('Square, at least 256 pixels wide');

        await wrapper.findAll('button').find((button) => button.text() === 'Remove')!.trigger('click');
        expect(document.body.textContent).toContain('Remove this logo?');
        wrapper.unmount();
    });

    it('shows upload progress, says it once, then shows the tick', async () => {
        const wrapper = show({ progress: 64 });

        expect(wrapper.text()).toContain('Uploading 64%');
        expect(wrapper.get('[role="status"]').text()).toBe('Uploading the photo');
        expect(wrapper.find('circle[stroke-dasharray="64 100"]').exists()).toBe(true);

        await wrapper.setProps({ progress: 90 });
        expect(wrapper.get('[role="status"]').text()).toBe('Uploading the photo');

        await wrapper.setProps({ progress: null, saved: true, src: '/ada.jpg' });
        expect(wrapper.get('[role="status"]').text()).toBe('The photo is saved');
        expect(wrapper.find('.dunarc-icon-check').exists()).toBe(true);
        wrapper.unmount();
    });

    it('offers a menu to change or remove a photo from the camera button', () => {
        const withPhoto = show({ variant: 'centered', src: '/ada.jpg' });

        expect(withPhoto.find('button[aria-label="Photo options"]').attributes('aria-haspopup')).toBe('menu');
        withPhoto.unmount();

        const without = show({ variant: 'cover' });

        expect(without.find('button[aria-label="Add a photo"]').exists()).toBe(true);
        expect(without.text()).toContain('Add a cover');
        without.unmount();
    });

    it('names each preset and says which is chosen', () => {
        const wrapper = show({ variant: 'presets', src: '/ada.jpg' });
        const buttons = wrapper.findAll('button[aria-pressed]');

        expect(buttons.map((button) => button.attributes('aria-label'))).toEqual([...xAvatarPresets.map((preset) => preset.label), 'Change photo']);
        expect(buttons.at(-1)!.attributes('aria-pressed')).toBe('true');
        wrapper.unmount();
    });
});
