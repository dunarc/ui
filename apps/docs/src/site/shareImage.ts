import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import { suffix, symbol, word } from './logo.ts';

/** The picture that chat apps and social networks show with a link. Runs in the build only. */
export type Share = { title: string; text: string; command: string };

const WIDTH = 1200;
const HEIGHT = 630;
/** Extra room around the background while it is drawn, because a blur fades at the edge of the canvas. */
const EDGE = 300;

const require = createRequire(import.meta.url);
const font = (name: string, weight: 400 | 600) => ({ name, weight, data: readFileSync(require.resolve(`@fontsource/${name}/files/${name}-latin-${weight}-normal.woff`)) });
const fonts = [font('geist', 400), font('geist', 600), font('geist-mono', 400)];

const band = (left: number, width: number, opacity: number) => `<rect x="${left}" y="-600" width="${width}" height="1800" fill="url(#band)" opacity="${opacity}" transform="translate(160 0) skewX(-27)"/>`;

/** The red bands of the home page with the logo and a large symbol. The same on every picture, so it is drawn once. */
const background = sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH + EDGE * 2}" height="${HEIGHT + EDGE * 2}" viewBox="${-EDGE} ${-EDGE} ${WIDTH + EDGE * 2} ${HEIGHT + EDGE * 2}">
        <defs>
            <linearGradient id="band"><stop offset="0" stop-color="#e5322d" stop-opacity="0"/><stop offset=".62" stop-color="#e5322d"/><stop offset="1" stop-color="#e5322d" stop-opacity="0"/></linearGradient>
            <filter id="soft" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2400" height="1830"><feGaussianBlur stdDeviation="70"/></filter>
        </defs>
        <g filter="url(#soft)"><rect x="-900" y="-900" width="3000" height="2430" fill="#0a0a0a"/>${band(480, 360, 0.2)}${band(864, 432, 0.42)}</g>
        <path d="${symbol}" fill="#fafafa" opacity=".07" transform="translate(790 75) scale(7.5)"/>
        <path d="${symbol}" fill="#fafafa" transform="translate(72 64) scale(1.17) translate(-9 -8)"/>
        <g transform="translate(144 74) scale(.62) translate(0 -2)" fill="none" stroke="#fafafa" stroke-width="10"><path d="${word}"/><path d="${suffix}" opacity=".6"/></g>
    </svg>`),
)
    .extract({ left: EDGE, top: EDGE, width: WIDTH, height: HEIGHT })
    .png()
    .toBuffer();

type Style = Record<string, string | number>;

const box = (style: Style, children: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

export async function shareImage({ title, text, command }: Share): Promise<Buffer> {
    const picture = box({ boxSizing: 'border-box', width: '100%', height: '100%', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'flex-start', padding: '64px 72px', color: '#fafafa', fontFamily: 'geist' }, [
        box({ maxWidth: 960, fontSize: title.length > 16 ? 104 : 136, fontWeight: 600, lineHeight: 1.02, letterSpacing: '-0.05em', textWrap: 'balance' }, title),
        box({ maxWidth: 860, marginTop: 22, fontSize: 34, lineHeight: 1.35, color: '#c4c4c4' }, text),
        box({ width: '100%', marginTop: 40, alignItems: 'center', justifyContent: 'space-between', fontSize: 26, color: '#a3a3a3' }, [
            box({ padding: '13px 24px', border: '1px solid rgb(255 255 255 / 0.18)', borderRadius: 18, background: 'rgb(10 10 10 / 0.6)', color: '#fafafa', fontFamily: 'geist-mono', fontSize: 25 }, command),
            box({}, 'ui.dunarc.com'),
        ]),
    ]);
    const svg = await satori(picture as unknown as Parameters<typeof satori>[0], { width: WIDTH, height: HEIGHT, fonts });

    return sharp(await background)
        .composite([{ input: Buffer.from(svg) }])
        .jpeg({ quality: 88, chromaSubsampling: '4:4:4' })
        .toBuffer();
}
