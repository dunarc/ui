import { onBeforeUnmount, watch } from 'vue';
import type { Ref } from 'vue';

export interface XVideoEmbed {
    provider: 'youtube' | 'vimeo';
    id: string;
    /** The second part of the address of an unlisted Vimeo video. */
    hash?: string;
}

interface YouTubePlayer {
    playVideo: () => void;
    pauseVideo: () => void;
    seekTo: (seconds: number, load: boolean) => void;
    getCurrentTime: () => number;
    getDuration: () => number;
}

interface VimeoPlayer {
    play: () => Promise<void>;
    pause: () => Promise<void>;
    setCurrentTime: (seconds: number) => Promise<number>;
    getDuration: () => Promise<number>;
    on: (event: string, listener: (data: { seconds: number }) => void) => void;
}

type PlayerWindow = Window & {
    YT?: { Player?: new (frame: HTMLIFrameElement, options: { events: Record<string, (event: { data: number }) => void> }) => YouTubePlayer };
    onYouTubeIframeAPIReady?: () => void;
    Vimeo?: { Player: new (frame: HTMLIFrameElement) => VimeoPlayer };
};

/** What the rest of the player asks of a video on another site. */
interface Remote {
    play: () => void;
    pause: () => void;
    seek: (seconds: number) => void;
}

/** The video behind a YouTube or Vimeo address, or nothing for a file. */
export function embedOf(address: string): XVideoEmbed | undefined {
    const youtube = /^(?:https?:)?\/\/(?:www\.|m\.|music\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(address);

    if (youtube) {
        return { provider: 'youtube', id: youtube[1]! };
    }

    const vimeo = /^(?:https?:)?\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/|channels\/\w+\/)?(\d+)(?:\/(\w+)|\?(?:.*&)?h=(\w+))?/.exec(address);

    return vimeo ? { provider: 'vimeo', id: vimeo[1]!, hash: vimeo[2] ?? vimeo[3] } : undefined;
}

/** The address for the frame, which starts by itself because someone has just pressed play. */
export function frameAddress(embed: XVideoEmbed, start: number): string {
    const from = Math.floor(start);

    if (embed.provider === 'youtube') {
        const query = new URLSearchParams({ autoplay: '1', enablejsapi: '1', playsinline: '1', rel: '0', origin: location.origin });

        if (from) {
            query.set('start', String(from));
        }

        return `https://www.youtube-nocookie.com/embed/${embed.id}?${query}`;
    }

    const query = new URLSearchParams({ autoplay: '1', playsinline: '1', dnt: '1' });

    if (embed.hash) {
        query.set('h', embed.hash);
    }

    return `https://player.vimeo.com/video/${embed.id}?${query}${from ? `#t=${from}s` : ''}`;
}

/** Adds a script once, and waits until `ready` finds what it brings. */
function loadScript<T>(src: string, ready: () => T | undefined): Promise<T> {
    return new Promise((resolve, reject) => {
        const found = ready();

        if (found) {
            resolve(found);

            return;
        }

        let script = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);

        if (!script) {
            script = document.createElement('script');
            script.src = src;
            script.async = true;
            document.head.append(script);
        }

        const timer = setInterval(() => {
            const value = ready();

            if (value) {
                clearInterval(timer);
                resolve(value);
            }
        }, 100);

        script.addEventListener('error', () => {
            clearInterval(timer);
            reject(new Error(`${src} did not load`));
        });
    });
}

/**
 * Follows a YouTube or Vimeo player in a frame, and moves it when `time` or `playing` change.
 * It uses the players' own scripts. When those are blocked the video still plays, only the parts around it stay still.
 */
export function useEmbed(options: { time: Ref<number>; playing: Ref<boolean>; length: Ref<number>; onEnd: () => void }) {
    const { time, playing, length } = options;

    let remote: Remote | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;
    let written = 0;
    /** What the player last said, so its own changes aren't sent back to it. */
    let saidPlaying = true;
    /** When we last asked it to move. */
    let movedAt = 0;

    function write(seconds: number): void {
        // For a moment after a jump, it still says where it was.
        if (Date.now() - movedAt < 3000 && Math.abs(seconds - written) > 2) {
            return;
        }

        written = seconds;
        time.value = seconds;
    }

    function say(value: boolean): void {
        saidPlaying = value;
        playing.value = value;
    }

    function detach(): void {
        clearInterval(timer);
        remote = undefined;
    }

    async function attachYouTube(frame: HTMLIFrameElement): Promise<void> {
        const page = window as PlayerWindow;
        const Player = await loadScript('https://www.youtube.com/iframe_api', () => page.YT?.Player);

        if (!frame.isConnected) {
            return;
        }

        const player = new Player(frame, {
            events: {
                onReady: () => {
                    length.value = player.getDuration();
                    remote = {
                        play: () => player.playVideo(),
                        pause: () => player.pauseVideo(),
                        seek: (seconds) => player.seekTo(seconds, true),
                    };
                    timer = setInterval(() => write(player.getCurrentTime()), 250);
                },
                onStateChange: ({ data }) => {
                    // 0 has ended, 1 plays and 2 is paused. The rest are on the way to one of these.
                    if (data === 1 || data === 2) {
                        length.value = player.getDuration();
                        say(data === 1);
                    } else if (data === 0) {
                        say(false);
                        options.onEnd();
                    }
                },
            },
        });
    }

    async function attachVimeo(frame: HTMLIFrameElement): Promise<void> {
        const page = window as PlayerWindow;
        const Player = await loadScript('https://player.vimeo.com/api/player.js', () => page.Vimeo?.Player);

        if (!frame.isConnected) {
            return;
        }

        const player = new Player(frame);

        // A browser may refuse to start or move a video, and there is nothing to add to what its player shows.
        remote = {
            play: () => void player.play().catch(() => {}),
            pause: () => void player.pause().catch(() => {}),
            seek: (seconds) => void player.setCurrentTime(seconds).catch(() => {}),
        };
        player.on('timeupdate', ({ seconds }) => write(seconds));
        player.on('play', () => say(true));
        player.on('pause', () => say(false));
        player.on('ended', () => {
            say(false);
            options.onEnd();
        });
        length.value = await player.getDuration();
    }

    function attach(frame: HTMLIFrameElement, provider: XVideoEmbed['provider']): void {
        detach();
        written = time.value;
        saidPlaying = true;
        (provider === 'youtube' ? attachYouTube(frame) : attachVimeo(frame)).catch(() => {});
    }

    watch(time, (value) => {
        if (remote && value !== written) {
            written = value;
            movedAt = Date.now();
            remote.seek(value);
        }
    });

    watch(playing, (value) => {
        if (remote && value !== saidPlaying) {
            saidPlaying = value;
            remote[value ? 'play' : 'pause']();
        }
    });

    onBeforeUnmount(detach);

    return { attach, detach };
}
