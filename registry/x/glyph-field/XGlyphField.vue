<script setup lang="ts">
import { onBeforeUnmount, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backgroundClass, colorOf, fadeClasses, scrimClass, rgbaOf, useBackgroundCanvas, useBackgroundLoop, useBackgroundPointer, type XBackgroundFade } from '@/components/x/lib/background';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** The size of the characters, in pixels. */
        fontSize?: number;
        /** The characters to pick from. */
        characters?: string;
        /** The colour of the characters, any CSS colour such as 'var(--primary)'. By default the text colour. */
        glow?: string;
        /** How much of the field shows where no light falls, from 0 to 1. */
        dim?: number;
        /** The pointer leaves a trail of light, and a click sends a ring out. */
        interactive?: boolean;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    {
        fontSize: 10,
        characters: 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*+=?<>',
        glow: undefined,
        dim: 0.06,
        interactive: true,
        fade: 'none', scrim: false,
        ...xConfig.components.glyphField,
    },
);

const TRAIL = 8;
const CLICKS = 4;

const VERTEX = `attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

// Each pixel finds its character cell, picks a character that changes now and then, and lights it by
// the drifting glows, the pointer's trail and the rings from clicks.
const FRAGMENT = `precision mediump float;
uniform vec2 uSize;
uniform vec2 uCell;
uniform float uTime;
uniform float uRatio;
uniform float uCount;
uniform float uDim;
uniform vec4 uColor;
uniform sampler2D uAtlas;
uniform vec3 uTrail[${TRAIL}];
uniform vec3 uClicks[${CLICKS}];

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float wave(float d, float age, float strength) {
    if (age < 0.0 || age > 4.0) return 0.0;
    float radius = 330.0 * uRatio * (1.0 - exp(-3.3 * age));
    float edge = smoothstep(radius - 70.0 * uRatio, radius, d) * step(d, radius);
    return edge * strength * (1.0 - age / 4.0);
}

void main() {
    vec2 pixel = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
    vec2 cell = floor(pixel / uCell);
    vec2 inside = fract(pixel / uCell);
    float seed = hash(cell);
    float pick = floor(hash(cell + floor(uTime * 0.08 + seed * 13.0)) * uCount);
    float glyph = texture2D(uAtlas, vec2((pick + inside.x) / uCount, inside.y)).a;
    vec2 centre = (cell + 0.5) * uCell;
    float light = 0.0;

    for (int i = 0; i < 4; i++) {
        float n = float(i);
        vec2 start = vec2(fract(0.23 + n * 0.37), fract(0.11 + n * 0.29)) * (uSize + 600.0 * uRatio);
        vec2 drift = vec2(-30.0, 30.0) * uRatio * uTime + vec2(sin(uTime * 0.21 + n * 2.0), cos(uTime * 0.17 + n)) * 80.0 * uRatio;
        vec2 spot = mod(start + drift, uSize + 600.0 * uRatio) - 300.0 * uRatio;
        float radius = (110.0 + 40.0 * sin(uTime * 0.3 + n * 1.3)) * uRatio;
        light += smoothstep(radius, 0.0, distance(centre, spot)) * 0.8;
    }

    for (int i = 0; i < ${TRAIL}; i++) {
        vec3 point = uTrail[i];
        if (point.z < 1.0) light += smoothstep(70.0 * uRatio, 0.0, distance(centre, point.xy)) * (1.0 - point.z);
    }

    for (int i = 0; i < ${CLICKS}; i++) {
        vec3 click = uClicks[i];
        float d = distance(centre, click.xy);
        light += wave(d, click.z, 1.0) + wave(d, click.z - 0.3, 0.5);
    }

    // Even fully lit, the characters stay faint enough for text on top to read well.
    float alpha = glyph * min(uDim + light * 0.35, 0.5) * uColor.a;
    gl_FragColor = vec4(uColor.rgb * alpha, alpha);
}`;

const root = useTemplateRef<HTMLElement>('root');
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
const trail: { x: number; y: number; time: number }[] = [];
const clicks: { x: number; y: number; time: number }[] = [];
const pointer = useBackgroundPointer(root, (x, y) => {
    if (props.interactive && !still.value) {
        clicks.push({ x, y, time: clock });
        clicks.splice(0, Math.max(0, clicks.length - CLICKS));
    }
});
let gl: WebGLRenderingContext | null = null;
let program: WebGLProgram | null = null;
let atlas: WebGLTexture | null = null;
let clock = 0;
let lastTrail = 0;

function compile(context: WebGLRenderingContext): WebGLProgram | null {
    const made = context.createProgram();

    for (const [type, source] of [
        [context.VERTEX_SHADER, VERTEX],
        [context.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
        const shader = context.createShader(type)!;

        context.shaderSource(shader, source);
        context.compileShader(shader);
        context.attachShader(made, shader);
    }

    context.linkProgram(made);

    return context.getProgramParameter(made, context.LINK_STATUS) ? made : null;
}

/** The characters drawn once, side by side, in white. The shader colours them. */
function drawAtlas(ratio: number): HTMLCanvasElement {
    const sheet = document.createElement('canvas');
    const context = sheet.getContext('2d')!;
    const width = Math.ceil(props.fontSize * 0.75 * ratio);
    const height = Math.ceil(props.fontSize * 1.3 * ratio);
    const mono = getComputedStyle(root.value!).getPropertyValue('--font-mono').trim() || 'ui-monospace, SFMono-Regular, Menlo, monospace';

    sheet.width = width * props.characters.length;
    sheet.height = height;
    context.fillStyle = 'white';
    context.font = `${props.fontSize * ratio}px ${mono}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    [...props.characters].forEach((character, index) => context.fillText(character, width * (index + 0.5), height / 2));

    return sheet;
}

const size = useBackgroundCanvas(
    root,
    canvas,
    () => {
        gl ??= canvas.value!.getContext('webgl', { premultipliedAlpha: true, antialias: false });

        if (!gl) {
            return;
        }

        if (!program) {
            program = compile(gl);

            if (!program) {
                return;
            }

            gl.useProgram(program);
            gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        }

        gl.deleteTexture(atlas);
        atlas = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, atlas);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawAtlas(size.ratio));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        redraw();
    },
    { webgl: true },
);

const { still, redraw } = useBackgroundLoop(root, (seconds, isStill) => {
    if (!gl || !program || !size.width) {
        return;
    }

    const ratio = size.ratio;
    const at = (name: string) => gl!.getUniformLocation(program!, name);

    // A still frame shows the field a few seconds in, with the glows spread out.
    clock = isStill ? 6 : clock + seconds;

    if (props.interactive && !isStill && pointer.inside && clock - lastTrail > 0.05) {
        trail.push({ x: pointer.x, y: pointer.y, time: clock });
        trail.splice(0, Math.max(0, trail.length - TRAIL));
        lastTrail = clock;
    }

    const trailData = new Float32Array(TRAIL * 3).fill(0);
    const clickData = new Float32Array(CLICKS * 3).fill(-10);

    if (!isStill) {
        trail.forEach((point, index) => trailData.set([point.x * ratio, point.y * ratio, Math.min(1, (clock - point.time) / 0.8)], index * 3));
        clicks.forEach((click, index) => clickData.set([click.x * ratio, click.y * ratio, clock - click.time], index * 3));
    }

    for (let index = trail.length; index < TRAIL; index++) {
        trailData[index * 3 + 2] = 1;
    }

    gl.viewport(0, 0, canvas.value!.width, canvas.value!.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(at('uSize'), canvas.value!.width, canvas.value!.height);
    gl.uniform2f(at('uCell'), Math.ceil(props.fontSize * 0.75 * ratio), Math.ceil(props.fontSize * 1.3 * ratio));
    gl.uniform1f(at('uTime'), clock);
    gl.uniform1f(at('uRatio'), ratio);
    gl.uniform1f(at('uCount'), props.characters.length);
    gl.uniform1f(at('uDim'), props.dim);
    gl.uniform4fv(at('uColor'), rgbaOf(colorOf(canvas.value)));
    gl.uniform3fv(at('uTrail'), trailData);
    gl.uniform3fv(at('uClicks'), clickData);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
});

onBeforeUnmount(() => gl?.getExtension('WEBGL_lose_context')?.loseContext());
</script>

<template>
    <div ref="root" aria-hidden="true" :class="cn('x-glyph-field', backgroundClass, fadeClasses[fade], scrim && scrimClass, props.class)">
        <canvas ref="canvas" class="absolute inset-0 size-full" :style="{ color: glow }" />
    </div>
</template>
