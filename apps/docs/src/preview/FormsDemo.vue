<script setup lang="ts">
import { Building, LayoutGrid, List, User } from '@dunarc/icons';
import { reactive, ref } from 'vue';
import { z } from 'zod';
import { XAvatar } from '@/components/x/avatar';
import { XAvatarField } from '@/components/x/avatar-field';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { XColorPicker } from '@/components/x/color-picker';
import { XCountrySelect } from '@/components/x/country-select';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';
import { XDialog } from '@/components/x/dialog';
import { XFilePicker } from '@/components/x/file-picker';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';
import { XMoneyInput } from '@/components/x/money-input';
import { XNumberField } from '@/components/x/number-field';
import { XOtpInput } from '@/components/x/otp-input';
import { isPhoneValid, XPhoneInput } from '@/components/x/phone-input';
import { XProgress } from '@/components/x/progress';
import { XRadioCards } from '@/components/x/radio-cards';
import { XRadioGroup } from '@/components/x/radio-group';
import { XSelect } from '@/components/x/select';
import { XSelectButton } from '@/components/x/select-button';
import { XSwitch } from '@/components/x/switch';
import { XTextarea } from '@/components/x/textarea';
import { XUserSelect } from '@/components/x/user-select';
import { XValueStepper } from '@/components/x/value-stepper';

const signup = useXForm(
    z.object({
        name: z.string().trim().min(1, 'Enter your name.'),
        email: z.email('Enter a valid email address.'),
        phone: z.string().min(1, 'Enter a phone number.').refine(isPhoneValid, 'Enter a valid phone number.'),
        plan: z.string('Choose a plan.'),
        starts: z.string('Pick a start date.'),
        billing: z.string('Choose how to pay.'),
        terms: z.literal(true, 'Accept the terms to continue.'),
    }),
    { name: '', email: '', phone: '', plan: null as string | null, starts: null as XDateValue, billing: null as string | null, terms: false as boolean },
);
const signedUp = ref('');

function signUp(): void {
    void signup.submit(async (values) => {
        await new Promise((resolve) => setTimeout(resolve, 800));

        if (values.email === 'taken@example.com') {
            signup.setError({ email: ['This email already has an account.'] });
        } else {
            signedUp.value = values.name;
            signup.reset();
        }
    });
}

const form = reactive({
    status: 'open',
    skills: ['design', 'vue'],
    country: 'NG',
    person: 1,
    phone: '+2348012345678',
    price: 125000,
    naira: null as number | null,
    quantity: 2,
    discount: 0.15,
    color: '#0f766e',
    date: '2026-12-06' as XDateValue,
    starts: '2026-12-06T09:30' as XDateValue,
    time: null as XDateValue,
    period: { start: '2026-12-06', end: '2026-12-12' } as XDateValue,
    notes: '',
    agreed: false,
    emails: true,
    plan: 'monthly',
    type: 'business',
    view: 'grid',
    days: [1, 3],
    code: '',
    files: [] as File[],
});

const square = (color: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path fill="${color}" d="M0 0h10v10H0z"/></svg>`)}`;

const photo = ref<string | null>(null);
const dialogOpen = ref(false);
const month = ref(11);
const media = ref<XMediaItem[]>([
    { id: 1, name: 'Front', url: square('#7c8a99'), isPrimary: true },
    { id: 2, name: 'Garden', url: square('#8fa389') },
    { id: 3, name: 'Kitchen', url: square('#b59f84') },
]);

const monthLabel = (index: number) => new Date(2026, index).toLocaleString('en', { month: 'long', year: 'numeric' });

const statuses = [
    { value: 'open', label: 'Open' },
    { value: 'waiting', label: 'Waiting', description: 'Needs a reply from the client' },
    { value: 'closed', label: 'Closed' },
    { value: 'archived', label: 'Archived', disabled: true },
];

const skills = [
    { value: 'design', label: 'Product design', group: 'Design' },
    { value: 'brand', label: 'Branding', group: 'Design' },
    { value: 'vue', label: 'Vue', group: 'Code' },
    { value: 'laravel', label: 'Laravel', group: 'Code', keywords: 'php' },
];

const people = [
    { value: 1, label: 'Ada Lovelace', description: 'Engineering' },
    { value: 2, label: 'Grace Hopper', description: 'Operations' },
    { value: 3, label: 'Katherine Johnson', description: 'Research' },
];

function showPhoto(file: File): void {
    photo.value = URL.createObjectURL(file);
}

function addMedia(): void {
    media.value = [...media.value, { id: Date.now(), name: 'New image', url: square('#9a8c98') }];
}

function setMain(id: XMediaItem['id']): void {
    media.value = media.value.map((item) => ({ ...item, isPrimary: item.id === id }));
}

const sectionClass = 'grid items-start gap-5 rounded-card border border-border bg-card p-5 sm:grid-cols-2';
</script>

<template>
    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Form with validation</h2>
        <p class="text-sm text-muted-foreground">Send it empty to see the messages. The email taken@example.com is refused by a pretend server.</p>
        <form id="signup" :class="sectionClass" novalidate @submit.prevent="signUp">
            <XInput v-model="signup.name" label="Name" :error="signup.errors.name" required />
            <XInput v-model="signup.email" label="Email" type="email" :error="signup.errors.email" required />
            <XPhoneInput v-model="signup.phone" label="Phone" :error="signup.errors.phone" required />
            <XSelect v-model="signup.plan" label="Plan" :options="[{ value: 'basic', label: 'Basic' }, { value: 'pro', label: 'Pro' }]" :error="signup.errors.plan" required />
            <XDatePicker v-model="signup.starts" label="Start date" :error="signup.errors.starts" required />
            <XRadioGroup v-model="signup.billing" label="Payment" :options="[{ value: 'card', label: 'Card' }, { value: 'transfer', label: 'Bank transfer' }]" :error="signup.errors.billing" required />
            <XCheckbox v-model="signup.terms" label="I accept the terms" :error="signup.errors.terms" required />
            <div class="flex items-center gap-4 sm:col-span-2"><XButton type="submit" :loading="signup.processing">Create account</XButton><span v-if="signedUp" role="status" class="text-sm text-success-ink">Account created for {{ signedUp }}</span></div>
        </form>
    </section>

    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Selects</h2>
        <div :class="sectionClass">
            <XSelect v-model="form.status" label="Status" :options="statuses" clearable />
            <XSelect v-model="form.skills" label="Skills" :options="skills" multiple filter display="chips" clearable />
            <XCountrySelect v-model="form.country" label="Country" />
            <XUserSelect v-model="form.person" label="Manager" :options="people" clearable />
            <XSelect label="With an error" :options="statuses" error="Choose a status." required />
            <XSelect label="Disabled" :options="statuses" model-value="open" disabled />
        </div>
    </section>

    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Phone, money and numbers</h2>
        <div :class="sectionClass">
            <XPhoneInput v-model="form.phone" label="Phone" :hint="`Saved as ${form.phone || 'nothing'}`" />
            <XOtpInput v-model="form.code" label="Verification code" />
            <XMoneyInput v-model="form.price" label="Price" :hint="`Saved as ${form.price}`" />
            <XMoneyInput v-model="form.naira" label="Fee" currency="NGN" placeholder="0.00" />
            <XNumberField v-model="form.quantity" label="Quantity" :min="1" :max="99" />
            <XNumberField v-model="form.discount" label="Discount" :step="0.05" :min="0" :max="1" :format="{ style: 'percent' }" />
        </div>
    </section>

    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Dates</h2>
        <div :class="sectionClass">
            <XDatePicker v-model="form.date" label="Due date" clearable />
            <XDatePicker v-model="form.period" label="Period" mode="range" clearable />
            <XDatePicker v-model="form.starts" label="Starts" mode="datetime" hour-cycle="12" :minute-step="15" />
            <XDatePicker v-model="form.time" label="Opens at" mode="time" />
            <XColorPicker v-model="form.color" label="Brand color" alpha clearable />
            <XValueStepper :value="monthLabel(month)" previous-label="Previous month" next-label="Next month" @previous="month--" @next="month++" />
        </div>
    </section>

    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Choices</h2>
        <div :class="sectionClass">
            <div class="sm:col-span-2">
                <XRadioCards
                    v-model="form.type"
                    label="Account type"
                    :options="[
                        { value: 'personal', label: 'Personal', description: 'Just me', icon: User },
                        { value: 'business', label: 'Business', description: 'For a team', icon: Building },
                    ]"
                />
            </div>
            <XRadioGroup v-model="form.plan" label="Plan" :options="[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly', description: 'Two months free' }]" />
            <div class="flex flex-col gap-4">
                <XCheckbox v-model="form.agreed" label="I agree to the terms" required />
                <XCheckbox model-value="indeterminate" label="Some selected" />
                <XSwitch v-model="form.emails" label="Email notifications" hint="One summary a day" reverse />
                <XSwitch label="Off" />
            </div>
            <XSelectButton v-model="form.view" label="View" :options="[{ value: 'grid', label: 'Grid', icon: LayoutGrid }, { value: 'list', label: 'List', icon: List }]" />
            <XSelectButton v-model="form.days" label="Days" multiple block :options="['M', 'T', 'W', 'T', 'F'].map((label, value) => ({ label, value }))" />
        </div>
    </section>

    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Text, files and images</h2>
        <div :class="sectionClass">
            <XTextarea v-model="form.notes" label="Notes" placeholder="This box grows as you type." autosize :rows="3" />
            <XAvatarField name="Ada Lovelace" :src="photo" @upload="showPhoto" @remove="photo = null" />
            <XFilePicker v-model="form.files" label="Documents" accept=".pdf,image/*" :max-size="5" description="PDF or photo, up to 5 MB" :existing="[{ id: 1, name: 'contract.pdf' }]" />
            <XMediaPicker label="Logo" variant="logo" pick-label="Choose a logo" />
            <div class="sm:col-span-2">
                <XMediaPicker label="Photos" variant="featured" :items="media" @pick="addMedia" @primary="setMain" @remove="media = media.filter((item) => item.id !== $event)" />
            </div>
        </div>
    </section>

    <section class="flex flex-col gap-5">
        <h2 class="text-2xl font-semibold">Avatar, progress and dialog</h2>
        <div class="flex flex-wrap items-center gap-4">
            <XAvatar v-for="size in (['xs', 'sm', 'md', 'lg', 'xl'] as const)" :key="size" name="Ada Lovelace" :size="size" />
            <XAvatar v-for="person in people" :key="person.value" :name="person.label" colorful />
        </div>
        <XProgress :value="64" label="Example progress" />
        <XDialog v-model:open="dialogOpen" title="Invite a teammate" description="They will get an email with a link.">
            <template #trigger><XButton class="self-start">Open dialog</XButton></template>
            <div class="flex flex-col gap-5">
                <XInput label="Email" type="email" />
                <XSelect label="Role" :options="[{ value: 'admin', label: 'Admin' }, { value: 'member', label: 'Member' }]" />
            </div>
            <template #footer>
                <XButton severity="neutral" scheme="outline" @click="dialogOpen = false">Cancel</XButton>
                <XButton @click="dialogOpen = false">Send invite</XButton>
            </template>
        </XDialog>
    </section>
</template>
