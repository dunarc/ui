import type { XChatHistoryItem } from '@/components/x/chat-history';

const daysAgo = (days: number, minutes = 0) => Date.now() - days * 86_400_000 - minutes * 60_000;

/** Chats for the docs site. Each one is one question and its answer. */
export const startChats = (): (XChatHistoryItem & { question: string; text: string })[] => [
    { id: 1, title: 'Prices for the new shop', at: daysAgo(6), pinned: true, question: 'How much should I charge for a tote bag?', text: 'Your bags cost ₦2,100 to make. At ₦4,500 you keep a little more than half, which is usual for a shop.' },
    { id: 2, title: 'Letter to the landlord', at: daysAgo(0), question: 'Write to our landlord about the leaking roof.', text: 'Here is a short letter that says what happened, since when, and what you would like done this week.' },
    { id: 3, title: 'Who still owes us money', at: daysAgo(0, 1), busy: true, question: 'Which customers still owe us money?', text: 'Three customers owe $4,400.00 in total. Blue Harbour owes the most.' },
    { id: 4, title: 'Opening hours for December', at: daysAgo(0, 2), question: 'Should we open on Sundays in December?', text: 'Last December, Sundays brought in 18% of the week. I would open from 12:00 to 17:00.' },
    { id: 5, title: 'Names for a delivery service', at: daysAgo(1), unread: true, question: 'Give me names for a delivery service.', text: 'Kolo, Sharp Sharp, Doorstep and Waka. Waka is the easiest to say on the phone.' },
    { id: 6, title: 'Translate the menu into French', at: daysAgo(1, 5), question: 'Translate our menu into French.', text: 'Done. I kept jollof and suya as they are, and described each one in a few words.' },
    { id: 7, title: 'Interview questions for a cook', at: daysAgo(4), question: 'What should I ask a cook at an interview?', text: 'Ask for a dish they changed and why, how they plan a Saturday, and what they do when something runs out.' },
    { id: 8, title: 'Fix the numbers in my spreadsheet', at: daysAgo(5), question: 'Why does my total show zero?', text: 'The prices are saved as text. Change the column to numbers, and the total works.' },
];
