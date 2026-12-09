<script setup lang="ts">
import { ref } from 'vue';
import { XTextarea } from '@/components/x/textarea';
import { XVoiceInput } from '@/components/x/voice-input';

const note = ref('');
const problem = ref('');
const speaking = ref(false);
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-3">
        <XTextarea v-model="note" label="Note" :error="problem || undefined" placeholder="Type, or press the microphone and speak" />
        <div class="flex items-center gap-2 rounded-[1.25rem] border border-border p-2" :class="speaking && 'p-3'">
            <XVoiceInput v-model:active="speaking" @result="(words) => (note = note ? `${note} ${words}` : words)" @error="(message) => (problem = message)" @cancel="problem = ''" />
            <span v-if="!speaking" class="text-sm text-muted-foreground">Speak instead of typing</span>
        </div>
    </div>
</template>
