<script setup lang="ts">
import { ref } from 'vue';
import { XButtonGroup, XButtonGroupText } from '@/components/x/button-group';
import { XField } from '@/components/x/field';
import { XInput } from '@/components/x/input';

const shop = ref('acme');
</script>

<template>
    <XField
        v-slot="{ control }"
        label="Shop address"
        hint="You can change it later"
        class="max-w-xs"
    >
        <XButtonGroup>
            <XButtonGroupText>https://</XButtonGroupText>
            <XInput v-model="shop" v-bind="control" />
            <XButtonGroupText>.shop.com</XButtonGroupText>
        </XButtonGroup>
    </XField>
</template>
