<script setup lang="ts">
import { Building2, Check, Copy, Mail, Phone } from '@lucide/vue';
import { computed, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XHoverCard } from '@/components/x/hover-card';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import type { XPerson } from './types';
import XPersonLabel from './XPersonLabel.vue';

const props = withDefaults(
    defineProps<{
        person: XPerson;
        /** Their page. */
        href?: string;
        size?: 'xs' | 'sm' | 'md';
        avatarOnly?: boolean;
        /** No card on hover. */
        plain?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 'sm' },
);

const phone = computed(() => {
    const value = props.person.phone;

    return typeof value === 'string' ? { formatted: value, e164: value.replace(/[^\d+]/g, '') } : value;
});

const copied = ref(false);

async function copyPhone(): Promise<void> {
    await navigator.clipboard.writeText(phone.value!.e164);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
}

const rootClass = computed(() => cn('x-person-preview inline-flex max-w-full min-w-0 items-center gap-2.5 rounded-lg text-left text-sm', props.class));
</script>

<template>
    <XLink v-if="plain" :href="href" :class="cn(rootClass, href && focusClass)"><XPersonLabel :person="person" :size="size" :avatar-only="avatarOnly" /></XLink>
    <XHoverCard v-else>
        <template #trigger>
            <XLink as="button" v-bind="href ? {} : { type: 'button' }" :href="href" data-x-table-ignore :class="cn(rootClass, focusClass)"><XPersonLabel :person="person" :size="size" :avatar-only="avatarOnly" /></XLink>
        </template>
        <div class="flex items-center gap-3"><XPersonLabel :person="person" size="md" /></div>
        <ul v-if="person.department || person.email || phone" class="mt-4 flex flex-col gap-2 text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0">
            <li v-if="person.department" class="flex items-center gap-2"><Building2 :stroke-width="1.5" aria-hidden="true" />{{ person.department }}</li>
            <li v-if="person.email" class="flex items-center gap-2"><Mail :stroke-width="1.5" aria-hidden="true" /><a :href="`mailto:${person.email}`" class="min-w-0 truncate hover:text-foreground">{{ person.email }}</a></li>
            <li v-if="phone" class="flex items-center gap-2">
                <Phone :stroke-width="1.5" aria-hidden="true" /><a :href="`tel:${phone.e164}`" class="min-w-0 flex-1 truncate hover:text-foreground">{{ phone.formatted }}</a>
                <XButton icon severity="neutral" scheme="ghost" class="-my-1.5 size-8" :aria-label="copied ? 'Copied' : 'Copy phone number'" @click="copyPhone"><Check v-if="copied" :stroke-width="1.5" /><Copy v-else :stroke-width="1.5" /></XButton>
            </li>
        </ul>
    </XHoverCard>
</template>
