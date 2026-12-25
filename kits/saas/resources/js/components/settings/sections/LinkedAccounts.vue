<script setup lang="ts">
import { Info } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import ProviderIcon from '@/components/auth/ProviderIcon.vue';
import { XButton } from '@/components/x/button';
import { useXConfirmPopup } from '@/components/x/confirm-popup';
import { XSettingsSection } from '@/components/x/settings-dialog';
import { destroy } from '@/routes/settings/linked-accounts';
import type { LinkedAccount } from '@/types';
import SettingsRow from '../SettingsRow.vue';
import { shortDate } from './time';

/* Linked accounts in Settings › Security. One can be unlinked while another way to sign in remains. */
const props = defineProps<{
    accounts: LinkedAccount[];
    hasPassword: boolean;
}>();

const emit = defineEmits<{ setPassword: [] }>();

const popup = useXConfirmPopup();

const canUnlink = () => props.hasPassword || props.accounts.length > 1;

/** "your password or GitHub", for the question before unlinking. */
function otherWays(account: LinkedAccount): string {
    const ways = [
        ...(props.hasPassword ? ['your password'] : []),
        ...props.accounts
            .filter((other) => other.id !== account.id)
            .map((other) => other.provider.label),
    ];

    return ways.length > 1
        ? `${ways.slice(0, -1).join(', ')} or ${ways.at(-1)}`
        : (ways[0] ?? '');
}

async function unlink(
    event: MouseEvent,
    account: LinkedAccount,
): Promise<void> {
    const confirmed = await popup.require({
        target: event,
        title: `Unlink ${account.provider.label}?`,
        description: `You can still sign in with ${otherWays(account)}. Link it again at any time by signing in with it.`,
        confirmLabel: 'Unlink',
        align: 'end',
    });

    if (confirmed) {
        router.delete(destroy(account.id).url, {
            preserveScroll: true,
            preserveState: true,
        });
    }
}
</script>

<template>
    <XSettingsSection
        v-if="accounts.length > 0"
        title="Linked accounts"
        description="Sign in with these as well as your password. You can unlink one while you have another way in."
    >
        <div class="overflow-hidden rounded-xl border border-border">
            <SettingsRow
                v-for="account in accounts"
                :key="account.id"
                :tile-class="
                    account.provider.value === 'github'
                        ? 'bg-neutral-900 text-white'
                        : 'border border-border bg-card'
                "
            >
                <template #icon>
                    <ProviderIcon :provider="account.provider.value" />
                </template>
                {{ account.provider.label }}
                <template #meta>
                    <template v-if="canUnlink()">
                        {{ account.handle }}
                        <template v-if="account.linkedAt">
                            · linked {{ shortDate(account.linkedAt) }}
                        </template>
                    </template>
                    <template v-else>
                        {{ account.handle }} · your only way to sign in
                    </template>
                </template>
                <template #actions>
                    <XButton
                        severity="neutral"
                        scheme="ghost"
                        :disabled="!canUnlink()"
                        @click="unlink($event, account)"
                    >
                        Unlink
                    </XButton>
                </template>
            </SettingsRow>
            <div
                v-if="!canUnlink()"
                class="flex flex-wrap items-center gap-2.5 border-t border-border bg-muted/40 px-4 py-2.5 text-[0.8125rem] text-muted-foreground"
            >
                <Info class="size-4 shrink-0" aria-hidden="true" />
                <span class="min-w-0 flex-1">
                    Set a password first, so you can still get in.
                </span>
                <XButton
                    size="sm"
                    severity="neutral"
                    scheme="outline"
                    @click="emit('setPassword')"
                >
                    Set a password
                </XButton>
            </div>
        </div>
    </XSettingsSection>
</template>
