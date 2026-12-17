<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { XLink } from '@/components/x/link';

/*
 * The line at the foot of the sign-in pages. Add your own pages here, such as
 * { label: 'Privacy', href: '/privacy' }, once they exist.
 */
const links: { label: string; href: string }[] = [];

const page = usePage();
const year = new Date().getFullYear();
</script>

<template>
    <footer class="flex gap-6 text-[0.8125rem] text-muted-foreground">
        <span>© {{ year }} {{ page.props.name }}</span>
        <span v-if="links.length" class="flex gap-4">
            <XLink
                v-for="link in links"
                :key="link.href"
                :href="link.href"
                class="hover:text-foreground"
            >
                {{ link.label }}
            </XLink>
        </span>
    </footer>
</template>
