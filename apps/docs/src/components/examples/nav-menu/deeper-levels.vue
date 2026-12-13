<script setup lang="ts">
import { ShoppingBag } from '@dunarc/icons';
import { XNavMenu } from '@/components/x/nav-menu';
</script>

<template>
    <XNavMenu
        :items="[
            {
                label: 'Store',
                icon: ShoppingBag,
                children: [
                    { label: 'Orders', href: '/store/orders' },
                    {
                        label: 'Products',
                        children: [
                            { label: 'All products', href: '/store/products' },
                            { label: 'Categories', href: '/store/products/categories' },
                            { label: 'Stock', href: '/store/products/stock' },
                        ],
                    },
                    { label: 'Customers', href: '/store/customers' },
                ],
            },
        ]"
        current="/store/products/categories"
        indicator="arrow"
        label="Store"
        class="w-64"
    />
</template>
