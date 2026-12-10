/** The choices the icon pages offer, for XSelectButton. */
export const styles = [
    { value: false, label: 'Line' },
    { value: true, label: 'Duotone' },
];

export const sizes = [16, 20, 24, 32].map((size) => ({ value: size, label: String(size) }));

/** Stroke widths from thin to bold, for XSlider. */
export const strokeRange = { min: 1, max: 2.5, step: 0.25 };
