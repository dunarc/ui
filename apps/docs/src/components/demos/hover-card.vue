<script setup lang="ts">
import { Globe, MapPin } from '@dunarc/icons';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XHoverCard } from '@/components/x/hover-card';
import { XLink } from '@/components/x/link';
import { XMoney } from '@/components/x/money';
import { XStatusBadge } from '@/components/x/status-badge';
import { companyLogo, homePhotos, people } from '../media';

const customer = {
    name: 'Acme Ltd',
    about: 'Office furniture supplier. Orders every month and pays by bank transfer.',
    city: 'Lagos, Nigeria',
    website: 'acme.example',
    logo: companyLogo,
    cover: homePhotos.livingRoom,
    manager: people.ada,
};
</script>

<template>
    <p>
        Invoice sent to
        <XHoverCard align="center" class="w-92 overflow-hidden p-0">
            <template #trigger><XLink underline href="#">{{ customer.name }}</XLink></template>

            <img :src="customer.cover" alt="" class="h-24 w-full object-cover" />

            <div class="flex flex-col gap-4 px-5 pb-5">
                <img :src="customer.logo" alt="" class="-mt-8 size-14 rounded-xl ring-4 ring-popover" />
                <div class="-mt-1 flex items-start gap-3.5">
                    <div class="min-w-0 flex-1">
                        <p class="truncate text-base font-semibold">{{ customer.name }}</p>
                        <p class="text-muted-foreground">Customer since 2024</p>
                    </div>
                    <XStatusBadge size="sm" :status="{ label: 'Active', colour: 'success' }" />
                </div>
                <p class="leading-relaxed text-muted-foreground">{{ customer.about }}</p>
                <div class="flex flex-wrap gap-x-5 gap-y-2 text-muted-foreground">
                    <span class="flex items-center gap-1.5"><MapPin class="size-4" :stroke-width="1.5" />{{ customer.city }}</span>
                    <span class="flex items-center gap-1.5"><Globe class="size-4" :stroke-width="1.5" />{{ customer.website }}</span>
                </div>
            </div>

            <dl class="grid grid-cols-3 divide-x divide-border border-y border-border text-center">
                <div class="flex flex-col-reverse gap-0.5 py-3.5"><dt class="text-xs text-muted-foreground">Open invoices</dt><dd class="text-base font-semibold">12</dd></div>
                <div class="flex flex-col-reverse gap-0.5 py-3.5"><dt class="text-xs text-muted-foreground">Owed</dt><dd class="text-base font-semibold"><XMoney :value="1845000" currency="USD" compact /></dd></div>
                <div class="flex flex-col-reverse gap-0.5 py-3.5"><dt class="text-xs text-muted-foreground">Pays within</dt><dd class="text-base font-semibold">9 days</dd></div>
            </dl>

            <div class="flex items-center gap-2.5 px-5 py-3.5">
                <XAvatar decorative size="sm" :name="customer.manager.name" :src="customer.manager.src" />
                <p class="min-w-0 flex-1 truncate">{{ customer.manager.name }}<span class="block text-xs text-muted-foreground">Account manager</span></p>
                <XButton as-child size="sm" severity="secondary"><XLink href="#">View customer</XLink></XButton>
            </div>
        </XHoverCard>
    </p>
</template>
