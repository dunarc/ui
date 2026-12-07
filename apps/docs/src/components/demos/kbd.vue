<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XKbd, XKbdGroup } from '@/components/x/kbd';
</script>

<template>
    <div class="flex flex-col items-center gap-6 text-sm">
        <p>Press <XKbdGroup><XKbd>⌘</XKbd><XKbd>K</XKbd></XKbdGroup> to search.</p>
        <XKbdGroup><XKbd>Ctrl</XKbd> + <XKbd>B</XKbd></XKbdGroup>
        <XButton>Send <XKbd>⏎</XKbd></XButton>
    </div>
</template>
