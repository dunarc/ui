<script setup lang="ts">
// @kit billing
import { CreditCard } from '@dunarc/icons';
// @end
import { ShieldCheck } from '@dunarc/icons';
// @kit teams
import { Users } from '@dunarc/icons';
// @end
import { XAvatar } from '@/components/x/avatar';
import { XDotGrid } from '@/components/x/dot-grid';
import { XFlickerGrid } from '@/components/x/flicker-grid';

/*
 * The artwork beside the sign-in form in the split and full screen layouts.
 * It is always dark. Change the words and the sample chart to show your own product.
 */
const bars = [
    [36, 18],
    [55, 27],
    [27, 36],
    [64, 27],
    [45, 45],
    [73, 36],
    [55, 55],
    [82, 45],
    [64, 64],
    [91, 55],
    [73, 73],
    [100, 82],
];
</script>

<template>
    <div
        class="relative isolate overflow-hidden bg-[#0A0A0E] text-[#F5F5F7]"
        aria-hidden="true"
    >
        <div
            class="absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_78%_8%,color-mix(in_oklab,var(--color-primary)_62%,transparent),transparent_70%),radial-gradient(45%_40%_at_0%_100%,color-mix(in_oklab,var(--color-primary)_28%,transparent),transparent_70%)]"
        />
        <XDotGrid :gap="24" :opacity="0.16" fade="top" class="text-white" />
        <XFlickerGrid
            :size="20"
            :gap="4"
            :opacity="0.6"
            :chance="0.15"
            fade="top"
            class="text-primary [mask-image:radial-gradient(70%_60%_at_75%_25%,#000,transparent_75%)]"
        />

        <div
            class="absolute top-8 left-10 inline-flex h-8 items-center gap-2.5 rounded-pill border border-white/12 bg-white/7 pr-3.5 pl-1.5 text-[0.8125rem] text-[#EDEDF2] backdrop-blur-sm"
        >
            <span
                class="grid h-5.5 place-items-center rounded-pill bg-primary px-2 text-[0.71875rem] font-semibold text-primary-foreground"
                >New</span
            >
            Board view for projects is here
        </div>

        <div
            class="absolute top-37.5 right-14 flex w-120 max-w-[calc(100%-7rem)] flex-col gap-3.5 rounded-[1.25rem] border border-white/10 bg-[#14141A]/60 p-5.5 pb-4.5 backdrop-blur-lg"
        >
            <div class="flex flex-col gap-1.5">
                <span class="text-[0.84375rem] font-medium text-[#C8C8D0]"
                    >Project throughput</span
                >
                <span class="flex items-baseline gap-2.5">
                    <span
                        class="font-mono text-[2.125rem] font-medium tracking-[-0.04em]"
                        >94</span
                    >
                    <span class="text-[0.78125rem] text-[#9C9CA6]"
                        >started in 12 weeks</span
                    >
                    <span
                        class="rounded-md bg-[#2EB474]/16 px-1.5 py-0.5 font-mono text-xs text-[#6EE2A8]"
                        >+21%</span
                    >
                </span>
            </div>
            <div class="flex h-30 items-end gap-1.5">
                <span
                    v-for="([started, done], index) in bars"
                    :key="index"
                    class="flex h-full flex-1 items-end gap-0.75"
                >
                    <span
                        class="flex-1 rounded-[3px] bg-primary"
                        :style="{ height: `${started}%` }"
                    />
                    <span
                        class="flex-1 rounded-[3px] bg-[color-mix(in_oklab,var(--color-primary)_38%,#14141A)]"
                        :style="{ height: `${done}%` }"
                    />
                </span>
            </div>
            <div
                class="flex justify-between font-mono text-[0.71875rem] text-[#8E8E98]"
            >
                <span>Sep 29</span><span>Nov 3</span>
                <span class="text-[#F3F3F6]">This week</span>
            </div>
            <div
                class="absolute -top-7.5 -right-6 flex w-73 items-center gap-2.75 rounded-[0.875rem] bg-[#F7F7F5] px-3.5 py-2.75 text-[#121211] shadow-menu"
            >
                <XAvatar name="Zainab Musa" size="sm" colorful decorative />
                <span class="flex min-w-0 flex-col gap-0.5">
                    <span class="text-[0.8125rem] leading-snug"
                        ><b class="font-semibold">Zainab</b> moved Brand refresh
                        to review</span
                    >
                    <span class="text-[0.71875rem] text-[#686862]"
                        >Just now</span
                    >
                </span>
            </div>
        </div>

        <div
            class="absolute right-14 bottom-13 flex w-130 max-w-[calc(100%-7rem)] flex-col gap-7"
        >
            <div class="flex flex-col gap-3.5">
                <p
                    class="text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.035em] text-balance"
                >
                    The calm place your team ships from.
                </p>
                <p class="max-w-110 text-base leading-relaxed text-[#B4B4BE]">
                    Projects, people and plans in one place, so everyone knows
                    what is next and nobody chases updates.
                </p>
            </div>
            <div
                class="flex flex-wrap gap-x-5.5 gap-y-2 border-t border-white/12 pt-5.5 text-[0.84375rem] text-[#D6D6DE]"
            >
                <span class="flex items-center gap-2.25"
                    ><ShieldCheck class="size-4.25" />Two-factor sign-in</span
                >
                <!-- @kit teams -->
                <span class="flex items-center gap-2.25"
                    ><Users class="size-4.25" />Teams and roles</span
                >
                <!-- @end -->
                <!-- @kit billing -->
                <span class="flex items-center gap-2.25"
                    ><CreditCard class="size-4.25" />Billing built in</span
                >
                <!-- @end -->
            </div>
        </div>
    </div>
</template>
