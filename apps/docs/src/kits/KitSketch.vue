<script setup lang="ts">
const colors = ['#2dd4a4', '#7aa7f5', '#a78bfa', '#f59e5b'];
const color = (index: number) => ({ backgroundColor: `${colors[index % 4]}59` });
const rail = ['w-[70%] h-2.5 bg-border', 'w-[90%]', 'w-[90%]', 'w-3/4', 'w-[82%]', 'w-[64%]'];
</script>

<!-- A drawing of an admin, for a kit that has no pictures yet. -->
<template>
    <div class="flex aspect-16/10" aria-hidden="true">
        <div class="flex w-[21%] flex-col gap-2.5 border-e border-border px-3 py-3.5">
            <span v-for="(size, index) in rail" :key="index" :class="['h-2 rounded-sm bg-muted', size]" />
        </div>
        <div class="flex min-w-0 flex-1 flex-col gap-3 p-4">
            <div class="grid grid-cols-3 gap-2.5">
                <div v-for="card in 3" :key="card" class="flex flex-col gap-2 rounded-md border border-border p-2.5">
                    <span class="h-2 w-1/2 rounded-sm bg-muted" /><span class="h-3.5 w-[70%] rounded-sm bg-border" />
                </div>
            </div>
            <div v-for="row in 5" :key="row" class="flex items-center gap-2.5 border-t border-border pt-2.5">
                <span class="size-4.5 rounded-sm" :style="color(row - 1)" /><span class="h-2 w-[34%] rounded-sm bg-muted" />
                <span class="ms-auto h-2 w-[16%] rounded-sm bg-muted" /><span class="h-3.5 w-[12%] rounded-md" :style="color(row)" />
            </div>
        </div>
    </div>
</template>
