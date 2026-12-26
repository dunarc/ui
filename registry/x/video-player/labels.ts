import type { XVideoLabels } from './types';

export const xVideoLabels: XVideoLabels = {
    play: 'Play',
    pause: 'Pause',
    back: 'Back {seconds} seconds',
    forward: 'Forward {seconds} seconds',
    mute: 'Sound off',
    unmute: 'Sound on',
    volume: 'Volume',
    captions: 'Captions',
    settings: 'Settings',
    pictureInPicture: 'Picture in picture',
    fullScreen: 'Full screen',
    exitFullScreen: 'Leave full screen',
    seek: 'Go to a moment',
    position: '{time} of {length}',
    speed: 'Speed',
    normal: 'Normal',
    quality: 'Quality',
    auto: 'Auto',
    off: 'Off',
    backToSettings: 'Back to settings',
    stopped: 'You stopped at {time}',
    resume: 'Carry on',
    restart: 'Start again',
    nextIn: 'Next in {seconds}',
    next: 'Next',
    playNow: 'Play now',
    cancel: 'Cancel',
    loading: 'Loading',
    failed: 'This video did not load',
    failedHint: 'Check your connection, then try again.',
    retry: 'Try again',
};

/** Puts values where the words have {names}. */
export const fill = (words: string, values: Record<string, string | number>) => words.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
