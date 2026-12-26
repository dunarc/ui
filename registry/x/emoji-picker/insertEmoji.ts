/** Puts an emoji where the cursor is in a text field, over the words that are selected. `v-model` on the field keeps working. */
export function insertEmoji(field: HTMLInputElement | HTMLTextAreaElement, emoji: string): void {
    const end = field.value.length;

    field.setRangeText(emoji, field.selectionStart ?? end, field.selectionEnd ?? end, 'end');
    field.dispatchEvent(new Event('input', { bubbles: true }));
}
