<script setup lang="ts">
import { Activity, CircleHelp } from '@dunarc/icons';
import { usePage } from '@inertiajs/vue3';
import AppBrand from '@/components/AppBrand.vue';
import { XButton } from '@/components/x/button';
import type { ErrorProps } from '@/types';

/*
 * The frame of every error page: the brand, and the status page and help centre when
 * APP_STATUS_URL and APP_HELP_URL are set. Each page draws its own background inside it.
 */
const page = usePage<ErrorProps>();
</script>

<template>
    <div
        class="relative isolate flex min-h-svh flex-col overflow-hidden bg-background text-foreground"
    >
        <header
            class="relative z-10 flex h-16 items-center gap-2.5 px-5 sm:h-18 sm:px-10"
        >
            <AppBrand href="/" />
            <nav
                v-if="page.props.links.status || page.props.links.help"
                aria-label="Help"
                class="ml-auto flex items-center gap-1.5 max-sm:hidden"
            >
                <XButton
                    v-if="page.props.links.status"
                    as-child
                    severity="secondary"
                    scheme="ghost"
                    size="sm"
                    class="text-muted-foreground"
                >
                    <a
                        :href="page.props.links.status"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Activity class="size-4" />System status
                    </a>
                </XButton>
                <XButton
                    v-if="page.props.links.help"
                    as-child
                    severity="secondary"
                    scheme="ghost"
                    size="sm"
                    class="text-muted-foreground"
                >
                    <a
                        :href="page.props.links.help"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <CircleHelp class="size-4" />Help centre
                    </a>
                </XButton>
            </nav>
        </header>

        <slot />
    </div>
</template>
