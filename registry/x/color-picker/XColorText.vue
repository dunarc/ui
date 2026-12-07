<script setup lang="ts">
import { ref } from 'vue';

/** A color as text. Half-typed text stays as it is until you leave the field. */
defineProps<{ value: string }>();

const emit = defineEmits<{ /** Whole text. `done` is true when you leave the field or press Enter. */ write: [text: string, done: boolean] }>();

const draft = ref<string>();

function type(event: Event): void {
    draft.value = (event.target as HTMLInputElement).value;

    if (/^\s*(#?([\da-f]{6}|[\da-f]{8})|\w+\(.+\))\s*$/i.test(draft.value)) {
        emit('write', draft.value, false);
    }
}

function finish(): void {
    if (draft.value !== undefined) {
        emit('write', draft.value, true);
        draft.value = undefined;
    }
}
</script>

<template>
    <input :value="draft ?? value" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" @input="type" @blur="finish" @keydown.enter="finish" />
</template>
