import type { XNotificationSound } from './types';

/** Each note is [pitch in hertz, start in seconds, length in seconds]. */
const tones: Record<Exclude<XNotificationSound, 'off'>, [number, number, number][]> = {
    chime: [
        [660, 0, 0.5],
        [880, 0.12, 0.7],
    ],
    pop: [
        [420, 0, 0.09],
        [640, 0.06, 0.12],
    ],
    bell: [
        [1046, 0, 1.1],
        [2093, 0, 0.6],
    ],
    knock: [
        [170, 0, 0.08],
        [150, 0.16, 0.1],
    ],
};

let context: AudioContext | undefined;

/**
 * Plays a short sound made by the browser, so there is no file to load.
 * Browsers only allow sound after the person has clicked or typed on the page, so before that it stays silent.
 */
export function playNotificationSound(sound: XNotificationSound, volume = 0.18): void {
    if (sound === 'off' || typeof window === 'undefined' || !window.AudioContext) {
        return;
    }

    if (!context && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
        return;
    }

    context ??= new AudioContext();
    void context.resume();

    for (const [pitch, start, length] of tones[sound]) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const at = context.currentTime + start;

        oscillator.type = sound === 'knock' ? 'triangle' : 'sine';
        oscillator.frequency.value = pitch;
        // A quick rise and a long fade, so it never clicks.
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(volume, at + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, at + length);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(at);
        oscillator.stop(at + length);
    }
}
