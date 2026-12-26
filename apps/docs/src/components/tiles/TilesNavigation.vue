<script setup lang="ts">
import { ArrowLeft, ChevronRight, ChevronsUpDown, Monitor, Moon, Pause, Sun } from '@dunarc/icons';

defineProps<{ name: string }>();
</script>

<template>
    <span v-if="name === 'breadcrumb'" class="flex items-center gap-1.5 text-muted-foreground">Customers<ChevronRight class="size-3.5" :stroke-width="1.5" /><span class="text-foreground">Acme Ltd</span></span>
    <span v-else-if="name === 'link'" class="underline underline-offset-4">Read the terms</span>
    <span v-else-if="name === 'page-back'" class="flex items-center gap-3 text-base font-semibold"><span class="flex size-9 items-center justify-center rounded-lg border border-border bg-card"><ArrowLeft class="size-4" :stroke-width="1.5" /></span>Acme Ltd</span>
    <span v-else-if="name === 'pagination'" class="flex gap-1.5"><span v-for="page in 4" :key="page" :class="['flex size-9 items-center justify-center rounded-[0.625rem]', page === 2 ? 'bg-primary text-primary-foreground' : 'border border-border bg-card']">{{ page }}</span></span>
    <span v-else-if="name === 'sheet-nav'" class="flex w-3/5 items-center justify-between rounded-lg border border-border bg-card px-3.5 py-2.5">Profile<ChevronsUpDown class="size-4 text-muted-foreground" :stroke-width="1.5" /></span>
    <span v-else-if="name === 'sidebar'" class="flex h-25 w-3/5 overflow-hidden rounded-lg border border-border bg-background"><span class="flex w-1/3 flex-col gap-2 border-e border-border bg-card p-2.5"><span class="h-2 rounded-pill bg-foreground" /><span v-for="line in 3" :key="line" class="h-2 rounded-pill bg-border" /></span><span class="m-2.5 h-3 w-1/3 rounded-pill bg-border" /></span>
    <span v-else-if="name === 'step-player'" class="flex items-center gap-2"><span class="flex h-11 items-center gap-2 rounded-pill bg-muted px-4"><span class="size-2 rounded-full bg-foreground" /><span class="h-2 w-11 overflow-hidden rounded-pill bg-border"><span class="block h-full w-1/2 rounded-pill bg-foreground" /></span><span v-for="dot in 3" :key="dot" class="size-2 rounded-full bg-border-strong" /></span><span class="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground"><Pause class="size-5" :stroke-width="1.5" /></span></span>
    <span v-else-if="name === 'tabs'" class="flex rounded-lg border border-border bg-card p-1 text-[0.8125rem] font-medium"><span class="rounded-md bg-foreground px-3.5 py-2 text-background">Details</span><span class="px-3.5 py-2 text-muted-foreground">Files</span></span>
    <span v-else-if="name === 'theme-toggle'" class="flex gap-1 rounded-lg bg-muted p-1 *:rounded-md *:p-2.5"><span><Sun class="size-4" :stroke-width="1.5" /></span><span class="bg-card"><Moon class="size-4" :stroke-width="1.5" /></span><span><Monitor class="size-4" :stroke-width="1.5" /></span></span>
    <span v-else-if="name === 'wizard'" class="flex items-center gap-2"><template v-for="step in 3" :key="step"><span v-if="step > 1" class="h-px w-6 bg-border-strong" /><span :class="['flex size-8 items-center justify-center rounded-pill text-[0.8125rem]', step === 1 ? 'bg-primary text-primary-foreground' : 'border border-border bg-card']">{{ step }}</span></template></span>
</template>
