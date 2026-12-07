declare module '*.md?guide' {
    import type { Guide } from './types';

    const guide: Guide;
    export default guide;
}
