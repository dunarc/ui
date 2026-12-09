import { onBeforeUnmount, reactive } from 'vue';

/** Shaped like Inertia's useForm, so the examples read like a real app: a save takes a second, then "recently successful" lasts two. */
export function useFakeForm() {
    const form = reactive({ processing: false, recentlySuccessful: false });
    let timer: ReturnType<typeof setTimeout> | undefined;

    function save(): void {
        if (form.processing) return;
        clearTimeout(timer);
        form.recentlySuccessful = false;
        form.processing = true;
        timer = setTimeout(() => {
            form.processing = false;
            form.recentlySuccessful = true;
            timer = setTimeout(() => (form.recentlySuccessful = false), 2000);
        }, 1000);
    }

    onBeforeUnmount(() => clearTimeout(timer));

    return { form, save };
}
