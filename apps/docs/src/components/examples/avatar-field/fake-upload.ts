import { onBeforeUnmount, reactive } from 'vue';

/** Pretends to send a photo to the server, shaped like Inertia's useForm, so the examples show every state. */
export function useFakeUpload(name = 'Ada Lovelace') {
    const user = reactive({ name, photo_url: null as string | null, cover_url: null as string | null });
    const form = reactive({ processing: false, progress: null as { percentage: number } | null, recentlySuccessful: false, errors: {} as { photo?: string } });
    let timer: ReturnType<typeof setInterval> | undefined;
    let savedTimer: ReturnType<typeof setTimeout> | undefined;

    function upload(file: File): void {
        clearInterval(timer);
        clearTimeout(savedTimer);
        form.processing = true;
        form.recentlySuccessful = false;
        form.progress = { percentage: 0 };
        timer = setInterval(() => {
            form.progress!.percentage = Math.min(100, form.progress!.percentage + 9);

            if (form.progress!.percentage === 100) {
                clearInterval(timer);
                user.photo_url = URL.createObjectURL(file);
                Object.assign(form, { processing: false, progress: null, recentlySuccessful: true });
                savedTimer = setTimeout(() => (form.recentlySuccessful = false), 2000);
            }
        }, 90);
    }

    function uploadCover(file: File): void {
        user.cover_url = URL.createObjectURL(file);
    }

    function remove(): void {
        user.photo_url = null;
    }

    onBeforeUnmount(() => {
        clearInterval(timer);
        clearTimeout(savedTimer);
    });

    return { user, form, upload, uploadCover, remove };
}
