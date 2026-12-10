<script setup lang="ts">
import { Code, Copy, Download, Type } from '@dunarc/icons';
import { onBeforeUnmount, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { copyToClipboard } from '@/components/x/code-block/clipboard';
import { downloadSvg, importLine, look, svgCode, type IconInfo } from './data';

const props = defineProps<{ icon: IconInfo; /** Only the import and the download, for narrow places. */ short?: boolean }>();

const done = ref('');
let timer: ReturnType<typeof setTimeout> | undefined;

function flash(what: string): void {
    done.value = what;
    clearTimeout(timer);
    timer = setTimeout(() => (done.value = ''), 1600);
}

async function copy(what: string, text: string, event: MouseEvent): Promise<void> {
    if (await copyToClipboard(text, event.currentTarget as HTMLElement)) {
        flash(what);
    }
}

function download(): void {
    downloadSvg(props.icon, look);
    flash('download');
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <div class="grid gap-2">
        <XButton :success="done === 'import'" success-text="Import copied" @click="copy('import', importLine(icon), $event)"><template #leading><Copy class="size-4" /></template>Copy import</XButton>
        <XButton v-if="!short" severity="secondary" scheme="outline" :success="done === 'svg'" success-text="SVG copied" @click="copy('svg', svgCode(icon, look), $event)"><template #leading><Code class="size-4" /></template>Copy SVG</XButton>
        <XButton v-if="!short" severity="secondary" scheme="outline" :success="done === 'name'" success-text="Name copied" @click="copy('name', icon.name, $event)"><template #leading><Type class="size-4" /></template>Copy name</XButton>
        <XButton severity="secondary" scheme="outline" :success="done === 'download'" success-text="Downloaded" @click="download"><template #leading><Download class="size-4" /></template>Download SVG</XButton>
        <span role="status" class="sr-only">{{ done === 'download' ? 'Downloaded' : done ? 'Copied' : '' }}</span>
    </div>
</template>
