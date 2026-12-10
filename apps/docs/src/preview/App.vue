<script setup lang="ts">
import { ArrowRight, Mail, Moon, Plus, Search, Sun } from '@dunarc/icons';
import { computed, reactive, ref, watchEffect } from 'vue';
import { XButton, type XButtonScheme, type XButtonSeverity, type XButtonSize } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XLoader, xLoaderVariants, type XLoaderVariant } from '@/components/x/loaders';
import { defaultTheme, densities, isHex, presets, themeRules, type Density, type ThemeOptions } from '../../../../packages/cli/src/theme';
import DisplayDemo from './DisplayDemo.vue';
import FormsDemo from './FormsDemo.vue';

const theme = reactive<ThemeOptions>({ ...defaultTheme });
const primary = ref('');
const dark = ref(false);
const loader = ref<XLoaderVariant>('dots');
const saving = ref(false);
const form = reactive({ name: '', email: 'ada@example', password: 'correct-horse', search: '' });

const severities: XButtonSeverity[] = ['primary', 'secondary', 'danger', 'neutral'];
const schemes: XButtonScheme[] = ['solid', 'outline', 'ghost', 'link'];
const sizes: XButtonSize[] = ['xs', 'sm', 'md', 'lg'];
const densityNames = Object.keys(densities) as Density[];

const options = computed<ThemeOptions>(() => ({ ...theme, primary: isHex(primary.value) ? primary.value : undefined }));
const command = computed(() =>
    [
        `npx dunarc init --preset ${theme.preset}`,
        options.value.primary && `--primary "${options.value.primary}"`,
        `--height ${theme.height} --radius ${theme.radius} --density ${theme.density} --loader ${loader.value}`,
    ]
        .filter(Boolean)
        .join(' '),
);

const style = document.head.appendChild(document.createElement('style'));

watchEffect(() => {
    style.textContent = themeRules(options.value);
    document.documentElement.classList.toggle('dark', dark.value);
});

function save(): void {
    saving.value = true;
    setTimeout(() => (saving.value = false), 2500);
}
</script>

<template>
    <div class="mx-auto grid max-w-7xl gap-8 p-4 md:grid-cols-[17rem_minmax(0,1fr)] md:p-8">
        <aside class="flex flex-col gap-6 self-start rounded-card bg-muted p-5 md:sticky md:top-8">
            <div class="flex items-center justify-between">
                <h1 class="text-xl font-semibold">DunarcUI</h1>
                <XButton icon size="sm" severity="neutral" scheme="ghost" :aria-label="dark ? 'Use light mode' : 'Use dark mode'" @click="dark = !dark">
                    <Sun v-if="dark" class="size-5" :stroke-width="1.5" /><Moon v-else class="size-5" :stroke-width="1.5" />
                </XButton>
            </div>
            <div role="group" aria-label="Preset" class="grid grid-cols-3 gap-2">
                <XButton v-for="name in presets" :key="name" size="sm" class="px-2 capitalize" :severity="theme.preset === name ? 'primary' : 'secondary'" :aria-pressed="theme.preset === name" @click="theme.preset = name">{{ name }}</XButton>
            </div>
            <XInput v-model="primary" label="Brand colour" placeholder="#0a5cff" :error="primary && !isHex(primary) ? 'Use a hex colour such as #0a5cff.' : undefined" />
            <label class="flex flex-col gap-2 text-sm font-medium">Height: {{ theme.height }}px<input v-model.number="theme.height" type="range" min="28" max="72" step="2" class="accent-(--primary-ink)" /></label>
            <label class="flex flex-col gap-2 text-sm font-medium">Radius: {{ theme.radius }}px<input v-model.number="theme.radius" type="range" min="0" max="32" class="accent-(--primary-ink)" /></label>
            <div role="group" aria-label="Density" class="grid grid-cols-2 gap-2">
                <XButton v-for="name in densityNames" :key="name" size="sm" class="px-2 capitalize" :severity="theme.density === name ? 'primary' : 'secondary'" :aria-pressed="theme.density === name" @click="theme.density = name">{{ name }}</XButton>
            </div>
            <code class="text-xs break-words text-muted-foreground">{{ command }}</code>
        </aside>

        <main class="flex min-w-0 flex-col gap-12">
            <section class="flex flex-col gap-5">
                <h2 class="text-2xl font-semibold">Button</h2>
                <div v-for="scheme in schemes" :key="scheme" class="flex flex-wrap items-center gap-3">
                    <XButton v-for="severity in severities" :key="severity" :severity="severity" :scheme="scheme" class="capitalize">{{ severity }}</XButton>
                </div>
                <div class="flex flex-wrap items-center gap-3">
                    <XButton v-for="size in sizes" :key="size" :size="size">Size {{ size }}</XButton>
                    <XButton v-for="size in sizes" :key="size" icon :size="size" severity="secondary" aria-label="Add"><Plus class="size-4" :stroke-width="1.5" /></XButton>
                </div>
                <div class="flex flex-wrap items-center gap-3">
                    <XButton shape="pill">Pill<template #trailing><ArrowRight class="size-4" :stroke-width="1.5" /></template></XButton>
                    <XButton disabled>Disabled</XButton>
                    <XButton as-child severity="secondary"><a href="#loaders">Link as button</a></XButton>
                </div>
            </section>

            <section id="loaders" class="flex flex-col gap-5">
                <h2 class="text-2xl font-semibold">Loaders</h2>
                <p class="text-sm text-muted-foreground">Choose one to make it the default for the form below.</p>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    <div v-for="name in xLoaderVariants" :key="name" class="flex flex-col items-center gap-4 rounded-card border border-border p-4">
                        <XLoader :variant="name" size="lg" />
                        <XButton size="sm" block class="px-2 capitalize" :severity="loader === name ? 'primary' : 'secondary'" :aria-pressed="loader === name" @click="loader = name">{{ name }}</XButton>
                        <XButton size="sm" block loading :loader="name">Saving</XButton>
                    </div>
                </div>
            </section>

            <section class="flex flex-col gap-5">
                <h2 class="text-2xl font-semibold">Input and field</h2>
                <form class="grid gap-5 rounded-card border border-border bg-card p-5 sm:grid-cols-2" novalidate @submit.prevent="save">
                    <XInput v-model="form.name" label="Full name" hint="As it appears on your ID." placeholder="Ada Lovelace" required />
                    <XInput v-model="form.email" label="Email" type="email" error="Enter a valid email address.">
                        <template #leading><Mail :stroke-width="1.5" /></template>
                    </XInput>
                    <XInput v-model="form.password" label="Password" type="password" autocomplete="off">
                        <template #label-aside><XButton as-child scheme="link" size="xs" class="h-auto px-0"><a href="#loaders">Forgot password?</a></XButton></template>
                    </XInput>
                    <XInput label="Account number" model-value="DN-00142" disabled />
                    <XInput v-model="form.search" aria-label="Search" placeholder="Search" class="rounded-pill">
                        <template #leading><Search :stroke-width="1.5" /></template>
                    </XInput>
                    <XButton type="submit" block :loading="saving" :loader="loader">Save changes</XButton>
                </form>
            </section>

            <FormsDemo />
            <DisplayDemo />
        </main>
    </div>
</template>
