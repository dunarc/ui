<script setup lang="ts">
import { XImageZoom } from '@/components/x/image-zoom';
import { shopPhotos } from '../../media';

const products = [
    { id: 1, url: '#product-1', name: 'Leather watch', price: '₦85,000', photo: shopPhotos.watch },
    { id: 2, url: '#product-2', name: 'Ankara fabric', price: '₦18,500', photo: shopPhotos.ankara },
    { id: 3, url: '#product-3', name: 'Denim clutch', price: '₦32,000', photo: shopPhotos.clutch },
];
</script>

<template>
    <ul class="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
        <li v-for="product in products" :key="product.id" class="relative flex flex-col gap-2">
            <XImageZoom :src="product.photo" alt="" area="li" :zoom="1.3" class="aspect-4/3 rounded-card" />
            <div class="flex justify-between text-sm">
                <a :href="product.url" class="font-medium after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">{{ product.name }}</a>
                <span class="text-muted-foreground">{{ product.price }}</span>
            </div>
        </li>
    </ul>
</template>
