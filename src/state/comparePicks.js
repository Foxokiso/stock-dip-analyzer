// Which score the user preferred, per name and quote day, on the Score A/B desk.
// Kept in localStorage on this computer only. The key carries the rules version, so
// picks made under other volume rules are not counted with these.
import { RULES_VERSION } from '../utils/volumeScore.js';

export const PICKS_KEY = `dipAnalyzerScorePicks.v${RULES_VERSION}`;
export const MAX_PICKS = 2000;

export const pickId = (symbol, quotedAt) => `${symbol}|${String(quotedAt).slice(0, 10)}`;

/** Stored picks, oldest first; anything unreadable counts as no picks. */
export function readPicks(storage) {
    try {
        // Read inside the try: with site data blocked, naming localStorage already throws.
        const stored = JSON.parse((storage ?? globalThis.localStorage).getItem(PICKS_KEY));
        return Object.fromEntries(Object.entries(stored ?? {}).filter(([, pick]) => pick === 'a' || pick === 'b'));
    } catch {
        return {};
    }
}

/** False when storage refused the write: the picks then last only until the desk is left. */
export function savePicks(picks, storage) {
    try {
        (storage ?? globalThis.localStorage).setItem(PICKS_KEY, JSON.stringify(picks));
        return true;
    } catch {
        return false;
    }
}

/** The picks after choosing `pick` for `id`; choosing the same one again takes it back. */
export function togglePick(picks, id, pick) {
    const { [id]: previous, ...rest } = picks;
    if (previous === pick) return rest;
    return Object.fromEntries([...Object.entries(rest), [id, pick]].slice(-MAX_PICKS));
}

export const tallyPicks = (picks) => {
    const values = Object.values(picks);
    return { a: values.filter(pick => pick === 'a').length, b: values.filter(pick => pick === 'b').length };
};
