// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { XAudioPlayer } from './audio-player';
import { fitPeaks, madeUpPeaks } from './audio-player/peaks';
import { formatTime, XPlaylist } from './playlist';
import { embedOf, parseCaptions, XVideoChapters, XVideoPlayer, XVideoTranscript } from './video-player';
import { frameAddress } from './video-player/embed';

/** jsdom has no player, so this one only keeps the state a browser would. */
beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout'] });
    const media = HTMLMediaElement.prototype;

    Object.defineProperty(media, 'paused', {
        configurable: true,
        get(this: { on?: boolean }) {
            return !this.on;
        },
    });
    Object.defineProperty(media, 'readyState', { configurable: true, value: 4 });
    media.play = vi.fn(async function (this: HTMLMediaElement & { on?: boolean }) {
        this.on = true;
        this.dispatchEvent(new Event('play'));
        this.dispatchEvent(new Event('playing'));
    });
    media.pause = vi.fn(function (this: HTMLMediaElement & { on?: boolean }) {
        if (this.on) {
            this.on = false;
            this.dispatchEvent(new Event('pause'));
        }
    });
    media.load = vi.fn();
    localStorage.clear();
});

afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
});

/** Tells the player how long the file is. */
async function loaded(wrapper: ReturnType<typeof mount>, selector: 'audio' | 'video', length: number) {
    const element = wrapper.get(selector).element as HTMLMediaElement;

    Object.defineProperty(element, 'duration', { configurable: true, value: length });
    element.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();

    return element;
}

async function ended(element: HTMLMediaElement) {
    element.pause();
    element.dispatchEvent(new Event('ended'));
    await flushPromises();
}

const chapters = [
    { start: 0, title: 'Outside' },
    { start: 40, title: 'Kitchen' },
];
const video = (props: Record<string, unknown> = {}) => mount(XVideoPlayer, { props: { src: '/a.mp4', title: 'A lesson', poster: '/a.webp', ...props }, attachTo: document.body });
const audio = (props: Record<string, unknown> = {}, slots = {}) => mount(XAudioPlayer, { props: { src: '/a.mp3', title: 'An episode', ...props }, slots, attachTo: document.body });

describe('formatTime', () => {
    it('writes minutes, hours and nothing yet', () => {
        expect([0, 65.9, 3725, Number.NaN, Infinity].map(formatTime)).toEqual(['0:00', '1:05', '1:02:05', '0:00', '0:00']);
    });
});

describe('XVideoPlayer', () => {
    it('waits for a press, plays, and moves with the keys', async () => {
        const player = video({ length: 300 });

        expect(player.get('video').attributes('preload')).toBe('none');
        expect(player.text()).toContain('5:00');
        expect(player.find('[role=slider]').exists()).toBe(false);

        await player.get('[aria-label=Play]').trigger('click');
        const element = await loaded(player, 'video', 80);

        await flushPromises();
        expect(player.emitted('update:playing')?.at(-1)).toEqual([true]);
        expect(document.activeElement).toBe(player.element);

        await player.trigger('keydown', { key: 'ArrowRight' });
        expect(element.currentTime).toBe(10);
        await player.trigger('keydown', { key: ' ' });
        expect(element.paused).toBe(true);
        await player.trigger('keydown', { key: 'm' });
        expect(element.muted).toBe(true);
    });

    it('names the chapter on the line, and stops at both ends', async () => {
        const player = video({ chapters });

        await player.get('[aria-label=Play]').trigger('click');
        const element = await loaded(player, 'video', 80);
        const line = player.get('[aria-label="Go to a moment"]');

        await line.trigger('keydown', { key: 'End' });
        expect(element.currentTime).toBe(80);
        await line.trigger('keydown', { key: 'PageDown' });
        expect(line.attributes('aria-valuetext')).toBe('0:50 of 1:20, Kitchen');
        await line.trigger('keydown', { key: 'Home' });
        await line.trigger('keydown', { key: 'ArrowLeft' });
        expect(element.currentTime).toBe(0);
    });

    it('goes to a moment and plays from outside', async () => {
        const player = video({ time: 0, playing: false });
        const element = player.get('video').element as HTMLVideoElement;

        await player.setProps({ time: 40, playing: true });
        await flushPromises();
        expect(element.currentTime).toBe(40);
        expect(element.paused).toBe(false);
        await player.setProps({ playing: false });
        expect(element.paused).toBe(true);
    });

    it('offers to carry on or to start again', async () => {
        const player = video({ resume: 192 });

        expect(player.text()).toContain('You stopped at 3:12');
        await player.findAll('button').find((button) => button.text() === 'Carry on')!.trigger('click');
        expect((player.get('video').element as HTMLVideoElement).currentTime).toBe(192);
        expect(player.text()).not.toContain('You stopped');
    });

    it('counts down to the next one, which plays by itself however late it comes', async () => {
        const player = video({ next: { title: 'Editing' } });

        await player.get('[aria-label=Play]').trigger('click');
        const element = await loaded(player, 'video', 80);

        await ended(element);
        expect(player.text()).toContain('Next in 5');
        expect(player.text()).toContain('Editing');
        await vi.advanceTimersByTimeAsync(5000);
        expect(player.emitted('next')).toHaveLength(1);
        await vi.advanceTimersByTimeAsync(3000);
        expect(player.emitted('next')).toHaveLength(1);

        await player.setProps({ src: '/b.mp4', next: undefined });
        await flushPromises();
        expect(element.paused).toBe(false);
    });

    it('stops the count when people cancel', async () => {
        const player = video({ next: { title: 'Editing' } });

        await player.get('[aria-label=Play]').trigger('click');
        await ended(await loaded(player, 'video', 80));
        await player.findAll('button').find((button) => button.text() === 'Cancel')!.trigger('click');
        await vi.advanceTimersByTimeAsync(9000);
        expect(player.emitted('next')).toBeUndefined();
    });

    it('picks a quality, and keeps the moment and the speed', async () => {
        const src = [
            { src: '/1080.mp4', height: 1080 },
            { src: '/360.mp4', height: 360 },
        ];
        const player = video({ src });

        expect(player.get('video').attributes('src')).toBe('/1080.mp4');
        await player.get('[aria-label=Play]').trigger('click');
        const element = await loaded(player, 'video', 80);

        element.currentTime = 30;
        await player.get('video').trigger('timeupdate');

        await player.get('[aria-label=Settings]').trigger('click');
        expect(player.text()).toContain('Auto, 1080p');
        await player.get('[data-page=quality]').trigger('click');
        await player.findAll('[aria-pressed]').find((button) => button.text() === '360p')!.trigger('click');
        await flushPromises();
        expect(player.get('video').attributes('src')).toBe('/360.mp4');
        element.currentTime = 0;
        await loaded(player, 'video', 80);
        expect(element.currentTime).toBe(30);

        await player.get('[aria-label=Settings]').trigger('click');
        await player.get('[data-page=speed]').trigger('click');
        await player.findAll('[aria-pressed]').find((button) => button.text() === '1.5×')!.trigger('click');
        expect(element.playbackRate).toBe(1.5);
        expect(localStorage.getItem('x-player-speed')).toBe('1.5');
        expect(document.activeElement?.getAttribute('aria-label')).toBe('Settings');
    });

    it('says when it did not load, and tries again', async () => {
        const player = video();

        await player.get('video').trigger('error');
        expect(player.find('[role=alert]').exists()).toBe(false);
        await player.get('[aria-label=Play]').trigger('click');
        await player.get('video').trigger('error');
        expect(player.get('[role=alert]').text()).toContain('This video did not load');
        await player.get('[role=alert] button').trigger('click');
        expect(player.find('[role=alert]').exists()).toBe(false);
    });

    it('loads nothing from YouTube until a press, then steps aside', async () => {
        const player = video({ src: 'https://youtu.be/aqz-KE-bpKQ', length: 635 });

        expect(player.find('iframe').exists()).toBe(false);
        expect(player.find('video').exists()).toBe(false);
        expect(player.text()).toContain('YouTube');
        await player.get('[aria-label=Play]').trigger('click');
        await nextTick();
        expect(player.get('iframe').attributes('src')).toContain('youtube-nocookie.com/embed/aqz-KE-bpKQ');
        expect(player.findAll('button')).toHaveLength(0);
        expect(player.findAll('img')).toHaveLength(0);
    });

    it('starts a YouTube video from a chapter', async () => {
        const player = video({ src: 'https://youtu.be/aqz-KE-bpKQ', time: 0, playing: false });

        await player.setProps({ time: 150, playing: true });
        await nextTick();
        expect(player.get('iframe').attributes('src')).toContain('start=150');
    });

    it('has no serious accessibility problems', async () => {
        vi.useRealTimers();
        const player = video({ chapters, tracks: [{ src: '/a.vtt', lang: 'en', label: 'English' }] });
        const check = async () => (await axe.run(player.element, { rules: { 'color-contrast': { enabled: false } } })).violations.map((violation) => violation.id);

        expect(await check()).toEqual([]);
        await player.get('[aria-label=Play]').trigger('click');
        await loaded(player, 'video', 80);
        await player.get('[aria-label=Settings]').trigger('click');
        expect(await check()).toEqual([]);
    });
});

describe('YouTube and Vimeo addresses', () => {
    it('finds the video', () => {
        for (const address of ['https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'https://www.youtube.com/watch?list=x&v=aqz-KE-bpKQ', 'https://youtu.be/aqz-KE-bpKQ?t=4', 'https://www.youtube.com/shorts/aqz-KE-bpKQ', 'https://m.youtube.com/live/aqz-KE-bpKQ']) {
            expect(embedOf(address)).toEqual({ provider: 'youtube', id: 'aqz-KE-bpKQ' });
        }

        expect(embedOf('https://vimeo.com/1084537')).toEqual({ provider: 'vimeo', id: '1084537', hash: undefined });
        expect(embedOf('https://vimeo.com/1084537/ab12cd')?.hash).toBe('ab12cd');
        expect(embedOf('https://player.vimeo.com/video/1084537?h=ab12cd')?.hash).toBe('ab12cd');
        expect(embedOf('/videos/youtube.com.mp4')).toBeUndefined();
        expect(embedOf('https://example.com/?u=https://youtu.be/aqz-KE-bpKQ')).toBeUndefined();
    });

    it('starts where people stopped', () => {
        expect(frameAddress({ provider: 'youtube', id: 'aqz-KE-bpKQ' }, 48.6)).toContain('start=48');
        expect(frameAddress({ provider: 'vimeo', id: '1', hash: 'ab' }, 48.6)).toMatch(/h=ab#t=48s$/);
    });
});

describe('captions', () => {
    const file = 'WEBVTT\n\nNOTE by us\n\n1\n00:01.500 --> 00:04.000 align:start\n<v Grace>Open the <i>curtains</i>\nfirst.\n\n01:00:02.000 --> 01:00:03.000\nTom &amp; Ada\n';

    it('reads WebVTT and SRT', () => {
        expect(parseCaptions(file)).toEqual([
            { start: 1.5, end: 4, text: 'Open the curtains first.' },
            { start: 3602, end: 3603, text: 'Tom & Ada' },
        ]);
        expect(parseCaptions('1\r\n00:00:01,250 --> 00:00:02,000\r\nHello\r\n')).toEqual([{ start: 1.25, end: 2, text: 'Hello' }]);
    });

    it.each([
        ['<v Grace>Good <i>morning</i>', 'Good morning'],
        ['One <00:00:02.000>two', 'One two'],
        ['I <3 you, and 5 < 6', 'I <3 you, and 5 < 6'],
        ['Hello <script', 'Hello'],
        ['<scr<script>ipt>Hello', 'ipt>Hello'],
        ['<<b>script>Hello', 'script>Hello'],
        ['</<b>script>Hello', 'script>Hello'],
    ])('takes the tags out of %s', (cue, text) => {
        expect(parseCaptions(`00:01.000 --> 00:02.000\n${cue}`)[0]!.text).toBe(text);
    });

    it('marks the line being said, and goes to one', async () => {
        const list = mount(XVideoTranscript, { props: { lines: parseCaptions(file), time: 2 } });

        expect(list.get('[aria-current=true]').text()).toContain('Open the curtains');
        await list.findAll('button')[1]!.trigger('click');
        expect(list.emitted('update:time')).toEqual([[3602]]);
        expect(list.emitted('update:playing')).toEqual([[true]]);
    });
});

describe('XVideoChapters', () => {
    it('follows the time, and goes to a chapter', async () => {
        const list = mount(XVideoChapters, { props: { chapters, time: 0 } });

        expect(list.find('[aria-current=true]').exists()).toBe(false);
        await list.setProps({ time: 41 });
        expect(list.get('[aria-current=true]').text()).toContain('Kitchen');
        await list.findAll('button')[1]!.trigger('click');
        expect(list.emitted('update:time')).toEqual([[40]]);
        expect(list.emitted('update:playing')).toEqual([[true]]);
    });
});

describe('XPlaylist', () => {
    it('opens an item, but not a locked one', async () => {
        const list = mount(XPlaylist, { props: { modelValue: 0, items: [{ title: 'One', done: true }, { title: 'Two', time: 65 }, { title: 'Three', locked: true }] }, attachTo: document.body });
        const [one, two, three] = list.findAll('button');

        expect(one!.attributes('aria-current')).toBe('true');
        expect(one!.text()).toContain('(done)');
        expect(two!.text()).toContain('1:05');
        await two!.trigger('click');
        expect(list.emitted('update:modelValue')).toEqual([[1]]);
        await three!.trigger('click');
        expect(list.emitted('update:modelValue')).toHaveLength(1);
        expect(list.emitted('locked')).toEqual([[2]]);
        vi.useRealTimers();
        expect((await axe.run(list.element)).violations).toEqual([]);
    });
});

describe('XAudioPlayer', () => {
    it('plays, skips and goes through the speeds', async () => {
        const player = audio();
        const element = await loaded(player, 'audio', 60);

        expect(player.text()).toContain('-1:00');
        await player.get('[aria-label=Play]').trigger('click');
        await player.get('[aria-label="Forward 15 seconds"]').trigger('click');
        expect(element.currentTime).toBe(15);
        expect(player.text()).toContain('-0:45');
        await player.get('[aria-label="Speed, 1×"]').trigger('click');
        expect(element.playbackRate).toBe(1.25);
        expect(player.get('[role=slider]').attributes('aria-valuetext')).toBe('0:15 of 1:00');
    });

    it('stops when another one starts', async () => {
        const [first, second] = [audio(), audio({ variant: 'note' })];

        await first.get('[aria-label=Play]').trigger('click');
        await second.get('[aria-label=Play]').trigger('click');
        await flushPromises();
        expect((first.get('audio').element as HTMLAudioElement).paused).toBe(true);
        expect((second.get('audio').element as HTMLAudioElement).paused).toBe(false);
        expect(first.find('[aria-label=Play]').exists()).toBe(true);
    });

    it('plays the next one when it is changed at the end', async () => {
        const player = audio({ onEnd: () => void player.setProps({ src: '/b.mp3' }) });

        await player.get('[aria-label=Play]').trigger('click');
        const element = await loaded(player, 'audio', 60);

        await ended(element);
        expect(player.emitted('end')).toHaveLength(1);
        expect(element.paused).toBe(false);
    });

    it('opens a compact one, and shows the rest', async () => {
        const player = audio({ variant: 'compact' });
        const more = player.get('[aria-expanded]');

        expect(player.find('[aria-label=Download]').exists()).toBe(false);
        await more.trigger('click');
        expect(more.attributes('aria-expanded')).toBe('true');
        expect(player.find('[aria-label=Download]').exists()).toBe(true);
        expect(player.emitted('update:open')).toEqual([[true]]);
    });

    it('knows a recording that has no length of its own', async () => {
        const player = audio({ variant: 'note', length: 14 });

        await loaded(player, 'audio', Infinity);
        expect(player.text()).toContain('0:14');
    });

    it('says when it did not load', async () => {
        const player = audio();

        await player.get('[aria-label=Play]').trigger('click');
        await player.get('audio').trigger('error');
        expect(player.get('[role=alert]').text()).toContain('This recording did not load.');
    });

    it.each(['card', 'compact', 'inline', 'note', 'bar'])('%s has no serious accessibility problems', async (variant) => {
        vi.useRealTimers();
        const player = audio({ variant, open: variant === 'compact', description: 'Shop talk' });

        await loaded(player, 'audio', 60);
        expect((await axe.run(player.element, { rules: { 'color-contrast': { enabled: false } } })).violations.map((violation) => violation.id)).toEqual([]);
    });
});

describe('bars', () => {
    it('fit the room and stay the same for the same title', () => {
        expect(fitPeaks([0.1, 0.9, 0.2, 0.4], 2)).toEqual([0.9, 0.4]);
        expect(fitPeaks([0.5], 3)).toEqual([0.5, 0.5, 0.5]);
        expect(madeUpPeaks('a', 5)).toEqual(madeUpPeaks('a', 5));
    });
});
