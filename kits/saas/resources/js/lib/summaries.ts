import type { OverviewProps } from '@/types/overview';
import type { ProjectsIndexProps } from '@/types/projects';

/** The line under the greeting: "Friday 25 December · 1 project overdue · 2 due this week". */
export function overviewSummary({
    date,
    hasProjects,
    counts,
}: OverviewProps): string {
    const parts = [date];

    if (!hasProjects) {
        parts.push('Welcome to your new workspace');
    }

    if (counts.overdue) {
        parts.push(
            `${counts.overdue} ${counts.overdue === 1 ? 'project' : 'projects'} overdue`,
        );
    }

    if (counts.dueThisWeek) {
        parts.push(`${counts.dueThisWeek} due this week`);
    }

    return parts.join(' · ');
}

/** The line under "Projects": "24 projects · 2 at risk · 1 due this week". */
export function projectsSummary(views: ProjectsIndexProps['views']): string {
    const count = (name: string) =>
        views.find((view) => view.value === name)?.count ?? 0;
    const total = count('all');
    const parts = [`${total} ${total === 1 ? 'project' : 'projects'}`];

    if (count('at-risk')) {
        parts.push(`${count('at-risk')} at risk`);
    }

    if (count('due-this-week')) {
        parts.push(`${count('due-this-week')} due this week`);
    }

    return parts.join(' · ');
}
