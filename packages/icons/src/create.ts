import { defineComponent, h, markRaw, type PropType, type VNode } from 'vue';

/** One SVG element: its tag, its attributes and, for a group, what is inside. */
export type IconNode = [tag: string, attrs: Record<string, string>, children?: IconNode[]];

export type IconProps = {
    /** Width and height. A class such as size-5 also works. */
    size?: number | string;
    strokeWidth?: number | string;
    /** The line colour. Without it the icon takes the text colour. */
    color?: string;
    /** Adds a soft fill behind the main shape. */
    duotone?: boolean;
    /** The fill colour for duotone. Without it the fill is the line colour. */
    toneColor?: string;
    /** How strong the duotone fill is, from 0 to 1. */
    toneOpacity?: number | string;
};

const draw = (nodes: IconNode[]): VNode[] => nodes.map(([tag, attrs, children]) => h(tag, attrs, children ? draw(children) : undefined));

const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** Turns a drawing into a Vue component. Every icon in the pack is made this way. */
export function createIcon(name: string, line: IconNode[], tone?: IconNode[]) {
    const component = defineComponent({
        name,
        props: {
            size: { type: [Number, String] as PropType<number | string>, default: 24 },
            strokeWidth: { type: [Number, String] as PropType<number | string>, default: 1.5 },
            color: { type: String, default: 'currentColor' },
            duotone: { type: Boolean, default: false },
            toneColor: { type: String, default: undefined },
            toneOpacity: { type: [Number, String] as PropType<number | string>, default: undefined },
        },
        setup(props, { attrs }) {
            return () => {
                // An icon with a label is a picture of its own; without one, screen readers skip it.
                const labelled = attrs['aria-label'] !== undefined || attrs['aria-labelledby'] !== undefined;
                // A chosen fill colour is stronger by default, because it is usually lighter than the line.
                const opacity = props.toneOpacity ?? (props.toneColor ? 0.35 : 'var(--icon-tone-opacity, 0.2)');

                return h(
                    'svg',
                    {
                        xmlns: 'http://www.w3.org/2000/svg',
                        width: props.size,
                        height: props.size,
                        viewBox: '0 0 24 24',
                        fill: 'none',
                        stroke: props.color,
                        'stroke-width': props.strokeWidth,
                        'stroke-linecap': 'round',
                        'stroke-linejoin': 'round',
                        class: ['dunarc-icon', `dunarc-icon-${kebab(name)}`],
                        ...(labelled ? { role: 'img' } : { 'aria-hidden': 'true' }),
                    },
                    [
                        props.duotone && tone ? h('g', { fill: props.toneColor ?? props.color, stroke: 'none', style: { opacity } }, draw(tone)) : null,
                        ...draw(line),
                    ],
                );
            };
        },
    });

    // Marked raw, so an icon kept in reactive data, such as a list of notifications, stays a plain component.
    return markRaw(Object.assign(component, { dunarcIcon: name, hasTone: tone !== undefined }));
}

export type DunarcIcon = ReturnType<typeof createIcon>;

/** True for an icon from this pack, which knows the duotone prop. */
export function isDunarcIcon(component: unknown): component is DunarcIcon {
    return typeof component === 'object' && component !== null && 'dunarcIcon' in component;
}
