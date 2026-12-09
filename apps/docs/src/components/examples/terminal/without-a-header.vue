<script setup lang="ts">
import { XTerminal } from '@/components/x/terminal';
</script>

<template>
    <div class="w-full max-w-md">
        <XTerminal :lines="['$ npx dunarc create shop', '', '◆ Laravel project created', '◆ Theme added', '◆ 82 components ready', '', '$ ']" cursor />
    </div>
</template>
