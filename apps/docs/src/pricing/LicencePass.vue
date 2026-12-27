<script setup lang="ts">
import { symbol } from '../site/logo';
</script>

<!-- A licence as a pass. The cut in the logo is see-through, so the light behind it shows. A mask softens the light, because blurring five passes makes the switch slow. -->
<template>
    <div class="relative flex h-98 w-69 flex-col justify-between overflow-hidden rounded-[1.375rem] border border-border-strong bg-(--pass) p-5 text-[0.8125rem] [--pass:#fff] dark:[--pass:#101010]">
        <div class="pass-light absolute top-[32%] -left-[30%] h-26 w-[160%] rotate-9 bg-(--glow) mask-[linear-gradient(transparent,#000_40%,#000_60%,transparent)]" />
        <div class="relative flex justify-between font-medium"><span>DunarcUI Pro</span><span class="text-muted-foreground">Licence</span></div>
        <svg viewBox="9 8 47 48" class="relative w-51.5 self-center" fill="currentColor"><path :d="symbol" /></svg>
        <div class="relative flex justify-between">
            <div><span class="block text-xs text-muted-foreground">Name</span><span class="font-medium">Your name here</span></div>
            <div><span class="block text-xs text-muted-foreground">Updates</span><span class="font-medium">12 months</span></div>
        </div>
    </div>
</template>

<style scoped>
.pass-light {
    animation: pass-light 5s ease-in-out infinite alternate;
}

@keyframes pass-light {
    from {
        translate: -8% 0;
        opacity: 0.75;
    }
    to {
        translate: 8% 0;
    }
}
</style>
