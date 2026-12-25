<script setup lang="ts">
import {
    Building,
    CreditCard,
    LayoutDashboard,
    ScrollText,
    Users,
} from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import { XCommandPalette, type XCommandItem } from '@/components/x/command';
import { audit, home, search } from '@/routes/admin';
// @kit billing
import { index as payments } from '@/routes/admin/payments';
// @end
// @kit teams
import { index as teams } from '@/routes/admin/teams';
// @end
import { index as users } from '@/routes/admin/users';

/* ⌘K in the owner admin: its pages, and people, teams and payments from app/Http/Controllers/Admin/SearchController. */
const open = defineModel<boolean>('open', { default: false });

let placeholder = 'Search users by name or email…';
// @kit teams
placeholder = 'Search users and teams…';
// @end
// @kit billing
placeholder = 'Search users and payments…';
// @kit teams
placeholder = 'Search users, teams and payments…';
// @end
// @end

const query = ref('');
const found = ref<XCommandItem[]>([]);
const loading = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
let asked = 0;

const pages: XCommandItem[] = [
    {
        value: 'overview',
        label: 'Overview',
        group: 'Pages',
        icon: LayoutDashboard,
        href: home().url,
    },
    {
        value: 'users',
        label: 'Users',
        group: 'Pages',
        icon: Users,
        href: users().url,
    },
    // @kit teams
    {
        value: 'teams',
        label: 'Teams',
        group: 'Pages',
        icon: Building,
        href: teams().url,
    },
    // @end
    // @kit billing
    {
        value: 'payments',
        label: 'Payments',
        group: 'Pages',
        icon: CreditCard,
        href: payments().url,
    },
    // @end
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
        :placeholder
        empty-text="Nothing by that name."
        @select="go"
    />
</template>
