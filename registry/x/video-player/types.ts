export interface XVideoSource {
    src: string;
    /** The mime type, so a browser skips what it can't play. */
    type?: string;
    /** Height of the picture in pixels, such as 720. With more than one, people pick a quality. */
    height?: number;
    /** In place of "720p" in the menu. */
    label?: string;
}

export interface XVideoTrack {
    /** Address of a WebVTT file. */
    src: string;
    /** Language, such as `en`. */
    lang: string;
    /** Shown in the menu, such as English. */
    label: string;
    /** On from the start. */
    default?: boolean;
}

export interface XVideoChapter {
    /** Seconds from the start. */
    start: number;
    title: string;
    /** Shown over the line on hover, and in the list of chapters. */
    image?: string;
}

export interface XVideoNext {
    title: string;
    image?: string;
}

export interface XVideoLine {
    /** Seconds from the start. */
    start: number;
    end: number;
    text: string;
}

export interface XVideoLabels {
    play: string;
    pause: string;
    /** `{seconds}` is filled in. */
    back: string;
    forward: string;
    mute: string;
    unmute: string;
    volume: string;
    captions: string;
    settings: string;
    pictureInPicture: string;
    fullScreen: string;
    exitFullScreen: string;
    /** Names the line. */
    seek: string;
    /** Read out from the line. `{time}` and `{length}` are filled in. */
    position: string;
    speed: string;
    normal: string;
    quality: string;
    auto: string;
    off: string;
    backToSettings: string;
    /** `{time}` is filled in. */
    stopped: string;
    resume: string;
    restart: string;
    /** `{seconds}` is filled in. */
    nextIn: string;
    next: string;
    playNow: string;
    cancel: string;
    loading: string;
    failed: string;
    failedHint: string;
    retry: string;
}
