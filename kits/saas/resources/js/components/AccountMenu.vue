<script setup lang="ts">
import { LogOut, Monitor, Settings } from '@dunarc/icons';
// @kit admin
import { ShieldCheck } from '@dunarc/icons';
// @end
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
import { useModifierKey } from '@/components/x/command';
import type { XThemePreference } from '@/components/x/theme-toggle';
import { useAppearance } from '@/composables/useAppearance';
import { useSettings } from '@/composables/useSettings';
import { logout } from '@/routes';
// @kit admin
import { home as adminHome } from '@/routes/admin';
// @end
import type { SharedProps } from '@/types';

/* The signed-in person, with their menu. A row at the foot of the sidebar, or a button of your own in the trigger slot. */
const props = withDefaults(
    defineProps<{
        /** Only the picture, when the side menu is narrow. */
        collapsed?: boolean;
        /** The line under the name. Their email by default; the owner admin shows their role. */
        subtitle?: string;
        side?: 'top' | 'bottom';
        align?: 'start' | 'end';
    }>(),
    {
        collapsed: false,
        subtitle: undefined,
        side: 'top',
        align: 'start',
    },
);

defineSlots<{
    trigger?: (props: {
        user: NonNullable<SharedProps['auth']['user']>;
        /** What the button is, for screen readers. */
        label: string;
    }) => unknown;
}>();

const page = usePage();
const user = computed(() => page.props.auth.user);
const label = computed(
    () =>
        `${user.value?.name}, ${props.subtitle ?? user.value?.email}, account menu`,
);
// @kit admin
// Inside the admin the way back is "Back to the app", so the link in is not shown again.
const inAdmin = computed(() => page.url.startsWith('/admin'));
// @end
const { appearance, set } = useAppearance();
const settings = useSettings();
const mod = useModifierKey();

// Saved on the account, like Settings › Appearance.
const theme = computed({
    get: () => appearance.theme,
    set: (next: XThemePreference) => void set({ theme: next }),
});

const themes: { value: XThemePreference; label: string }[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'Same as this device' },
];
</script>

<template>
    <XDropdownMenu v-if="user" :side :align>
        <template #trigger>
            <slot name="trigger" :user :label>
                <XButton
                    severity="neutral"
                    scheme="ghost"
                    :icon="collapsed"
                    :block="!collapsed"
                    :class="!collapsed && 'h-auto px-2 py-2'"
                    :aria-label="label"
                >
                    <XAvatar
                        :name="user.name"
                        :src="user.avatar"
                        size="sm"
                        colorful
                        decorative
                    />
                    <span
                        v-if="!collapsed"
                        class="flex min-w-0 flex-1 flex-col text-left"
                    >
                        <span class="truncate text-[0.84375rem] font-medium">{{
                            user.name
                        }}</span>
                        <span
                            class="truncate text-xs font-normal text-muted-foreground"
                            >{{ subtitle ?? user.email }}</span
                        >
                    </span>
                </XButton>
            </slot>
        </template>
        <XDropdownMenuLabel>{{ user.email }}</XDropdownMenuLabel>
        <XDropdownMenuItem
            :icon="Settings"
            :shortcut="`${mod},`"
            @select="settings.open()"
        >
            Settings
        </XDropdownMenuItem>
        <!-- @kit admin -->
        <XDropdownMenuItem
            v-if="user.admin && !inAdmin"
            :icon="ShieldCheck"
            @select="router.visit(adminHome().url)"
        >
            Owner admin
        </XDropdownMenuItem>
        <!-- @end -->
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
