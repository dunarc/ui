<script setup lang="ts">
import { Rocket } from '@dunarc/icons';
import { XBorderBeam } from '@/components/x/border-beam';
import { XProgress } from '@/components/x/progress';
</script>

<template>
    <XBorderBeam :duration="6" class="w-80 border border-border bg-card">
        <XBorderBeam :duration="6" :delay="-3" color="var(--chart-2)" class="-m-px flex flex-col gap-4 p-6">
            <div class="flex items-center gap-3">
                <Rocket class="size-5 text-muted-foreground" />
                <div class="min-w-0">
                    <p class="font-medium">Deploying to production</p>
                    <p role="status" class="text-sm text-muted-foreground">Building the app, step 3 of 5</p>
                </div>
            </div>
            <XProgress :value="60" label="Deploy" active />
        </XBorderBeam>
    </XBorderBeam>
</template>
