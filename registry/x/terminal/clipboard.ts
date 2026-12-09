/** Local sites on http:// have no clipboard API, so they copy from a hidden field beside the button instead. */
export async function copyToClipboard(text: string, button: HTMLElement): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);

        return true;
    } catch {
        const field = document.createElement('textarea');

        field.value = text;
        field.style.cssText = 'position:fixed;opacity:0';
        button.after(field);
        field.select();

        const copied = document.execCommand('copy');

        field.remove();
        button.focus();

        return copied;
    }
}
