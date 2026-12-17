<script setup lang="ts">
import {
    Check,
    Copy,
    Download,
    KeyRound,
    Printer,
    TriangleAlert,
} from '@dunarc/icons';
import { usePage } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import SettingsModal from './SettingsModal.vue';

/*
 * "Save your recovery codes": after turning two-factor on, after "Make new codes", and from "Show".
 * Fortify gives 8 codes and swaps in a new one each time a code is used, so there are always 8.
 */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    codes: string[];
    /** `setup` is step 2 of turning it on, `new` follows Make new codes, `show` only shows them. */
    mode: 'setup' | 'new' | 'show';
}>();

const page = usePage();
const saved = ref(false);
const copied = ref(false);

const mustConfirm = computed(() => props.mode !== 'show');

watch(open, (isOpen) => {
    if (isOpen) {
        saved.value = false;
    }
});

const text = computed(
    () =>
        `${page.props.name} recovery codes\n${page.props.auth.user?.email ?? ''}\n\n${props.codes.join('\n')}\n\nEach code signs you in once.\n`,
);

async function copy(): Promise<void> {
    await navigator.clipboard.writeText(props.codes.join('\n'));
    copied.value = true;
    setTimeout(() => (copied.value = false), 1600);
}

function download(): void {
    const link = document.createElement('a');

    link.href = URL.createObjectURL(
        new Blob([text.value], { type: 'text/plain' }),
    );
    link.download = `${page.props.name.toLowerCase().replace(/\W+/g, '-')}-recovery-codes.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
}

/** Prints only the codes, from a frame of their own. */
function print(): void {
    const frame = document.createElement('iframe');

    frame.style.position = 'fixed';
    frame.style.inset = '0';
    frame.style.width = '0';
    frame.style.height = '0';
    frame.style.border = '0';
    document.body.append(frame);

    const doc = frame.contentDocument;

    if (doc) {
        const pre = doc.createElement('pre');

        pre.textContent = text.value;
        pre.style.font = '14px/1.8 ui-monospace, monospace';
        doc.body.append(pre);
        frame.contentWindow?.print();
    }

    setTimeout(() => frame.remove(), 1000);
}
</script>

<template>
    <SettingsModal
        v-model:open="open"
        title="Save your recovery codes"
        description="If you lose your phone, each code signs you in once. Keep them somewhere safe, such as your password manager."
        :icon="KeyRound"
        width="lg"
    >
        <div
            class="overflow-hidden rounded-xl border border-border bg-muted/40"
        >
            <ul class="grid grid-cols-2 gap-x-2 p-2">
                <li
                    v-for="(code, index) in codes"
                    :key="code"
                    class="flex h-10 items-center gap-2.5 px-3 font-mono text-sm tracking-wide"
                >
                    <span class="w-3.5 text-[0.71875rem] text-muted-foreground">
                        {{ index + 1 }}
                    </span>
                    {{ code }}
                </li>
            </ul>
            <div
                class="flex flex-wrap gap-1.5 border-t border-border bg-card p-2"
            >
                <XButton
                    size="sm"
                    severity="neutral"
                    scheme="ghost"
                    @click="copy"
                >
                    <component :is="copied ? Check : Copy" class="size-4" />
                    {{ copied ? 'Copied' : 'Copy all' }}
                </XButton>
                <XButton
                    size="sm"
                    severity="neutral"
                    scheme="ghost"
                    @click="download"
                >
                    <Download class="size-4" />
                    Download .txt
                </XButton>
                <XButton
                    size="sm"
                    severity="neutral"
                    scheme="ghost"
                    @click="print"
                >
                    <Printer class="size-4" />
                    Print
                </XButton>
            </div>
        </div>

        <p
            v-if="mode === 'new'"
            class="flex gap-2.5 rounded-xl bg-warning/15 px-3.5 py-3 text-[0.8125rem] text-warning-ink"
        >
            <TriangleAlert class="mt-px size-4 shrink-0" aria-hidden="true" />
            <span>
                These are the only ones that work now. Any codes you saved
                before have stopped working.
            </span>
        </p>

        <XCheckbox
            v-if="mustConfirm"
            v-model="saved"
            label="I have saved these codes"
        />

        <template v-if="mode === 'setup'" #footer-start>Step 2 of 2</template>
        <template #footer>
            <XButton :disabled="mustConfirm && !saved" @click="open = false">
                Done
            </XButton>
        </template>
    </SettingsModal>
</template>
