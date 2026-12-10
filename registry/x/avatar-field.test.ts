// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { XAvatarField, xAvatarPresets } from './avatar-field';

async function violations(): Promise<string[]> {
    const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });

    return result.violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`);
}

const show = (props: Record<string, unknown>) => mount(XAvatarField, { props: { name: 'Ada Lovelace', ...props }, attachTo: document.body });

describe('XAvatarField', () => {
    it.each(['row', 'centered', 'drop-zone', 'logo', 'cover', 'presets'])('%s has no accessibility errors, with and without a photo', async (variant) => {
        for (const src of [null, '/ada.jpg']) {
            const wrapper = show({ variant, src, cover: '/cover.jpg', error: src ? 'Choose one under 5 MB.' : undefined });

            expect(wrapper.get('[role="group"]').attributes()).toMatchObject(variant === 'centered' || variant === 'cover' ? { 'aria-label': 'Photo' } : {});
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
