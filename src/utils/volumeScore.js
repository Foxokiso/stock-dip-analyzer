// Score B of the Score A/B desk: today's technical score (A, src/utils/scoring.js)
// with trading volume judged into it. An experiment beside A: the Overview, the
// alerts, the stock page and the native core all stay on A, so this module has no
// C++ mirror. Bump RULES_VERSION when a rule below changes: picks made under other
// rules are then no longer counted.
import { getVerdict } from './scoring.js';

export const RULES_VERSION = 1;
export const VOLUME_RULES = Object.freeze({
    minSessions: 10,          // earlier sessions with a volume needed for any judgement
    thinDollars: 1e6,         // typical dollars a day under which B is capped
    thinCap: 50,
    lightlyTradedDollars: 5e6,
    lightlyTradedPoints: -10,
    heavyRatio: 1.5,          // today against a typical day
    heavyPoints: 10,
    quietRatio: 0.7,
    quietPoints: 5,
    minBalanceDays: 3,        // up days, and down days, needed to compare them
    buyersRatio: 1.25,        // an average up day's volume against an average down day's
    sellersRatio: 0.8,
    balancePoints: 10,
    spikeLimit: 3,            // one day counts for at most this many typical days in that average
});

const positive = (value) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null);
const count = (value) => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null);
const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const median = (values) => {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = sorted.length >> 1;
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const unavailable = (reason) => ({ available: false, reason });

/**
 * What a one-month daily Yahoo chart says about volume. A zero volume is a day
 * without trades and counts; a missing one is skipped, never read as zero.
 * @param {object} result   chart.result[0]
 * @param {{ fetchedAt?: string, changePct?: number|null }} [quote] when the chart was retrieved and the day's change
 */
export function readVolumeProfile(result, { fetchedAt, changePct = null } = {}) {
    const meta = result?.meta ?? {};
    const quotedAt = positive(meta.regularMarketTime);
    if (quotedAt === null) return unavailable('Yahoo gave no quote time, so today cannot be told from earlier days.');
    if (typeof meta.currency === 'string' && meta.currency !== 'USD') return unavailable(`Traded in ${meta.currency}; the volume limits are in US dollars.`);

    const { close: closes = [], volume: volumes = [] } = result?.indicators?.quote?.[0] ?? {};
    const offset = Number.isFinite(meta.gmtoffset) ? meta.gmtoffset : 0;
    const dayOf = (seconds) => Math.floor((seconds + offset) / 86400);
    const today = dayOf(quotedAt);
    const bars = (result?.timestamp ?? [])
        .map((timestamp, index) => ({ timestamp, day: dayOf(timestamp), close: positive(closes?.[index]), volume: count(volumes?.[index]) }))
        .filter(bar => positive(bar.timestamp) !== null)
        .sort((a, b) => a.timestamp - b.timestamp);
    const earlier = bars.filter(bar => bar.day < today);
    const traded = earlier.filter(bar => bar.close !== null && bar.volume !== null);
    if (traded.length < VOLUME_RULES.minSessions) {
        return unavailable(`Yahoo has volume for ${traded.length} earlier session${traded.length === 1 ? '' : 's'}; at least ${VOLUME_RULES.minSessions} are needed.`);
    }

    const typicalVolume = median(traded.map(bar => bar.volume));
    const volumeToday = bars.findLast(bar => bar.day === today)?.volume ?? count(meta.regularMarketVolume);

    // Volume so far says little while the session is still trading. It is over once
    // the quote or its retrieval is past the close, or the next session is the one listed.
    const session = meta.currentTradingPeriod?.regular ?? {};
    const retrieved = Date.parse(fetchedAt) / 1000;
    const sessionClosed = positive(session.start) !== null && positive(session.end) !== null
        && (quotedAt >= session.end || quotedAt < session.start || retrieved >= session.end);

    // An average up day's volume against an average down day's. Averages, not totals:
    // a falling month has more down days, which score A already judges. One freak day
    // is limited, so it cannot decide a month alone; a gap in the closes compares nothing.
    const upDays = [], downDays = [];
    for (let i = 1; i < earlier.length; i++) {
        const { close, volume } = earlier[i];
        const before = earlier[i - 1].close;
        if (close === null || before === null || volume === null || close === before) continue;
        (close > before ? upDays : downDays).push(Math.min(volume, typicalVolume * VOLUME_RULES.spikeLimit));
    }
    const enoughDays = Math.min(upDays.length, downDays.length) >= VOLUME_RULES.minBalanceDays;
    const upAverage = mean(upDays), downAverage = mean(downDays);

    return {
        available: true,
        sessions: traded.length,
        typicalVolume,
        typicalDollars: median(traded.map(bar => bar.volume * bar.close)),
        volumeToday,
        relativeVolume: volumeToday !== null && typicalVolume > 0 ? volumeToday / typicalVolume : null,
        sessionClosed,
        changePct: typeof changePct === 'number' && Number.isFinite(changePct) ? changePct : null,
        upDownRatio: enoughDays && downAverage > 0 ? upAverage / downAverage : null,
    };
}

// Two decimals, so a value beside a limit (0.75 against 0.7) never looks like the limit itself.
const multiple = (value) => `${value.toFixed(value < 10 ? 2 : 0)}×`;
const dollars = (value) => (value >= 1e9 ? `$${(value / 1e9).toFixed(1)}B` : value >= 1e6 ? `$${(value / 1e6).toFixed(1)}M` : value >= 1e3 ? `$${(value / 1e3).toFixed(0)}K` : `$${value.toFixed(0)}`);

/**
 * Score B from score A and a volume profile. The factors' points always add up to B − A.
 * @returns {{ available: true, score: number, change: number, verdict: {label: string}, factors: {label: string, points: number, detail: string}[] }
 *   | { available: false, reason: string }}
 */
export function scoreWithVolume(scoreA, profile) {
    if (typeof scoreA !== 'number' || !Number.isFinite(scoreA)) return unavailable('There is no score A to compare with.');
    if (!profile?.available) return unavailable(profile?.reason ?? 'Yahoo gave no volume history.');
    const rules = VOLUME_RULES;
    const factors = [];
    let score = scoreA;
    const apply = (label, points, detail) => { factors.push({ label, points, detail }); score += points; };

    const { relativeVolume: ratio, changePct, sessionClosed, upDownRatio, typicalDollars } = profile;
    if (ratio === null || changePct === null) {
        apply("Today's volume", 0, 'Not judged: today’s volume or price change is unavailable.');
    } else {
        const times = `${multiple(ratio)} a typical day${sessionClosed ? '' : ' so far'}`;
        if (ratio >= rules.heavyRatio && changePct < 0) apply("Today's volume", -rules.heavyPoints, `${times} on a down day: heavy selling`);
        else if (ratio >= rules.heavyRatio && changePct > 0) apply("Today's volume", rules.heavyPoints, `${times} on an up day: heavy buying`);
        else if (sessionClosed && ratio < rules.quietRatio && changePct < 0) apply("Today's volume", rules.quietPoints, `${times} on a down day: few sellers`);
        else if (sessionClosed && ratio < rules.quietRatio && changePct > 0) apply("Today's volume", -rules.quietPoints, `${times} on an up day: few buyers`);
        else apply("Today's volume", 0, sessionClosed || ratio >= rules.heavyRatio ? `${times}: nothing unusual` : `${times}: a quiet day counts only after the close`);
    }

    if (upDownRatio === null) {
        apply('Month of volume', 0, 'Not judged: too few up days or down days with volume.');
    } else {
        const compared = `An average up day traded ${multiple(upDownRatio)} a down day`;
        if (upDownRatio >= rules.buyersRatio) apply('Month of volume', rules.balancePoints, `${compared}: more interest in buying`);
        else if (upDownRatio <= rules.sellersRatio) apply('Month of volume', -rules.balancePoints, `${compared}: more interest in selling`);
        else apply('Month of volume', 0, `${compared}: balanced`);
    }

    const typical = `Typically ${dollars(typicalDollars)} a day`;
    const thin = typicalDollars < rules.thinDollars;
    if (!thin && typicalDollars < rules.lightlyTradedDollars) apply('Ease of trading', rules.lightlyTradedPoints, `${typical}: lightly traded`);
    else if (!thin) apply('Ease of trading', 0, `${typical}: enough to trade`);

    const limited = Math.max(0, Math.min(100, score));
    if (limited !== score) apply('Score limit', limited - score, 'Scores stay between 0 and 100');
    if (thin) apply('Ease of trading', Math.min(0, rules.thinCap - score), `${typical}: too thin to rate above Hold (${rules.thinCap})`);

    return { available: true, score, change: score - scoreA, verdict: getVerdict(score), factors };
}
