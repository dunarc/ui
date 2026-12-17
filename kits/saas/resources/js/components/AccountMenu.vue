<script setup lang="ts">
import { LogOut, Monitor } from '@dunarc/icons';
import { router, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import {
    XDropdownMenu,
    XDropdownMenuItem,
    XDropdownMenuLabel,
    XDropdownMenuRadio,
    XDropdownMenuSeparator,
    XDropdownMenuSub,
} from '@/components/x/dropdown-menu';
import { useTheme, type XThemePreference } from '@/components/x/theme-toggle';
import { logout } from '@/routes';

/* The signed-in person at the foot of the sidebar, with their menu. */
defineProps<{ collapsed: boolean }>();

const page = usePage();
const user = computed(() => page.props.auth.user);
const { preference, setPreference } = useTheme();

const theme = computed({
    get: () => preference.value ?? 'system',
    set: (next: XThemePreference) => setPreference(next),
});

const themes: { value: XThemePreference; label: string }[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'Same as this device' },
];
</script>

<template>
    <XDropdownMenu v-if="user" side="top" align="start">
        <template #trigger>
            <XButton
                severity="neutral"
                scheme="ghost"
                :icon="collapsed"
                :block="!collapsed"
                :class="!collapsed && 'h-auto px-2 py-2'"
                :aria-label="`Account menu for ${user.name}`"
            >
                <XAvatar :name="user.name" size="sm" colorful decorative />
                <span
                    v-if="!collapsed"
                    class="flex min-w-0 flex-1 flex-col text-left"
                >
                    <span class="truncate text-[0.84375rem] font-medium">{{
                        user.name
                    }}</span>
                    <span
                        class="truncate text-xs font-normal text-muted-foreground"
                        >{{ user.email }}</span
                    >
                </span>
            </XButton>
        </template>
        <XDropdownMenuLabel>{{ user.email }}</XDropdownMenuLabel>
        <XDropdownMenuSub label="Theme" :icon="Monitor">
            <XDropdownMenuRadio
                v-model="theme"
                :options="themes"
                label="Theme"
            />
        </XDropdownMenuSub>
        <XDropdownMenuSeparator />
        <XDropdownMenuItem :icon="LogOut" @select="router.post(logout().url)">
            Sign out
        </XDropdownMenuItem>
    </XDropdownMenu>
</template>
