import type { XStatusColour } from '@/components/x/status-badge';
import type { ProjectStage } from '@/types/projects';

/** The same colours XStatusBadge gives each status, for dots in menus, filters and board columns. */
const colours: Record<XStatusColour, string> = {
    success: 'var(--success-ink)',
    warning: 'var(--warning)',
    danger: 'var(--destructive-ink)',
    info: 'var(--info-ink)',
    neutral: 'var(--muted-foreground)',
};

/** The colour app/Enums/ProjectStatus.php gives each stage. */
const stages: Record<ProjectStage, XStatusColour> = {
    planned: 'info',
    on_track: 'success',
    at_risk: 'warning',
    done: 'neutral',
};

export function statusDot(stage: ProjectStage | XStatusColour): string {
    return colours[
        stage in stages
            ? stages[stage as ProjectStage]
            : (stage as XStatusColour)
    ];
}
