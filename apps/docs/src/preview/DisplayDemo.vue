<script setup lang="ts">
import { Building2, Copy, FileText, Pencil, Trash2, Users } from '@lucide/vue';
import { reactive, ref } from 'vue';
import { XAccordion } from '@/components/x/accordion';
import { XAddressCard } from '@/components/x/address-card';
import { XAlert } from '@/components/x/alert';
import { XAppLogo } from '@/components/x/app-logo';
import { XAssetGallery, type XAsset } from '@/components/x/asset-gallery';
import { XAvatarGroup } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XButton } from '@/components/x/button';
import { XCard } from '@/components/x/card';
import { XChip } from '@/components/x/chip';
import { XCommandPalette, XSearchTrigger } from '@/components/x/command';
import { useXConfirm, XConfirmHost } from '@/components/x/confirm';
import { XDateTime } from '@/components/x/date-time';
import { XDialog } from '@/components/x/dialog';
import { XBottomSheet } from '@/components/x/bottom-sheet';
import { XDrawer } from '@/components/x/drawer';
import { XGridContainer } from '@/components/x/grid-container';
import { XMaxWidthContainer } from '@/components/x/max-width-container';
import { XMediaQuery } from '@/components/x/media-query';
import { XDropdownMenu, XDropdownMenuCheckbox, XDropdownMenuItem, XDropdownMenuLabel, XDropdownMenuSeparator, XDropdownMenuSub } from '@/components/x/dropdown-menu';
import { XEmptyState } from '@/components/x/empty-state';
import { XGauge } from '@/components/x/gauge';
import { XHoverCard } from '@/components/x/hover-card';
import { XInput } from '@/components/x/input';
import { XKbd, XKbdGroup } from '@/components/x/kbd';
import type { XTone } from '@/components/x/lib/tone';
import { XLink } from '@/components/x/link';
import { XMoney } from '@/components/x/money';
import { XPageBack } from '@/components/x/page-back';
import { XPagination } from '@/components/x/pagination';
import { XPersonPreview } from '@/components/x/person-preview';
import { XPopover } from '@/components/x/popover';
import { XProgress } from '@/components/x/progress';
import { XScrollArea } from '@/components/x/scroll-area';
import { XSeparator } from '@/components/x/separator';
import { XSpacer } from '@/components/x/spacer';
import { XSheetNav } from '@/components/x/sheet-nav';
import { XSimpleTable } from '@/components/x/simple-table';
import { XSkeleton } from '@/components/x/skeleton';
import { XStatusBadge } from '@/components/x/status-badge';
import { XTabs } from '@/components/x/tabs';
import { XThemeToggle } from '@/components/x/theme-toggle';
import { useXToast, XToaster } from '@/components/x/toast';
import { XTooltip } from '@/components/x/tooltip';
import { XHeading, XSubHeading, XText } from '@/components/x/typography';
import { XWizard, type XWizardStep } from '@/components/x/wizard';
import CodeDemo from './CodeDemo.vue';
import { invoices, statuses } from './data';
import InvoiceTable from './InvoiceTable.vue';

const toast = useXToast();
const confirm = useXConfirm();
const tones: XTone[] = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'];
const tabs = [{ value: 'details', label: 'Details', icon: Building2 }, { value: 'files', label: 'Files', icon: FileText, count: 3 }, { value: 'people', label: 'People', icon: Users }];
const tab = ref('details');
const page = ref(6);
const columnsOn = ref(true);
const searching = ref(false);
const bottomSheet = ref(false);
const wizard = reactive({ step: 'company', name: '', error: '' });
const ada = { name: 'Ada Lovelace', role: 'Engineer', department: 'Product', email: 'ada@example.com', phone: '+234 801 234 5678', presence: 'online' as const };

const picture = (color: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><path fill="${color}" d="M0 0h800v500H0z"/><circle cx="400" cy="250" r="140" fill="white" opacity=".4"/></svg>`)}`;
const files = ref<XAsset[]>([
    { id: 1, name: 'Front of the building.svg', url: picture('#7c8a99'), size: '240 KB', downloadUrl: '#', removable: true, badge: 'Main' },
    { id: 2, name: 'Contract.pdf', url: '/sample.pdf', size: '1.2 MB', downloadUrl: '/sample.pdf' },
    { id: 3, name: 'Accounts.xlsx', url: '#', size: '18 KB', downloadUrl: '#' },
]);

function checkStep(step: XWizardStep): boolean {
    wizard.error = step.value === 'company' && !wizard.name ? 'Enter the company name.' : '';

    return !wizard.error;
}

function upload(): void {
    const id = toast.progress('Uploading contract.pdf');
    let percent = 0;
    const timer = setInterval(() => {
        percent += 20;
        toast.setProgress(id, percent);

        if (percent >= 100) {
            clearInterval(timer);
            toast.complete(id, 'Contract uploaded');
        }
    }, 400);
}

async function removeCustomer(): Promise<void> {
    const confirmed = await confirm.require({
        title: 'Delete Acme Ltd?',
        description: 'Its 12 invoices are deleted too. This cannot be undone.',
        confirmLabel: 'Delete customer',
        confirmPhrase: 'Acme Ltd',
        reasonRequired: true,
        checkboxLabel: 'Email the customer',
        onConfirm: () => new Promise((resolve) => setTimeout(resolve, 1200)),
    });

    toast.info(confirmed ? 'Customer deleted' : 'Nothing was deleted');
}
</script>

<template>
    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Feedback and status</h2>
        <div class="flex flex-wrap gap-2"><XBadge v-for="tone in tones" :key="tone" :tone="tone">{{ tone }}</XBadge><XBadge v-for="tone in tones" :key="tone" :tone="tone" variant="solid">3</XBadge><XBadge tone="info" variant="outline">New</XBadge></div>
        <div class="flex flex-wrap items-center gap-2"><XStatusBadge v-for="status in statuses" :key="status.value" :status="status" /><XStatusBadge v-for="status in statuses" :key="status.value" scheme="solid" size="sm" :status="status" /><XStatusBadge scheme="outline" :status="{ label: 'Late', colour: 'warning' }" /><XStatusBadge scheme="dot" :status="statuses[1]!" /><XStatusBadge scheme="pulse" :status="{ label: 'Live', colour: 'success' }" /></div>
        <div class="flex flex-wrap gap-2"><XChip v-for="tone in tones" :key="tone" :label="tone" :tone="tone" removable /><XChip label="Ada Lovelace" outline :image="files[0]?.url" /></div>
        <XAlert v-for="tone in ['info', 'success', 'warning', 'danger'] as const" :key="tone" :tone="tone" :title="`This is ${tone}`" dismissible>Add a card to keep your data.<template v-if="tone === 'warning'" #actions><XButton size="sm">Add card</XButton></template></XAlert>
        <div class="grid items-center gap-5 sm:grid-cols-3"><XGauge :value="72" label="Storage used" :bands="[{ until: 50, tone: 'success' }, { until: 90, tone: 'warning' }]" /><div class="flex flex-col gap-3"><XSkeleton shape="circle" /><XSkeleton /><XSkeleton class="w-2/3" /></div><XProgress active :value="60" label="Importing" /></div>
        <XEmptyState variant="panel" :icon="Users" title="No customers yet" description="Add your first customer to start sending invoices."><template #action><XButton size="sm">Add customer</XButton></template></XEmptyState>
        <div class="flex flex-wrap gap-3">
            <XButton severity="secondary" @click="toast.success('Invoice sent', { description: 'Acme Ltd will get it by email.' })">Success toast</XButton>
            <XButton severity="secondary" @click="toast.error('Could not save', { action: { label: 'Retry', onClick: () => toast.success('Saved') } })">Error toast</XButton>
            <XButton severity="secondary" @click="upload">Progress toast</XButton>
            <XButton severity="danger" @click="removeCustomer">Delete customer</XButton>
        </div>
    </section>

    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Overlays</h2>
        <div class="flex flex-wrap items-center gap-3">
            <XDropdownMenu align="start">
                <template #trigger><XButton severity="secondary">Menu</XButton></template>
                <XDropdownMenuLabel>Acme Ltd</XDropdownMenuLabel>
                <XDropdownMenuItem :icon="Pencil" shortcut="E">Edit</XDropdownMenuItem>
                <XDropdownMenuItem :icon="FileText" href="#files">Open files</XDropdownMenuItem>
                <XDropdownMenuCheckbox v-model="columnsOn">Show totals</XDropdownMenuCheckbox>
                <XDropdownMenuSub label="Move to" :icon="Copy"><XDropdownMenuItem>Archive</XDropdownMenuItem><XDropdownMenuItem>Leads</XDropdownMenuItem></XDropdownMenuSub>
                <XDropdownMenuSeparator />
                <XDropdownMenuItem :icon="Trash2" danger>Delete</XDropdownMenuItem>
            </XDropdownMenu>
            <XPopover label="Rename"><template #trigger><XButton severity="secondary">Popover</XButton></template><template #default="{ close }"><div class="flex flex-col gap-3"><XInput label="Name" model-value="Acme Ltd" /><XButton size="sm" @click="close">Save</XButton></div></template></XPopover>
            <XDrawer title="Edit customer" description="Changes are saved for everyone."><template #trigger><XButton severity="secondary">Drawer</XButton></template><XInput label="Name" model-value="Acme Ltd" /><template #footer><XButton severity="secondary">Cancel</XButton><XButton>Save</XButton></template></XDrawer>
            <XBottomSheet v-model:open="bottomSheet" title="Share" description="Choose who can see this."><template #trigger><XButton severity="secondary">Bottom sheet</XButton></template><XButton block @click="bottomSheet = false">Copy link</XButton></XBottomSheet>
            <XDialog title="Large dialog" size="xl"><template #trigger><XButton severity="secondary">XL dialog</XButton></template>Room for a wide table.</XDialog>
            <XTooltip text="Copy link"><template #trailing><XKbd>C</XKbd></template><XButton icon severity="secondary" aria-label="Copy link"><Copy class="size-4" :stroke-width="1.5" /></XButton></XTooltip>
            <XHoverCard><template #trigger><XLink underline href="#files">Acme Ltd</XLink></template>Customer since 2024. 12 open invoices.</XHoverCard>
        </div>
        <XSearchTrigger @click="searching = true" />
        <XCommandPalette v-model:open="searching" :items="tabs.map((item) => ({ ...item, group: 'Pages' }))" @select="toast.info(`Chose ${$event.label}`)" />
    </section>

    <CodeDemo />

    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Navigation</h2>
        <div class="flex items-center gap-3"><XPageBack href="#loaders" label="Back to customers" /><XBreadcrumb :items="[{ title: 'Home', href: '#' }, { title: 'Customers', href: '#' }, { title: 'Blue Harbour Logistics and Partners' }]" /></div>
        <XTabs v-for="variant in ['pill', 'underline', 'ghost'] as const" :key="variant" v-model="tab" :variant="variant" :label="variant" :items="tabs"><template v-for="item in tabs" :key="item.value" #[item.value]><XText tone="muted">{{ item.label }}</XText></template></XTabs>
        <XSheetNav v-model="tab" title="Customer" :items="tabs" />
        <XPagination v-model:page="page" :total="196" />
        <div class="flex items-center gap-5"><XAppLogo /><XThemeToggle /></div>
        <XCard title="Wizard">
            <XWizard v-model="wizard.step" :steps="[{ value: 'company', title: 'Your company' }, { value: 'team', title: 'Your team', description: 'You can skip this.' }, { value: 'done', title: 'Review' }]" :before-next="checkStep" @submit="toast.success('Account created')">
                <template #company><XInput v-model="wizard.name" label="Company name" :error="wizard.error" /></template>
                <template #team><XInput label="Email" type="email" /></template>
                <template #done>{{ wizard.name }}</template>
            </XWizard>
        </XCard>
    </section>

    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Layout</h2>
        <XCard title="XGridContainer"><XGridContainer :columns="3"><div v-for="n in 6" :key="n" class="rounded-md bg-muted p-3 text-sm">{{ n }}</div></XGridContainer></XCard>
        <XCard title="XMaxWidthContainer">
            <div class="flex flex-col gap-2"><XMaxWidthContainer v-for="side in ['left', 'center', 'right'] as const" :key="side" max-width="220px" :alignment="side"><div class="rounded-md bg-muted p-3 text-sm">220px, {{ side }}</div></XMaxWidthContainer></div>
        </XCard>
        <XCard title="XSpacer"><div class="rounded-md bg-muted p-3 text-sm">Above</div><XSpacer height="50px" mobile-portrait="20px" /><div class="rounded-md bg-muted p-3 text-sm">50px lower, or 20px on a phone held upright</div></XCard>
        <XCard title="XMediaQuery"><XMediaQuery min="768px"><XText>This screen is 768px or wider.</XText></XMediaQuery><XMediaQuery max="767px"><XText>This screen is narrower than 768px.</XText></XMediaQuery></XCard>
    </section>

    <section id="files" class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Data display</h2>
        <p class="text-sm text-muted-foreground">Charts, number tiles and the sidebar are on the <XLink underline external href="/preview.html?dashboard">sample dashboard</XLink>.</p>
        <div><XHeading size="h1" as="h3">Heading 1</XHeading><XSubHeading as="h4">Subheading</XSubHeading><XText tone="muted">Muted body text.</XText><XSpacer height="1rem" /><XSeparator label="or" /></div>
        <div class="flex flex-wrap items-center gap-6 text-sm"><span>Search <XKbdGroup><XKbd>⌘</XKbd><XKbd>K</XKbd></XKbdGroup></span><XKbdGroup><XKbd>Ctrl</XKbd> + <XKbd>B</XKbd></XKbdGroup><XButton size="sm">Send <XKbd>⏎</XKbd></XButton><XButton size="sm" severity="secondary">Cancel <XKbd>Esc</XKbd></XButton></div>
        <div class="flex flex-wrap items-center gap-6"><XMoney :value="125000" /><XMoney compact :value="125000000" currency="NGN" /><XDateTime value="2026-12-06T09:30" /><XDateTime scheme="stack" value="2026-12-06T09:30" /><XPersonPreview :person="ada" href="#files" /><XAvatarGroup :people="[ada, { name: 'Grace Hopper' }, { name: 'Alan Turing' }, { name: 'Katherine Johnson' }, { name: 'Tim Cook' }, { name: 'Emmy Noether' }]" /></div>
        <div class="grid gap-5 sm:grid-cols-2">
            <XAddressCard title="Billing address" :address="{ line1: '12 Marina Road', city: 'Lagos', state: 'Lagos', postal_code: '101001', country: 'NG' }" />
            <XCard title="Activity"><XScrollArea label="Activity" class="h-36"><p v-for="line in 12" :key="line" class="py-1.5 text-sm">Invoice {{ line }} was sent</p></XScrollArea></XCard>
        </div>
        <XCard flush title="Invoice lines"><XSimpleTable label="Invoice lines" :columns="[{ key: 'number', label: 'Invoice' }, { key: 'customer', label: 'Customer' }, { key: 'total', label: 'Total', align: 'end' }]" :rows="invoices.slice(0, 3)"><template #cell-total="{ row }"><XMoney :value="row.total" /></template></XSimpleTable></XCard>
        <XAccordion :items="[{ value: 'a', title: 'Can I get a refund?', content: 'Yes, within 14 days.' }, { value: 'b', title: 'Can I add my team?', content: 'Every plan includes three people.' }]" />
        <XAssetGallery :items="files" @remove="files = files.filter((file) => file !== $event)" />
        <InvoiceTable />
        <InvoiceTable grouped />
    </section>

    <XToaster />
    <XConfirmHost />
</template>
