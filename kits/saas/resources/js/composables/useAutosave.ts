import { reactive } from 'vue';

/**
 * Whether a section that saves as it changes, such as Appearance, is saving now.
 * The bar under the settings dialog reads it to say "Saving…", "Saved" or what went wrong.
 */
export const autosave = reactive({
    saving: 0,
    failed: false,
});

/** Runs a save and keeps the bar up to date. Resolves to whether it worked. */
export async function track(save: () => Promise<boolean>): Promise<boolean> {
    autosave.saving++;
    autosave.failed = false;

    try {
        const ok = await save();

        autosave.failed = !ok;

        return ok;
    } catch {
        autosave.failed = true;

        return false;
    } finally {
        autosave.saving--;
    }
}
