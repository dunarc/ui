import { ref } from 'vue';
import type { ProjectStage } from '@/types/projects';

const open = ref(false);
const stage = ref<ProjectStage>('planned');

/**
 * Opens the New project dialog in the app shell from anywhere: the list, the board's columns,
 * the overview, the C key and the plus on phones.
 */
export function useNewProject(): {
    open: typeof open;
    stage: typeof stage;
    start: (status?: ProjectStage) => void;
} {
    function start(status: ProjectStage = 'planned'): void {
        stage.value = status;
        open.value = true;
    }

    return { open, stage, start };
}
