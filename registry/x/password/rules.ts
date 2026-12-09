/** The same keys as Laravel's `Password::defaults()->appliedRules()`, so they can be passed straight through. */
export type XPasswordRules = {
    min?: number | null;
    max?: number | null;
    mixedCase?: boolean;
    letters?: boolean;
    numbers?: boolean;
    symbols?: boolean;
};

export type XPasswordRequirement = { key: keyof XPasswordRules; label: string; met: boolean };

/** 0 is empty, then weak, fair, good and strong. */
export type XPasswordStrength = 0 | 1 | 2 | 3 | 4;

// The same patterns Laravel uses, so a password passes here only if it passes there.
const mixedCase = /(\p{Ll}+.*\p{Lu})|(\p{Lu}+.*\p{Ll})/u;
const letter = /\p{L}/u;
const number = /\p{N}/u;
const symbol = /\p{Z}|\p{S}|\p{P}/u;

/** Laravel's own default, used when no rules are given. */
export const defaultPasswordRules: XPasswordRules = { min: 8 };

/** What the password still needs. A maximum shows only once it is passed. */
export function passwordRequirements(password: string, rules: XPasswordRules): XPasswordRequirement[] {
    const length = [...password].length;
    const list: XPasswordRequirement[] = [];

    if (rules.min) {
        list.push({ key: 'min', label: `At least ${rules.min} characters`, met: length >= rules.min });
    }

    if (rules.max && length > rules.max) {
        list.push({ key: 'max', label: `No more than ${rules.max} characters`, met: false });
    }

    if (rules.mixedCase) {
        list.push({ key: 'mixedCase', label: 'Upper and lower case letters', met: mixedCase.test(password) });
    } else if (rules.letters) {
        list.push({ key: 'letters', label: 'A letter', met: letter.test(password) });
    }

    if (rules.numbers) {
        list.push({ key: 'numbers', label: 'A number', met: number.test(password) });
    }

    if (rules.symbols) {
        list.push({ key: 'symbols', label: 'A symbol, such as ! or ?', met: symbol.test(password) });
    }

    return list;
}

const guessable = /^(password|passw0rd|123456|qwerty|letmein|welcome|admin|iloveyou|abc123|111111|monkey|dragon|football|baseball|sunshine)/i;

/**
 * A quick guide while typing, from length and the kinds of characters used.
 * It cannot know about leaked passwords, so keep Laravel's `uncompromised()` check on the server.
 */
export function passwordStrength(password: string, rules: XPasswordRules = {}): XPasswordStrength {
    if (password === '') {
        return 0;
    }

    const length = [...password].length;
    let points = [length >= 8, length >= 12, length >= 16, mixedCase.test(password), number.test(password), symbol.test(password)].filter(Boolean).length;

    if (guessable.test(password) || new Set(password.toLowerCase()).size < 4) {
        points = Math.min(points, 1);
    }

    const level = (points <= 2 ? 1 : points === 3 ? 2 : points === 4 ? 3 : 4) as XPasswordStrength;

    // Nothing that breaks a rule is better than fair.
    return passwordRequirements(password, rules).every((rule) => rule.met) ? level : (Math.min(level, 2) as XPasswordStrength);
}

/** Tells password managers what to generate. Safari reads it. */
export function passwordRulesAttribute(rules: XPasswordRules): string | undefined {
    const parts = [
        rules.min && `minlength: ${rules.min}`,
        rules.max && `maxlength: ${rules.max}`,
        rules.mixedCase && 'required: lower; required: upper',
        !rules.mixedCase && rules.letters && 'required: lower, upper',
        rules.numbers && 'required: digit',
        rules.symbols && 'required: special',
    ].filter(Boolean);

    return parts.length ? `${parts.join('; ')};` : undefined;
}
