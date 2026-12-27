export type ProPlan = 'developer' | 'team';

/** DunarcUI Pro is in development, so these are planned prices, in US dollars. */
export const proPrices: Record<ProPlan, number> = { developer: 99, team: 299 };

export const proChoices: { value: ProPlan; label: string }[] = [
    { value: 'developer', label: 'Developer' },
    { value: 'team', label: 'Team' },
];

const everyLicence = ['Every Pro tool', 'Two-tone and solid icons', 'A Figma kit with every component', 'New tools and updates for a year', 'Unlimited projects, yours or a client’s'];

export const proFeatures: Record<ProPlan, string[]> = {
    developer: ['For one developer', ...everyLicence],
    team: ['For up to 10 developers', ...everyLicence],
};

export const freeFeatures = ['Every component', 'Every icon, in line and duotone', 'Starter kits', 'MCP server and AI skills', 'The code is yours to change'];

export const questions = [
    { value: 'free', title: 'Will the free components stay free?', content: 'Yes. Every component, icon and starter kit that is free today stays free. Pro adds new, larger tools beside them.' },
    { value: 'how', title: 'How will I get the Pro code?', content: 'You will get a licence key by email. With the key, the same command that adds the free components adds the Pro tools, and the code is copied into your project.' },
    { value: 'updates', title: 'What happens after the year of updates?', content: 'You keep the version you have and can use it for as long as you like. You only stop getting new updates.' },
    { value: 'clients', title: 'Can I use Pro in work for clients?', content: 'Yes, in as many projects as you like. You cannot sell or share the Pro code on its own, or publish it as part of another library or template.' },
    { value: 'refund', title: 'Can I get a refund?', content: 'Yes. Ask within 14 days of buying, for any reason, and you get the full amount back.' },
    { value: 'pay', title: 'How will I pay?', content: 'By card and other ways to pay, through Paddle. Paddle is our Merchant of Record, so it takes the payment, adds any sales tax and sends the receipt.' },
];
