/** The most bytes worth decoding only to draw a few bars. */
const LARGEST = 15 * 1024 * 1024;

/**
 * The shape of a sound, as numbers from 0 to 1. Save them with a file when it is uploaded,
 * and give them to the player as `peaks`, so it has nothing to work out.
 */
export async function readPeaks(sound: string | Blob, count = 200): Promise<number[]> {
    const file = typeof sound === 'string' ? await fetchSound(sound) : sound;

    // A low rate and one channel are enough for bars, and take a tenth of the memory.
    const context = new OfflineAudioContext(1, 1, 8000);
    const data = (await context.decodeAudioData(await file.arrayBuffer())).getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / count));
    const levels = Array.from({ length: count }, (_, bar) => {
        let top = 0;

        for (let index = bar * step; index < Math.min(data.length, (bar + 1) * step); index += 4) {
            top = Math.max(top, Math.abs(data[index]!));
        }

        return top;
    });
    const loudest = Math.max(...levels, 0.01);

    return levels.map((level) => Math.round((level / loudest) * 100) / 100);
}

async function fetchSound(address: string): Promise<Blob> {
    const request = new AbortController();
    const response = await fetch(address, { signal: request.signal });

    if (!response.ok || Number(response.headers.get('content-length')) > LARGEST) {
        request.abort();

        throw new Error('The sound is missing or too large to draw');
    }

    return response.blob();
}

/** Fits the peaks to the number of bars there is room for. */
export function fitPeaks(peaks: number[], count: number): number[] {
    return Array.from({ length: count }, (_, bar) => {
        const from = Math.floor((bar / count) * peaks.length);
        const to = Math.max(from + 1, Math.floor(((bar + 1) / count) * peaks.length));

        return Math.max(...peaks.slice(from, to), 0);
    });
}

/** Bars made up from the title, until the sound is read. The same title always gives the same bars. */
export function madeUpPeaks(title: string, count: number): number[] {
    let seed = [...title].reduce((sum, letter) => sum + letter.charCodeAt(0), 7);

    return Array.from({ length: count }, (_, bar) => {
        seed = (seed * 9301 + 49297) % 233280;

        return (0.25 + (seed / 233280) * 0.75) * (0.45 + 0.4 * Math.abs(Math.sin(bar / 5.3)) + 0.15 * Math.abs(Math.sin(bar / 1.7)));
    });
}
