<script setup lang="ts">
import { ScrollText, Users } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import { XCommandPalette, type XCommandItem } from '@/components/x/command';
import { audit, search } from '@/routes/admin';
import { index as users } from '@/routes/admin/users';

/* ⌘K in the owner admin: its pages, and people by name or email from app/Http/Controllers/Admin/SearchController. */
const open = defineModel<boolean>('open', { default: false });

const query = ref('');
const found = ref<XCommandItem[]>([]);
const loading = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
let asked = 0;

const pages: XCommandItem[] = [
    {
        value: 'users',
        label: 'Users',
        group: 'Pages',
        icon: Users,
        href: users().url,
    },
    {
        value: 'audit',
        label: 'Audit log',
        group: 'Pages',
        icon: ScrollText,
        href: audit().url,
    },
];

const items = computed(() => {
    const typed = query.value.trim().toLowerCase();
    const matching = pages.filter((item) =>
        item.label.toLowerCase().includes(typed),
    );

    return [...matching, ...found.value];
});

watch(query, (value) => {
    clearTimeout(timer);

    if (value.trim().length < 2) {
        found.value = [];
        loading.value = false;

        return;
    }

    loading.value = true;
    timer = setTimeout(() => void ask(value.trim()), 250);
});

async function ask(value: string): Promise<void> {
    const ask = ++asked;
    const response = await fetch(search.url({ query: { q: value } }), {
        headers: { Accept: 'application/json' },
    });

    if (ask !== asked) {
        return;
    }

    found.value = response.ok
        ? ((await response.json()) as XCommandItem[])
        : [];
    loading.value = false;
}

function go(item: XCommandItem): void {
    if (item.href) {
        router.visit(item.href);
    }
}
</script>

<template>
    <XCommandPalette
        v-model:open="open"
        v-model:query="query"
        :items
        :loading
        remote
        placeholder="Search users by name or email…"
        empty-text="Nobody by that name or email."
        @select="go"
    />
</template>
