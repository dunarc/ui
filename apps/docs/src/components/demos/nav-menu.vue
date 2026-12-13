<script setup lang="ts">
import { BookOpen, Layers, Palette, Rocket } from '@dunarc/icons';
import { ref } from 'vue';
import { XNavMenu, type XNavGroup, type XNavIndicator } from '@/components/x/nav-menu';
import { XSelectButton } from '@/components/x/select-button';

const current = ref('/docs/components/forms/select');
const indicator = ref<XNavIndicator>('line');

const indicators = [
    { value: 'line', label: 'Line' },
    { value: 'dots', label: 'Dots' },
    { value: 'curve', label: 'Curve' },
    { value: 'arrow', label: 'Arrow' },
    { value: 'hook', label: 'Hook' },
];

const groups: XNavGroup[] = [
    {
        label: 'Get started',
        items: [
            { label: 'Introduction', href: '/docs', icon: BookOpen },
            { label: 'Installation', href: '/docs/installation', icon: Rocket },
        ],
    },
    {
        label: 'Build',
        items: [
            {
                label: 'Components',
                icon: Layers,
                children: [
                    { label: 'Button', href: '/docs/components/button' },
                    {
                        label: 'Forms',
                        children: [
                            { label: 'Input', href: '/docs/components/forms/input' },
                            { label: 'Checkbox', href: '/docs/components/forms/checkbox' },
                            { label: 'Select', href: '/docs/components/forms/select' },
                        ],
                    },
                    { label: 'Dialog', href: '/docs/components/dialog' },
                    { label: 'Tooltip', href: '/docs/components/tooltip', badge: 'New', badgeTone: 'success' },
                ],
            },
            {
                label: 'Theming',
                icon: Palette,
                children: [
                    { label: 'Colours', href: '/docs/theming/colours' },
                    { label: 'Dark mode', href: '/docs/theming/dark-mode' },
                ],
            },
        ],
    },
];
</script>

<template>
    <div class="flex w-full max-w-md flex-col items-center gap-8">
        <XSelectButton v-model="indicator" label="Indicator" :options="indicators" />
        <XNavMenu :groups="groups" :current="current" :indicator="indicator" label="Example menu" class="w-64" @navigate="(item) => item.href && (current = item.href)" />
    </div>
</template>
