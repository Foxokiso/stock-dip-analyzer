import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { getVerdict } from '../utils/scoring.js';
import { scoreWithVolume } from '../utils/volumeScore.js';
import { formatCompact, formatPct, formatPrice, formatQuoteTime } from '../utils/format.js';
import { useSettings } from '../state/settingsContext.js';
import { getScan, scanAge, scanKey, startScan, useScan } from '../state/scanStore.js';
import { readSavedSector, scanParamsOf } from '../state/scanScope.js';
import { pickId, readPicks, savePicks, tallyPicks, togglePick } from '../state/comparePicks.js';
import { getInvoke } from '../utils/bridge.js';
import { useVisibleInterval } from '../utils/useVisibleInterval.js';
import '../styles/pages/compare.css';

// Rows shown until "Show all": a depth-500 scan re-sorts as its scores land.
const ROW_STEP = 100;
const VERDICT_CLASS = {
    'Strong Buy': 'cmp-chip--strong-buy',
    'Buy': 'cmp-chip--buy',
    'Hold': 'cmp-chip--hold',
    'Sell': 'cmp-chip--sell',
    'Strong Sell': 'cmp-chip--strong-sell',
};
const signed = (points) => (points > 0 ? `+${points}` : points < 0 ? `−${-points}` : '0');
const toneOf = (value) => (value > 0 ? 'is-up' : value < 0 ? 'is-down' : 'is-muted');

const compareStock = (stock) => {
    const a = stock.recoveryProbability;
    const verdictA = getVerdict(a, stock.isZombie);
    const profile = stock.analysis?.quote?.volumeProfile;
    const b = scoreWithVolume(a, profile);
    return { stock, a, verdictA, b, profile, moved: b.available && b.verdict.label !== verdictA.label };
};

const Tile = ({ label, value, note }) => (
    <div className="glass-panel cmp-tile">
        <dt>{label}</dt>
        <dd>{value}{note && <small>{note}</small>}</dd>
    </div>
);

const Chip = ({ verdict, score }) => (
    <span className={`cmp-chip${verdict ? ` ${VERDICT_CLASS[verdict.label]}` : ''}`}>{verdict ? `${verdict.label} (${score})` : 'Unavailable'}</span>
);

function CompareRow({ row, pick, onPick }) {
    const { stock, a, verdictA, b, profile, moved } = row;
    const quote = stock.analysis?.quote;
    return (
        <tr className={moved ? 'cmp-row is-moved' : 'cmp-row'}>
            <th scope="row">
                <Link to={`/stock/${stock.symbol}`} className="cmp-symbol" title={stock.name}>{stock.symbol}</Link>
                {stock.stale && <span className="cmp-stale">Cached · refresh failed</span>}
            </th>
            <td className="numeric">{formatPrice(stock.price)}<span className={`cmp-under ${toneOf(stock.changePercentage)}`}>{formatPct(stock.changePercentage)}</span></td>
            <td className="numeric" title={quote ? `Yahoo Finance quote ${formatQuoteTime(quote.quotedAt)}, retrieved ${formatQuoteTime(quote.fetchedAt)}` : undefined}>
                {profile?.available ? `$${formatCompact(profile.typicalDollars)}` : '—'}
                <span className="cmp-under is-muted">{profile?.available && profile.relativeVolume !== null ? `${profile.relativeVolume.toFixed(1)}× today${profile.sessionClosed ? '' : ' so far'}` : '—'}</span>
            </td>
            <td className="centered"><Chip verdict={verdictA} score={a} /></td>
            <td className="centered"><Chip verdict={b.available ? b.verdict : null} score={b.score} /></td>
            <td className={`numeric cmp-change ${toneOf(b.change)}`}>{b.available ? signed(b.change) : '—'}</td>
            <td className="cmp-why">
                {b.available
                    ? <ul>{b.factors.map(factor => <li key={factor.label} className={factor.points === 0 ? 'is-muted' : undefined}><span className={`cmp-points ${toneOf(factor.points)}`}>{signed(factor.points)}</span>{' '}{factor.detail}</li>)}</ul>
                    : <span className="is-muted">{b.reason}</span>}
            </td>
            <td className="centered">
                {b.available && b.change !== 0 ? (
                    <div className="cmp-picks" role="group" aria-label={`Which score fits ${stock.symbol} better`}>
                        {['a', 'b'].map(option => (
                            <button key={option} type="button" className="cmp-pick" aria-pressed={pick === option} aria-label={`Prefer score ${option.toUpperCase()} for ${stock.symbol}`} onClick={() => onPick(pickId(stock.symbol, quote.quotedAt), option)}>{option.toUpperCase()}</button>
                        ))}
                    </div>
                ) : <span className="is-muted">{b.available ? 'Same' : '—'}</span>}
            </td>
        </tr>
    );
}

export default function ScoreCompare({ excludedSectors = [], autoRefreshInterval = 0 }) {
    const { settings } = useSettings();
    // The same scan the Overview runs: its last sector and the scan depth in Settings.
    const [sector] = useState(readSavedSector);
    const depth = settings.scanner.scanDepth;
    const excludedKey = excludedSectors.join(',');
    const scanParams = useMemo(() => scanParamsOf({ sector, depth }, excludedKey), [sector, depth, excludedKey]);
    const key = scanKey(scanParams);
    const { stocks, loading, error } = useScan(key);
    const reuseSeconds = settings.scanner.reuseSeconds;
    const chartCacheSeconds = settings.data.chartCacheSeconds;
    const invoke = useMemo(() => getInvoke(), []);
    const rescan = useCallback(() => startScan(scanParams, { invoke, chartCacheSeconds }), [scanParams, invoke, chartCacheSeconds]);
    useEffect(() => {
        const current = getScan(key);
        if (current.loading || scanAge(current) <= reuseSeconds * 1000) return;
        rescan();
    }, [key, reuseSeconds, rescan]);
    useVisibleInterval(() => {
        if (!getScan(key).loading) rescan();
    }, autoRefreshInterval, { resetKey: key });

    const [picks, setPicks] = useState(() => readPicks());
    const [picksSaved, setPicksSaved] = useState(true);
    const changePicks = (next) => { setPicks(next); setPicksSaved(savePicks(next)); };
    const tally = tallyPicks(picks);

    const [onlyMoved, setOnlyMoved] = useState(false);
    const [showAll, setShowAll] = useState(false);
    const rows = useMemo(() => stocks.map(compareStock), [stocks]);
    const compared = rows.filter(row => row.b.available);
    const moved = compared.filter(row => row.moved);
    // Changed ratings first, then the biggest difference; names B cannot judge go last.
    const listed = useMemo(() => {
        const size = (row) => (row.b.available ? Math.abs(row.b.change) + (row.moved ? 100 : 0) : -1);
        return rows.filter(row => !onlyMoved || row.moved).sort((x, y) => size(y) - size(x));
    }, [rows, onlyMoved]);
    const shown = showAll ? listed : listed.slice(0, ROW_STEP);
    const buys = (scores) => scores.filter(score => score >= 60).length;
    const waiting = rows.filter(row => !row.stock.analysis && !row.stock.analysisUnavailable).length;

    return (
        <div className="compare-page">
            <div className="desk-heading">
                <div>
                    <div className="eyebrow"><span className="eyebrow-line" aria-hidden="true" />EXPERIMENT</div>
                    <h1 tabIndex={-1}>Score A/B</h1>
                    <p>A is today’s score. B is the same score with trading volume judged into it. Pick the one that fits each stock better; the Overview and alerts stay on A.</p>
                </div>
                <button type="button" className="btn btn-outline" onClick={rescan} disabled={loading}><RefreshCw size={14} className={loading ? 'is-spinning' : undefined} aria-hidden="true" /> Refresh</button>
            </div>
            {error && <p role="alert" className="data-notice">{error}</p>}

            <dl className="cmp-tiles">
                <Tile label="Compared" value={compared.length} note={loading && waiting ? `${waiting} still loading` : `of ${rows.length} scanned`} />
                <Tile label="Ratings that change" value={compared.length ? moved.length : '—'} />
                <Tile label="Buys under A" value={compared.length ? buys(compared.map(row => row.a)) : '—'} note="Buy or Strong Buy" />
                <Tile label="Buys under B" value={compared.length ? buys(compared.map(row => row.b.score)) : '—'} note="Buy or Strong Buy" />
                <Tile label="Your picks" value={`A ${tally.a} · B ${tally.b}`} note={picksSaved ? 'saved on this computer' : 'not saved: storage is unavailable'} />
            </dl>

            <details className="glass-panel cmp-rules">
                <summary>How B judges volume</summary>
                <ul>
                    <li><strong>Today’s volume.</strong> At least 1.5× a typical day takes 10 points off on a down day and adds 10 on an up day. Under 0.7×, once the market has closed, adds 5 on a down day and takes 5 off on an up day.</li>
                    <li><strong>Month of volume.</strong> Adds 10 when an average up day trades at least 1.25× an average down day, and takes 10 off at 0.8× or less.</li>
                    <li><strong>Ease of trading.</strong> Typically under $1M a day, B cannot go above Hold (50). From $1M to $5M it loses 10.</li>
                </ul>
                <p>“Typical” is the median of the past month’s sessions, without today. With fewer than 10 of them B is unavailable. These limits are a first guess and have not been tested against past results.</p>
            </details>

            <div className="cmp-toolbar">
                <label><input type="checkbox" checked={onlyMoved} onChange={(event) => setOnlyMoved(event.target.checked)} /> Only stocks whose rating changes</label>
                <span>Scans the Overview’s last sector and the scan depth in Settings.</span>
                {tally.a + tally.b > 0 && <button type="button" className="btn btn-outline" onClick={() => changePicks({})}>Clear my picks</button>}
            </div>

            {listed.length === 0 ? (
                <div className="glass-panel desk-empty" role="status">{loading ? 'Scanning…' : rows.length ? 'No rating changes in this scan.' : 'Nothing to compare yet.'}</div>
            ) : (
                <div className="glass-panel cmp-table-panel">
                    <table className="cmp-table">
                        <thead>
                            <tr>
                                <th scope="col">Symbol</th>
                                <th scope="col" className="numeric">Price, day</th>
                                <th scope="col" className="numeric">Typical $ a day</th>
                                <th scope="col" className="centered">A: today’s score</th>
                                <th scope="col" className="centered">B: with volume</th>
                                <th scope="col" className="numeric">Change</th>
                                <th scope="col">Why</th>
                                <th scope="col" className="centered">Better fit</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shown.map(row => <CompareRow key={row.stock.symbol} row={row} pick={picks[pickId(row.stock.symbol, row.stock.analysis?.quote?.quotedAt)]} onPick={(id, option) => changePicks(togglePick(picks, id, option))} />)}
                        </tbody>
                    </table>
                    {shown.length < listed.length && <button type="button" className="btn btn-outline cmp-more" onClick={() => setShowAll(true)}>Show all {listed.length}</button>}
                </div>
            )}
        </div>
    );
}
