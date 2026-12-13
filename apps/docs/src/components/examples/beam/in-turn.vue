<script setup lang="ts">
import { Laptop, Server, User, Wallet } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const customer = ref<HTMLElement>();
const app = ref<HTMLElement>();
const server = ref<HTMLElement>();
const bank = ref<HTMLElement>();

const step = 'z-1 flex flex-col items-center gap-2 text-xs text-muted-foreground';
const circle = 'flex size-12 items-center justify-center rounded-full border-2 border-border bg-card text-foreground';
</script>

<template>
    <div ref="box" class="relative grid w-full max-w-xl grid-cols-4 justify-items-center py-10">
        <span :class="step"><span ref="customer" :class="circle"><User class="size-5" /></span>Customer</span>
        <span :class="step"><span ref="app" :class="circle"><Laptop class="size-5" /></span>Your app</span>
        <span :class="step"><span ref="server" :class="circle"><Server class="size-5" /></span>Server</span>
        <span :class="step"><span ref="bank" :class="circle"><Wallet class="size-5" /></span>Bank</span>
        <XBeam :container="box" :from="customer" :to="app" :duration="1.5" :repeat-delay="1.5" />
        <XBeam :container="box" :from="app" :to="server" :duration="1.5" :delay="0.6" :repeat-delay="1.5" />
        <XBeam :container="box" :from="server" :to="bank" :duration="1.5" :delay="1.2" :repeat-delay="1.5" />
    </div>
</template>
