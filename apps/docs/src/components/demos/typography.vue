<script setup lang="ts">
import { XHeading, XSubHeading, XText } from '@/components/x/typography';
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-4">
        <XHeading size="display" as="p">Display</XHeading>
        <XHeading size="h1" as="p">Heading 1</XHeading>
        <XHeading size="h2" as="p">Heading 2</XHeading>
        <XHeading size="h3" as="p">Heading 3</XHeading>
        <XSubHeading as="p">Subheading</XSubHeading>
        <XText>Body text, for most of the page.</XText>
        <XText tone="muted" size="body-sm">Small muted text, for details.</XText>
    </div>
</template>
