import { z } from 'zod';
import type { BillingDetails } from '@/types';

/** The billing details as the form sends them, matching app/Http/Requests/Billing/BillingDetailsRequest.php. */
export type BillingDetailsFields = {
    name: string;
    email: string;
    country: string | null;
    address: string;
    city: string;
    tax_id: string;
};

export const detailsSchema = {
    name: z.string().trim().min(1, 'Enter the company or your name.'),
    email: z.email('Enter an email address, such as name@example.com.'),
    country: z.string('Pick a country.').length(2, 'Pick a country.'),
    address: z.string().trim().min(1, 'Enter the street address.'),
    city: z.string().trim().min(1, 'Enter the city.'),
    tax_id: z.string(),
};

export function detailsFields(details: BillingDetails): BillingDetailsFields {
    return {
        name: details.name,
        email: details.email,
        country: details.country || null,
        address: details.address,
        city: details.city,
        tax_id: details.taxId ?? '',
    };
}
