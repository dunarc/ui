<script setup lang="ts">
import KitPicture from '../kits/KitPicture.vue';
</script>

<!-- A screen of the SaaS kit, running off the edge of its card. -->
<template>
    <div class="absolute inset-0 mask-b-from-60%">
        <div class="absolute top-6.5 left-6.5 w-130 overflow-hidden rounded-[0.75rem] border border-border-strong transition-transform duration-500 group-hover:-translate-2 motion-reduce:transform-none"><KitPicture src="saas/overview" /></div>
    </div>
</template>
