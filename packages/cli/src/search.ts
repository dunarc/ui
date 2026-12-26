import { items, readRegistryFile, type RegistryItem } from './registry';

export type Found = { item: RegistryItem; reason: string };

/** Words people say for things the library names differently. Written by hand. */
const synonyms: Record<string, string[]> = {
    accordion: ['collapse', 'collapsible', 'expandable', 'faq'],
    'ai-chat': ['chatbot', 'assistant', 'conversation'],
    autocomplete: ['typeahead', 'suggestion'],
    'avatar-field': ['profile photo', 'profile picture', 'upload logo'],
    badge: ['pill', 'label', 'count'],
    'bottom-sheet': ['action sheet', 'mobile sheet'],
    button: ['cta', 'submit'],
    chart: ['graph', 'plot', 'analytics'],
    'chat-artifact': ['canvas', 'artifacts', 'preview pane', 'code preview', 'side panel'],
    'chat-history': ['conversations', 'threads', 'chat list', 'recent chats'],
    'chat-question': ['ask the user', 'multiple choice', 'clarify', 'ask user question', 'poll'],
    'chat-versions': ['branches', 'regenerate', 'edit message', 'compare answers'],
    checkbox: ['tick', 'accept terms'],
    chip: ['tag'],
    'code-block': ['snippet', 'syntax', 'diff'],
    combobox: ['searchable dropdown'],
    command: ['command palette', 'cmd k', 'spotlight search'],
    confirm: ['are you sure', 'before delete', 'destructive'],
    'date-picker': ['calendar', 'date range', 'datetime', 'time picker', 'schedule'],
    dialog: ['modal', 'popup window'],
    drawer: ['side panel', 'slide over', 'offcanvas'],
    'dropdown-menu': ['actions menu', 'kebab', 'more options'],
    'emoji-picker': ['emoji', 'emoticon', 'smiley', 'emoji keyboard'],
    'emoji-reactions': ['like button', 'reaction picker', 'emoji'],
    'empty-state': ['no results', 'no data', 'blank page'],
    'eye-tracker': ['eyes', 'mascot', 'login character', 'follow cursor'],
    'audio-player': ['podcast', 'music player', 'waveform', 'voice note', 'sound', 'mp3', 'recording'],
    'file-picker': ['upload', 'dropzone', 'drag and drop', 'attach file'],
    form: ['validation', 'sign up', 'signup', 'login', 'sign in', 'zod'],
    gauge: ['meter', 'score dial'],
    input: ['text field', 'textbox', 'search box'],
    'image-compare': ['before after', 'comparison slider', 'image slider'],
    'kpi-tile': ['stat', 'metric', 'dashboard number'],
    loaders: ['spinner', 'loading animation'],
    'media-library': ['gallery manager', 'file manager', 'wordpress'],
    'money-input': ['price', 'currency field', 'amount field'],
    'nav-menu': ['sidebar links', 'nested menu'],
    notifications: ['notification', 'bell', 'inbox'],
    'number-field': ['quantity', 'stepper'],
    'number-ticker': ['count up', 'counting up', 'animated number'],
    'otp-input': ['verification code', 'pin', '2fa', 'two factor'],
    pagination: ['pager', 'next page'],
    password: ['strength meter'],
    'phone-input': ['telephone', 'mobile number'],
    playlist: ['lessons', 'episodes', 'course', 'tracks'],
    progress: ['percentage', 'upload bar'],
    'radio-cards': ['plan picker', 'pricing choice'],
    'select-button': ['segmented control', 'toggle group'],
    select: ['dropdown', 'multiselect'],
    sidebar: ['dashboard layout', 'app shell', 'admin layout'],
    'signature-pad': ['sign', 'e signature', 'contract', 'draw signature'],
    skeleton: ['placeholder loading', 'shimmer loading'],
    'slide-confirm': ['swipe to pay', 'slide to unlock', 'swipe button'],
    switch: ['toggle', 'on off'],
    table: ['data grid', 'datatable', 'filters', 'sortable list'],
    tabs: ['tabbed'],
    'step-player': ['carousel dots', 'stories', 'slideshow', 'autoplay'],
    'theme-toggle': ['dark mode', 'light mode'],
    toast: ['snackbar', 'flash message', 'success message'],
    tooltip: ['hint on hover'],
    tour: ['onboarding', 'walkthrough', 'product tour', 'intro'],
    'tree-view': ['folders', 'hierarchy'],
    'user-select': ['assign', 'assignee', 'people picker'],
    'video-player': ['youtube', 'vimeo', 'video', 'media player', 'captions', 'subtitles', 'transcript', 'chapters', 'course'],
    wizard: ['multi step', 'multistep', 'checkout steps'],
};

/** Words that say a whole category is wanted. */
const categoryWords: Record<string, string[]> = {
    Backgrounds: ['background', 'backdrop pattern', 'hero'],
    Effects: ['animation', 'effect', 'animated'],
};

const stopwords = new Set(['a', 'an', 'and', 'the', 'for', 'of', 'to', 'in', 'on', 'with', 'my', 'me', 'i', 'it', 'is', 'that', 'this', 'from', 'or', 'some', 'can', 'how', 'do', 'want', 'need', 'add', 'show', 'let', 'people', 'user', 'users', 'component', 'page', 'something', 'which', 'use', 'should', 'when', 'where']);

/** The words of a text, lower case and without a plural "s", so "files" finds "file". */
function words(text: string): string[] {
    return (text.toLowerCase().match(/[a-z\d]+/g) ?? []).map((word) => (word.length > 3 && /[^su]s$/.test(word) ? word.slice(0, -1) : word));
}

const phrase = (text: string) => ` ${words(text).join(' ')} `;

type Entry = { item: RegistryItem; name: Set<string>; description: Set<string>; headings: Set<string>; guide: Set<string>; synonyms: string[] };

let index: Entry[] | undefined;

function entries(): Entry[] {
    return (index ??= items.filter((item) => item.name !== 'core').map((item) => {
        const file = item.files.find((path) => path.endsWith('.md'));
        const guide = file ? readRegistryFile('x', file) : '';

        return {
            item,
            name: new Set(words(item.name)),
            description: new Set(words(`${item.description} ${item.category}`)),
            headings: new Set(words((guide.match(/^##+ .*$/gm) ?? []).join(' '))),
            guide: new Set(words(guide)),
            synonyms: (synonyms[item.name] ?? []).map(phrase),
        };
    }));
}

/** Best matches first. A rare word counts for more than one that every guide uses. */
export function search(query: string, limit = 8): Found[] {
    const all = entries();
    const said = phrase(query);
    const wanted = [...new Set(words(query))].filter((word) => !stopwords.has(word));
    const rarity = new Map(wanted.map((word) => [word, Math.log(1 + all.length / (1 + all.filter((entry) => entry.guide.has(word)).length))]));
    const whole = wanted.join('-');

    return all
        .map((entry) => {
            const reasons: string[] = [];
            let score = 0;

            if (entry.item.name === whole || said.includes(phrase(entry.item.name.replaceAll('-', ' ')))) {
                score += 20 + entry.name.size * 10;
                reasons.push('it is named in your words');
            }

            const synonym = entry.synonyms.find((candidate) => said.includes(candidate));

            if (synonym) {
                score += 15 + words(synonym).length * 5;
                reasons.push(`known as "${synonym.trim()}"`);
            }

            if (categoryWords[entry.item.category]?.some((candidate) => said.includes(phrase(candidate)))) {
                score += 8;
                reasons.push(`in ${entry.item.category}`);
            }

            const places = [['name', entry.name, 6], ['description', entry.description, 4], ['guide headings', entry.headings, 2], ['guide', entry.guide, 0.5]] as const;

            for (const word of wanted) {
                const found = places.find(([, set]) => set.has(word));

                if (found) {
                    score += found[2] * rarity.get(word)!;
                    reasons.push(`"${word}" in its ${found[0]}`);
                }
            }

            return { item: entry.item, score, reason: reasons.slice(0, 3).join(', ') };
        })
        .filter(({ score }) => score > 1)
        .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
        .slice(0, limit)
        .map(({ item, reason }) => ({ item, reason }));
}
