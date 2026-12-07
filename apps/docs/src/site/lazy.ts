import { defineAsyncComponent, type Component } from 'vue';

function whenNear(element: Element): Promise<void> {
    return new Promise((resolve) => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry!.isIntersecting) {
                    observer.disconnect();
                    resolve();
                }
            },
            { rootMargin: '600px' },
        );

        observer.observe(element);
    });
}

/**
 * Part of a built page whose script downloads when the element with this id is close to the screen. Its HTML is there from the start.
 * Vue's own hydrateOnVisible waits to run the script, but still downloads it at once.
 */
export function lazyPart(id: string, load: () => Promise<{ default: Component }>): Component {
    return defineAsyncComponent(async () => {
        const element = import.meta.env.SSR ? null : document.getElementById(id);

        if (element) {
            await whenNear(element);
        }

        return (await load()).default;
    });
}
