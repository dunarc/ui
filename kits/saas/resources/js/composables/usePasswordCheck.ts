import { ref } from 'vue';
import { json } from '@/lib/json';
import { confirmation } from '@/routes/password';

/** Whether the "Confirm it is you" dialog shows. ConfirmPasswordDialog.vue reads it. */
export const askingForPassword = ref(false);

let answer: ((confirmed: boolean) => void) | null = null;

/** ConfirmPasswordDialog.vue calls this when the password was right, or the dialog closed. */
export function answerPasswordCheck(confirmed: boolean): void {
    askingForPassword.value = false;
    answer?.(confirmed);
    answer = null;
}

/**
 * Fortify asks for the password again before two-factor changes, then trusts it for a few hours.
 * Call this first: it resolves at once while the password is still trusted, and asks for it otherwise.
 */
export async function checkPassword(): Promise<boolean> {
    const status = await json<{ confirmed: boolean }>(
        'get',
        confirmation().url,
    );

    if (status.ok && status.body.confirmed) {
        return true;
    }

    askingForPassword.value = true;

    return new Promise((resolve) => {
        answer = resolve;
    });
}
