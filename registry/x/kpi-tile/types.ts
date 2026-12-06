export type XKpiTrendValue = {
    direction: 'up' | 'down' | 'flat';
    /** Such as "12% from last month". */
    label: string;
    /** Up is good by default. Set it when that is wrong, such as for costs. */
    good?: boolean;
};
