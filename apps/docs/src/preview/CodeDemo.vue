<script setup lang="ts">
import { XCode, XInlineCode } from '@/components/x/code-block';

const drawer = `<script setup>
import { ref } from 'vue'

const open = ref(false)
const form = ref({ name: '', email: '' })
<\/script>

<template>
    <XButton @click="open = true">Edit customer</XButton>
    <XDrawer v-model:open="open" title="Edit customer">
        <XInput v-model="form.name" label="Name" />
        <XInput v-model="form.email" label="Email" />
    </XDrawer>
</template>`;

const invoice = `import { computed, type Ref } from 'vue'

// Adds up every line on an invoice
export function useInvoice(items: Ref<Item[]>) {
    const total = computed(() =>
        items.value.reduce((sum, item) => sum + item.price, 0)
    )
    return { total }
}`;

const change = `export default defineConfig({
-    radius: 'md',
+    radius: 'lg',
    brand: '#e5322d',
})`;

const controller = `<?php

namespace App\\Http\\Controllers;

use App\\Models\\Invoice;
use Inertia\\Inertia;
use Inertia\\Response;

class InvoiceController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('invoices/Index', [
            'invoices' => Invoice::query()->latest()->paginate(25),
        ]);
    }
}`;

const update = `$ npx dunarc update
9 files updated
2 merged with your edits`;
</script>

<template>
    <section id="code" class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Code block</h2>
        <XCode :files="[{ filename: 'InvoiceDrawer.vue', code: drawer, highlight: '11-12' }, { filename: 'useInvoice.ts', code: invoice, highlight: '5-6' }]" />
        <div class="grid items-start gap-5 sm:grid-cols-2">
            <XCode terminal code="npx dunarc add code-block" />
            <XCode diff filename="dunarc.config.ts" :code="change" />
            <XCode filename="InvoiceController.php" :collapse="8" :code="controller" />
            <XCode terminal filename="Update" :code="update" />
        </div>
        <p class="text-sm leading-7">Run <XInlineCode>npx dunarc init</XInlineCode> once. Then add any piece with <XInlineCode>dunarc add</XInlineCode> and its name, like <XInlineCode>dunarc add drawer</XInlineCode>.</p>
    </section>
</template>
