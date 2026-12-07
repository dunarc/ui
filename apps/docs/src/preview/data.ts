import type { XMoneyValue } from '@/components/x/money';
import { formatMoney } from '@/components/x/money';
import type { XStatus } from '@/components/x/status-badge';

export type Invoice = { id: number; number: string; customer: string; status: XStatus; team: string; issued_at: string | null; total: XMoneyValue };

export const statuses: (XStatus & { value: string })[] = [
    { value: 'paid', label: 'Paid', colour: 'success' },
    { value: 'sent', label: 'Sent', colour: 'info' },
    { value: 'overdue', label: 'Overdue', colour: 'danger' },
    { value: 'draft', label: 'Draft', colour: 'neutral' },
];

const customers = ['Acme Ltd', 'Northwind Traders', 'Blue Harbour Logistics', 'Lagos Print House', 'Okafor & Daughters'];

export const invoices: Invoice[] = Array.from({ length: 34 }, (_, index) => {
    const minor = ((index * 7919) % 900) * 1000 + 12500;
    const day = new Date(2026, 11, 6 - index * 3);

    return {
        id: index + 1,
        number: `INV-${1034 - index}`,
        customer: customers[index % customers.length]!,
        status: statuses[(index * 3) % 4]!,
        team: index % 3 === 0 ? 'Sales' : 'Support',
        issued_at: index % 4 === 3 ? null : `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`,
        total: { minor, currency: 'USD', formatted: formatMoney(minor, 'USD') },
    };
});

export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => ({
    month,
    paid: 310000 + ((index * 53) % 11) * 42000,
    due: 60000 + ((index * 31) % 7) * 18000,
    refunded: 8000 + ((index * 17) % 5) * 9000,
}));
