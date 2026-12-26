<script setup lang="ts">
import { Anchor, Bell, Book, Calendar, Camera, ChartBar, Cloud, Coffee, Compass, Cpu, CreditCard, Flag, Folder, Gift, Globe, Heart, Image, Leaf, Lock, Mail, Map, Mic, Music, Palette, Phone, Play, Puzzle, Rocket, ShoppingBag, Star, Sun, Trophy, Truck, Users, Zap } from '@dunarc/icons';

/** Five rows of seven. The middle one is drawn larger. */
const icons = [Camera, Heart, Calendar, Bell, Cloud, Map, Lock, Users, Mail, Sun, Play, Mic, Music, Truck, Gift, Globe, Zap, Star, Coffee, Phone, Folder, ChartBar, ShoppingBag, Anchor, Compass, Trophy, Leaf, Cpu, Flag, Image, CreditCard, Book, Rocket, Palette, Puzzle];
const middle = 17;

/** Steps from the middle, so the icons grow outwards from it, one ring after another. */
const steps = (index: number): number => Math.abs((index % 7) - 3) + Math.abs(Math.floor(index / 7) - 2);
</script>

<template>
    <div class="absolute top-1/2 left-1/2 grid -translate-1/2 grid-cols-[repeat(7,2.875rem)] mask-[radial-gradient(closest-side,#000_35%,transparent)]">
        <span v-for="(icon, index) in icons" :key="index" class="flex h-10.5 items-center justify-center transition-transform duration-400 group-hover:scale-118 motion-reduce:transform-none" :style="{ transitionDelay: `${steps(index) * 45}ms` }"><component :is="icon" v-if="index !== middle" class="size-5" :stroke-width="1.5" /></span>
    </div>
    <span class="absolute top-1/2 left-1/2 flex size-13 -translate-1/2 items-center justify-center rounded-[1.0625rem] bg-primary text-primary-foreground"><Star class="size-6.5" :stroke-width="1.5" /></span>
</template>
