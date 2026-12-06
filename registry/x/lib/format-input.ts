/** Rewrites an input's text while keeping the caret after the same digit. */
export function writeFormatted(input: HTMLInputElement, text: string): void {
    const counted = /[\d.+]/;
    const caret = input.selectionStart ?? input.value.length;
    let remaining = [...input.value.slice(0, caret)].filter((character) => counted.test(character)).length;
    let position = 0;

    while (remaining > 0 && position < text.length) {
        if (counted.test(text[position]!)) {
            remaining -= 1;
        }

        position += 1;
    }

    input.value = text;
    input.setSelectionRange(position, position);
}
