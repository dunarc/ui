<script setup lang="ts">
import { Star } from '@dunarc/icons';
import { ref } from 'vue';
import { XField } from '@/components/x/field';

const rating = ref(4);
</script>

<template>
    <div>
        <!-- Your own control, with the library's label and hint. -->
        <XField v-slot="{ control }" group label="How was your order?" :hint="`${rating} out of 5`">
            <div v-bind="control" role="radiogroup" class="flex gap-1">
                <label v-for="star in 5" :key="star" class="cursor-pointer rounded-md p-1 has-focus-visible:outline-2 has-focus-visible:outline-ring">
                    <input v-model="rating" type="radio" name="rating" class="sr-only" :value="star" :aria-label="`${star} out of 5`" />
                    <Star :class="['size-7', star <= rating ? 'fill-warning-ink text-warning-ink' : 'text-border-strong']" :stroke-width="1.5" />
                </label>
            </div>
        </XField>
    </div>
</template>
