<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XImageMarkup, type XMark } from '@/components/x/image-markup';

const open = ref(false);
const marks = ref<XMark[]>([]);
const picture = ref('/dashboard.png');

function done(file: File, drawn: XMark[]) {
    marks.value = drawn;
    picture.value = drawn.length ? URL.createObjectURL(file) : '/dashboard.png';
}
</script>

<template>
    <div class="flex w-full max-w-lg flex-col items-start gap-4">
        <img :src="picture" alt="The December dashboard" class="w-full rounded-lg border border-border" />
        <XButton severity="secondary" @click="open = true">Mark up</XButton>
        <XImageMarkup v-model:open="open" image="/dashboard.png" :marks="marks" @done="done" />
    </div>
</template>
