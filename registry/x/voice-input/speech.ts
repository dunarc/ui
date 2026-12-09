/** The browser's own speech to text. Chrome, Edge and Safari have it; Firefox does not. */
export interface XSpeechRecognition extends EventTarget {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    start: () => void;
    stop: () => void;
    abort: () => void;
    onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
    onerror: ((event: { error: string }) => void) | null;
    onend: (() => void) | null;
}

type RecognitionClass = new () => XSpeechRecognition;

export function speechRecognition(): RecognitionClass | undefined {
    if (typeof window === 'undefined') {
        return undefined;
    }

    const scope = window as unknown as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass };

    return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

export function canRecord(): boolean {
    return typeof window !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== 'undefined';
}

/** 0:07, 1:24 */
export function formatDuration(seconds: number): string {
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}
