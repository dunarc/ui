<script setup lang="ts">
import { useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backgroundClass, colorOf, fadeClasses, scrimClass, useBackgroundCanvas, useBackgroundLoop, useBackgroundPointer, type XBackgroundFade } from '@/components/x/lib/background';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** How many stars. */
        count?: number;
        /** The largest star's extra radius, in pixels. Each is 1 pixel plus up to this. */
        size?: number;
        /** How strong the stars are, from 0 to 1. */
        opacity?: number;
        /** How far a star's glow spreads near the pointer, in pixels. */
        glow?: number;
        /** How fast the stars drift, in pixels per sixtieth of a second. */
        speed?: number;
        /** How close to the pointer a star feels it, in pixels. */
        reach?: number;
        /** attract pulls stars to the pointer, repel pushes them away. */
        pull?: 'attract' | 'repel';
        /** How strongly the pointer pulls or pushes. */
        strength?: number;
        /** What stars do when they touch: pass through, bounce apart, or merge into a bigger star. */
        collide?: 'none' | 'bounce' | 'merge';
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { count: 75, size: 2, opacity: 0.75, glow: 15, speed: 0.3, reach: 100, pull: 'attract', strength: 75, collide: 'none', fade: 'none', scrim: false, ...xConfig.components.starSwarm },
);

type Star = { x: number; y: number; driftX: number; driftY: number; pushX: number; pushY: number; radius: number; light: number };

const root = useTemplateRef<HTMLElement>('root');
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
const pointer = useBackgroundPointer(root);
let stars: Star[] = [];

function star(width: number, height: number): Star {
    const angle = Math.random() * Math.PI * 2;
    const pace = props.speed * (0.5 + Math.random());

    return {
        x: Math.random() * width,
        y: Math.random() * height,
        driftX: Math.cos(angle) * pace,
        driftY: Math.sin(angle) * pace,
        pushX: 0,
        pushY: 0,
        radius: 1 + Math.random() * props.size,
        light: 0,
    };
}

const size = useBackgroundCanvas(root, canvas, (width, height) => {
    stars = Array.from({ length: props.count }, () => star(width, height));
    redraw();
});

/** Stars that touch bounce apart, or the smaller one joins the bigger and a new star appears elsewhere. */
function touch(): void {
    for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
            const a = stars[i]!;
            const b = stars[j]!;
            const distance = Math.hypot(a.x - b.x, a.y - b.y) || 1;

            if (distance > a.radius + b.radius) {
                continue;
            }

            if (props.collide === 'bounce') {
                const nx = (b.x - a.x) / distance;
                const ny = (b.y - a.y) / distance;

                a.pushX -= nx * 0.6;
                a.pushY -= ny * 0.6;
                b.pushX += nx * 0.6;
                b.pushY += ny * 0.6;
            } else {
                const [big, small] = a.radius >= b.radius ? [a, b] : [b, a];

                big.radius = Math.min(1 + props.size * 2.5, Math.hypot(big.radius, small.radius));
                Object.assign(small, star(size.width, size.height));
            }
        }
    }
}

const { redraw } = useBackgroundLoop(root, (seconds, still) => {
    const context = canvas.value?.getContext('2d');

    if (!context || !size.width) {
        return;
    }

    const step = seconds * 60;
    const pulls = pointer.moved && !still;
    const sign = props.pull === 'attract' ? 1 : -1;
    const color = colorOf(canvas.value);

    for (const each of stars) {
        const dx = pointer.x - each.x;
        const dy = pointer.y - each.y;
        const distance = Math.hypot(dx, dy) || 1;
        const near = pulls && distance < props.reach;

        if (near) {
            const force = (props.strength / 1000) * (1 - distance / props.reach) * sign * step;

            each.pushX += (dx / distance) * force;
            each.pushY += (dy / distance) * force;
        }

        // The push from the pointer dies away, and the star goes back to its slow drift.
        const settle = Math.pow(0.96, step);

        each.pushX *= settle;
        each.pushY *= settle;
        each.x += (each.driftX + each.pushX) * step;
        each.y += (each.driftY + each.pushY) * step;
        each.light += ((near ? 1 : 0) - each.light) * Math.min(1, step * 0.08);

        // Off one edge, back on the other.
        each.x = (each.x + size.width) % size.width;
        each.y = (each.y + size.height) % size.height;
    }

    if (props.collide !== 'none' && !still) {
        touch();
    }

    context.clearRect(0, 0, size.width, size.height);
    context.fillStyle = color;
    context.shadowColor = color;

    for (const each of stars) {
        context.globalAlpha = props.opacity * (0.6 + 0.4 * each.light);
        context.shadowBlur = props.glow * each.light;
        context.beginPath();
        context.arc(each.x, each.y, each.radius, 0, Math.PI * 2);
        context.fill();
    }

    context.globalAlpha = 1;
    context.shadowBlur = 0;
});
</script>

<template>
    <div ref="root" aria-hidden="true" :class="cn('x-star-swarm', backgroundClass, fadeClasses[fade], scrim && scrimClass, props.class)">
        <canvas ref="canvas" class="absolute inset-0 size-full" />
    </div>
</template>
