import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readVolumeProfile, scoreWithVolume } from '../src/utils/volumeScore.js';
import { getYahooQuote } from '../src/utils/marketData.js';
import { analyzeStock } from '../src/utils/scoring.js';
import { MAX_PICKS, PICKS_KEY, pickId, readPicks, savePicks, tallyPicks, togglePick } from '../src/state/comparePicks.js';

const DAY = 86400;
const OPEN = Date.UTC(2026, 9, 1, 13, 30) / 1000;
// `days` are [close, volume] pairs, one session a day; the last one is today.
const chart = (days, { quotedAfter = 6.5 * 3600, meta = {} } = {}) => {
    const open = OPEN + (days.length - 1) * DAY;
    return {
        meta: { currency: 'USD', gmtoffset: -14400, regularMarketTime: open + quotedAfter, currentTradingPeriod: { regular: { start: open, end: open + 6.5 * 3600 } }, ...meta },
        timestamp: days.map((_, i) => OPEN + i * DAY),
        indicators: { quote: [{ close: days.map(day => day[0]), volume: days.map(day => day[1]) }] },
    };
};
// Twenty earlier sessions alternating 10 and 11 dollars at the given up- and down-day volumes.
const month = (up, down = up, sessions = 20) => Array.from({ length: sessions }, (_, i) => (i % 2 ? [11, up] : [10, down]));
const profile = (extra) => ({ available: true, sessions: 20, typicalVolume: 1e6, typicalDollars: 1e8, volumeToday: 1e6, relativeVolume: 1, sessionClosed: true, changePct: -3, upDownRatio: 1, ...extra });
const change = (scoreA, extra) => {
    const b = scoreWithVolume(scoreA, profile(extra));
    assert.equal(b.factors.reduce((sum, factor) => sum + factor.points, 0), b.score - scoreA, 'the points shown add up to the change');
    assert.equal(b.change, b.score - scoreA);
    return b.change;
};

test('the typical day is the median of earlier sessions; today and one freak day do not move it', () => {
    const days = month(1000);
    days[5] = [11, 40_000_000];
    const result = readVolumeProfile(chart([...days, [9, 5000]]));
    assert.equal(result.typicalVolume, 1000);
    assert.equal(result.relativeVolume, 5);
    assert.ok(result.upDownRatio < 1.25, `a single freak day decided the month: ${result.upDownRatio}`);
});

test('a missing volume is skipped, a zero volume is a day without trades', () => {
    const missing = month(1000).map((day, i) => (i < 5 ? [day[0], null] : day));
    assert.equal(readVolumeProfile(chart([...missing, [9, 1000]])).sessions, 15);
    const none = readVolumeProfile(chart([...month(0), [9, 500]]));
    assert.equal(none.typicalDollars, 0);
    assert.equal(none.relativeVolume, null, 'no typical day to compare with');
    assert.equal(scoreWithVolume(100, { ...none, changePct: -2 }).score, 50);
});

test('too little history, another currency or no quote time leaves B unavailable, never a copy of A', () => {
    const cases = [chart([...month(1000, 1000, 9), [9, 1000]]), chart([...month(1000), [9, 1000]], { meta: { currency: 'CAD' } }), chart([...month(1000), [9, 1000]], { meta: { regularMarketTime: undefined } }), {}, null];
    for (const result of cases) {
        const b = scoreWithVolume(70, readVolumeProfile(result));
        assert.equal(b.available, false);
        assert.equal(b.score, undefined);
        assert.ok(b.reason.length > 0);
    }
    assert.equal(scoreWithVolume(null, profile()).available, false);
    assert.equal(scoreWithVolume(70, undefined).available, false);
});

test('a session is closed once the quote or its retrieval is past the close, or the next session is listed', () => {
    const days = [...month(1000), [9, 300]];
    const open = OPEN + 20 * DAY;
    const closed = (options, fetchedAt) => readVolumeProfile(chart(days, options), { fetchedAt: new Date(fetchedAt * 1000).toISOString() }).sessionClosed;
    assert.equal(closed({ quotedAfter: 3600 }, open + 3700), false);
    assert.equal(closed({}, open + 7 * 3600), true);
    assert.equal(closed({ quotedAfter: 3600 }, open + 7 * 3600), true, 'a thin name whose last trade was early');
    const next = { regular: { start: open + DAY, end: open + DAY + 6.5 * 3600 } };
    assert.equal(closed({ meta: { currentTradingPeriod: next } }, open + 20 * 3600), true);
    assert.equal(closed({ quotedAfter: 3600, meta: { currentTradingPeriod: undefined } }, open + 7 * 3600), false, 'unknown hours are not assumed closed');
});

test('heavy volume counts with the day, light volume against it and only after the close', () => {
    assert.equal(change(50, { relativeVolume: 1.5 }), -10);
    assert.equal(change(50, { relativeVolume: 1.5, changePct: 2 }), 10);
    assert.equal(change(50, { relativeVolume: 1.49 }), 0);
    assert.equal(change(50, { relativeVolume: 0.69 }), 5);
    assert.equal(change(50, { relativeVolume: 0.69, changePct: 2 }), -5);
    assert.equal(change(50, { relativeVolume: 0.69, sessionClosed: false }), 0);
    assert.equal(change(50, { relativeVolume: 2, sessionClosed: false }), -10, 'heavy already, before the close');
    assert.equal(change(50, { relativeVolume: 2, changePct: null }), 0);
    assert.equal(change(50, { relativeVolume: 2, changePct: 0 }), 0);
});

test('the month compares an average up day with an average down day', () => {
    const ratio = (up, down) => readVolumeProfile(chart([...month(up, down), [9, 1000]])).upDownRatio;
    assert.equal(ratio(1500, 1000), 1.5);
    const falling = Array.from({ length: 20 }, (_, i) => [i % 5 === 4 ? 100 - i * 2 + 5 : 100 - i * 2, 1000]);
    assert.equal(readVolumeProfile(chart([...falling, [50, 1000]])).upDownRatio, 1, 'more down days alone is not a volume signal');
    assert.equal(change(50, { upDownRatio: 1.25 }), 10);
    assert.equal(change(50, { upDownRatio: 0.8 }), -10);
    assert.equal(change(50, { upDownRatio: 1 }), 0);
    assert.equal(change(50, { upDownRatio: null }), 0);
});

test('a thin stock cannot rate above Hold; a lightly traded one loses ten points', () => {
    assert.equal(change(100, { typicalDollars: 999_999 }), -50);
    assert.equal(change(30, { typicalDollars: 999_999 }), 0, 'the cap never raises a score');
    assert.equal(change(100, { typicalDollars: 1e6 }), -10);
    assert.equal(change(100, { typicalDollars: 5e6 }), 0);
});

test('B stays within 0 to 100 and its points still add up', () => {
    assert.equal(change(100, { relativeVolume: 2, changePct: 3, upDownRatio: 2 }), 0);
    assert.equal(change(5, { relativeVolume: 2, upDownRatio: 0.5 }), -5);
    assert.equal(change(95, { relativeVolume: 2, changePct: 3, upDownRatio: 2, typicalDollars: 1000 }), -45);
});

test('recorded charts: AAPL goes from Hold to Sell on a heavy down day, PLUG is unchanged', () => {
    const compare = (name) => {
        const result = JSON.parse(readFileSync(new URL(`./fixtures/yahoo-chart-${name}-1mo-2026-10-30.json`, import.meta.url), 'utf8')).chart.result[0];
        const quote = getYahooQuote(result, { range: '1mo', fetchedAt: '2026-10-31T08:05:00.000Z' });
        const { score } = analyzeStock(quote.closes, quote.price);
        const b = scoreWithVolume(score, readVolumeProfile(result, quote));
        return [score, b.score, b.verdict.label];
    };
    assert.deepEqual(compare('AAPL'), [40, 30, 'Sell']);
    assert.deepEqual(compare('PLUG'), [15, 15, 'Strong Sell']);
});

test('picks are kept per name and quote day, can be taken back, and survive bad or missing storage', () => {
    const store = new Map();
    const storage = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
    const id = pickId('AAPL', '2026-10-30T20:00:01.000Z');
    let picks = togglePick(readPicks(storage), id, 'b');
    picks = togglePick(picks, pickId('PLUG', '2026-10-30T20:00:00.000Z'), 'a');
    assert.equal(savePicks(picks, storage), true);
    assert.deepEqual(readPicks(storage), { 'AAPL|2026-10-30': 'b', 'PLUG|2026-10-30': 'a' });
    assert.deepEqual(tallyPicks(picks), { a: 1, b: 1 });
    assert.deepEqual(tallyPicks(togglePick(picks, id, 'a')), { a: 2, b: 0 });
    assert.deepEqual(tallyPicks(togglePick(picks, id, 'b')), { a: 1, b: 0 });
    for (const bad of ['not json', 'null', '{"X|2026-10-30":"c"}']) {
        store.set(PICKS_KEY, bad);
        assert.deepEqual(readPicks(storage), {});
    }
    const denied = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
    assert.deepEqual(readPicks(denied), {});
    assert.equal(savePicks(picks, denied), false);
    const own = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('The operation is insecure.'); } });
    try {
        assert.deepEqual(readPicks(), {}, 'blocked site data is no picks, not a crash');
        assert.equal(savePicks(picks), false);
    } finally {
        if (own) Object.defineProperty(globalThis, 'localStorage', own);
        else delete globalThis.localStorage;
    }
    const full = Object.fromEntries(Array.from({ length: MAX_PICKS }, (_, i) => [`S${i}|2026-10-30`, 'a']));
    const next = togglePick(full, id, 'b');
    assert.equal(Object.keys(next).length, MAX_PICKS);
    assert.equal(next[id], 'b');
});
