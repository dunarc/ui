<script setup lang="ts">
import XHeading from './XHeading.vue';
import type { XTypeProps } from './variants';

withDefaults(defineProps<XTypeProps>(), { size: 'subheading', as: 'h3' });
</script>

<template>
    <XHeading :size="size" :tone="tone" :weight="weight" :as="as"><slot /></XHeading>
</template>
