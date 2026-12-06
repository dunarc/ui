export type XChartSeries = {
    /** Property that holds the numbers. */
    key: string;
    label: string;
    /** Any CSS colour. By default one series uses the brand, and several use the chart colours in order. */
    color?: string;
};

export type XChartItem = { label: string; value: number; color?: string };
