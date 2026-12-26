export type XAudioVariant = 'card' | 'compact' | 'inline' | 'note' | 'bar';

export interface XAudioLabels {
    play: string;
    pause: string;
    /** `{seconds}` is filled in. */
    back: string;
    forward: string;
    /** Names the line. */
    seek: string;
    /** Read out from the line. `{time}` and `{length}` are filled in. */
    position: string;
    /** `{speed}` is filled in. */
    speed: string;
    download: string;
    /** Opens a compact player or a bar. */
    more: string;
    less: string;
    close: string;
    loading: string;
    failed: string;
    retry: string;
}
