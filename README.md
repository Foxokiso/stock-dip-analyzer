# Stock Dip Analyzer Pro

**Find the dip. Understand the context.** A desktop research workspace for stock dips, futures and ETFs. It scans Finviz for the day's biggest losers, scores every one from a month of Yahoo Finance daily closes, and puts the futures board, ETF rankings, the energy complex and unusual volume one keystroke away. Every number shows where it came from and when.

[![CI](https://github.com/Foxokiso/stock-dip-analyzer/actions/workflows/ci.yml/badge.svg)](https://github.com/Foxokiso/stock-dip-analyzer/actions/workflows/ci.yml)
[![Linux packages](https://github.com/Foxokiso/stock-dip-analyzer/actions/workflows/linux-packages.yml/badge.svg)](https://github.com/Foxokiso/stock-dip-analyzer/actions/workflows/linux-packages.yml)
[![Windows installer](https://github.com/Foxokiso/stock-dip-analyzer/actions/workflows/windows-installer.yml/badge.svg)](https://github.com/Foxokiso/stock-dip-analyzer/actions/workflows/windows-installer.yml)
[![Native core](https://github.com/Foxokiso/stock-dip-analyzer/actions/workflows/native-core.yml/badge.svg)](https://github.com/Foxokiso/stock-dip-analyzer/actions/workflows/native-core.yml)

![The Overview desk: the market pulse, then the day's biggest losers on Finviz, each scored from a month of Yahoo Finance daily closes and rated, with live data](docs/screenshots/overview.png)

## Download

**Windows 10 or 11 (x64): one file.** Download [`stock-dip-analyzer-x64-setup.exe`](https://github.com/Foxokiso/stock-dip-analyzer/releases/latest/download/stock-dip-analyzer-x64-setup.exe) and run it. That is the whole installation: it asks nothing, needs no administrator password, adds **DDS response** to the Start menu and the desktop, and opens the app. The file is unsigned, so Windows SmartScreen asks once before it runs: **More info → Run anyway**.

**Linux (x64):** get the file for your system from the [latest release](https://github.com/Foxokiso/stock-dip-analyzer/releases/latest):

| System | File | Install |
|---|---|---|
| Ubuntu, Debian (x64) | `stock-dip-analyzer-<version>-amd64.deb` | `sudo apt install ./stock-dip-analyzer-<version>-amd64.deb`, then open **DDS response** from the app menu. |
| Other Linux (x64) | `stock-dip-analyzer-<version>-x86_64.AppImage` | `chmod +x` it and run it (needs FUSE 2). |

Each release lists the SHA-256 of every file in `SHA256SUMS.txt`. More in [Install](#install).

## What it does

- **Overview.** The market pulse (S&P 500, Nasdaq 100, Dow 30 and Russell 2000 ETFs and the VIX), then up to 500 of the day's biggest losers on Finviz. Each one gets a rule-based technical score from a month of Yahoo Finance daily closes and a rating from Strong Buy to Strong Sell, with the breakdown one click away.
- **Futures.** Equity indices, rates, energy, metals, grains, softs and currencies from Finviz, with sparklines, search and an instrument focus panel.
- **Stock page.** A TradingView chart, the 52-week range, key statistics, headlines with their publishers, and research viewers for Finviz, Chartmill, StockCharts, Fidelity and Yahoo Finance.
- **Options**: pick contracts from a ticker's options chain, see the cost, the maximum gain and loss, the breakevens and the payoff at expiration beside the draft order, then **Copy Order Ticket** for Robinhood or Fidelity and paste it into the broker's blank ticket. Contracts whose volume today is above their open interest (at least 100 contracts) carry a **UV** badge and are listed with their ratio and estimated premium above the chain; that is Finviz's volume against open interest, not sweep detection. No brokerage account is linked. Whether the broker's ticket fills itself from that paste is still to be tested ([docs/options-order-transfer.md](docs/options-order-transfer.md)).
- **ETF rankings** by one-month return, dividend yield and one-year return; **Oil Watch**, the energy complex scored and the latest oil headlines; **Discovery**, unusual volume and monthly volatility.
- **Alerts** for breakouts, breakdowns and trend changes while the Overview scans, with a sound, a history and a minimum score.
- **Fast to move around.** Every desk opens instantly; from the **Go** menu, Ctrl+1 to Ctrl+6 switch desks, Ctrl+, opens Settings, and Alt+← and Alt+→ go back and forward (⌘ on macOS).
- **Honest data.** Every value shows its source, its quote time and when it was retrieved. Unknown stays "unavailable", never zero and never a made-up number.
- **Locked down.** A sandboxed renderer with a one-function bridge, an allowlist for every request, a Content Security Policy, and no telemetry. Details in [Security](#security).

<table>
  <tr>
    <td><img src="docs/screenshots/futures.png" alt="The Futures desk: index, energy and metal futures with sparklines and the futures board"></td>
    <td><img src="docs/screenshots/stock.png" alt="The stock page for AAPL: the TradingView chart and the research viewer tabs"></td>
  </tr>
</table>

## Quick start from source

Node.js 22.12 or later, then from a terminal:

```bash
git clone https://github.com/Foxokiso/stock-dip-analyzer.git
cd stock-dip-analyzer
npm ci
npm run doctor
npm start
```

`npm run doctor` checks your machine first and prints the fix for anything that would stop the app; [Run locally](#run-locally) has the details. Built with Electron 45, React 19 and Vite 7, with a C++20 core checked against the JavaScript by parity suites, and CI on Linux and Windows.

## What's new in 2.4.0

- **The Options desk** (**Go → Options**, Ctrl+6). Pick contracts from a ticker's options chain, see the cost, maximum gain and loss, breakevens and payoff at expiration beside the draft order, then **Copy Order Ticket** for Robinhood Legend or Fidelity Trader+ Web. No brokerage account is linked, and whether a broker's ticket fills itself from one paste is still untested ([docs/options-order-transfer.md](docs/options-order-transfer.md)).
- **Unusual volume** on the Options desk: contracts trading above their open interest get a **UV** badge and a list with their ratio and estimated premium.
- **Releases from the Actions tab** (**Release → Run workflow**), and CI that retries a stalled Ubuntu mirror instead of waiting on it.
- The repository also holds a Cloudflare sync Worker (`sync-worker/`) for a future GitHub sign-in and cloud sync. The app does not use it yet.

From 2.3.1, the first version published as a download:

- **One file to install on Windows.** Download `stock-dip-analyzer-x64-setup.exe` and run it; see [Download](#download).
- **No freeze on a broken Finviz futures page.** A page of unclosed `<script>` tags could hold the window for as long as the page was large; it is now refused in milliseconds.
- **Electron 45.2.3**, with Chromium 156.0.8078.80, Node.js 24.22.2 and upstream fixes.
- **A lighter Overview.** Its summary tiles are computed in one pass while a scan streams in.

From 2.3.0:

- **A real application menu.** File, Edit, **Go** (every desk, with keyboard shortcuts, plus Back and Forward), View (zoom, full screen), Window and Help (the project page, About). The installed app no longer offers developer tools.
- **Up-to-date libraries.** React 19.3.1, React Router 7.18.5 and Recharts 3.10.1, among others. `npm audit` finds nothing in the libraries the app ships; its remaining moderate advisories (minimatch and glob) are inside electron-builder's own dependencies, a build tool that never runs on a user's machine.
- **Linux packages** (since 2.2.0): a `.deb` for Ubuntu and Debian and an AppImage, next to the Windows installer.
- **Tools for people and coding agents:** `npm run doctor`, `npm run verify`, and `AGENTS.md` with rules and skills for agents such as Google Antigravity.

The full list is in [CHANGELOG.md](CHANGELOG.md); earlier notes are under [Release history](#release-history).

## Install

- **Windows (x64):** [`stock-dip-analyzer-x64-setup.exe`](https://github.com/Foxokiso/stock-dip-analyzer/releases/latest/download/stock-dip-analyzer-x64-setup.exe), one file with the same name in every version, so that link always downloads the newest. Run it and nothing else: it installs the app for your Windows account under `%LOCALAPPDATA%\Programs`, without a question or an administrator prompt, adds the Start menu and desktop shortcuts, and opens the app. Running a newer one replaces the installed version; **Settings → Apps → Installed apps** removes it. The installer is unsigned, so SmartScreen warns on its first run (**More info → Run anyway**); to check the download first, compare its SHA-256 with `SHA256SUMS.txt` in the [latest release](https://github.com/Foxokiso/stock-dip-analyzer/releases/latest).

The Linux files are in the [latest release](https://github.com/Foxokiso/stock-dip-analyzer/releases/latest):

- **Ubuntu and Debian (x64):** `stock-dip-analyzer-<version>-amd64.deb`. In the folder you saved it to, run `sudo apt install ./stock-dip-analyzer-<version>-amd64.deb`, then open **DDS response** from the app menu or run `stock-dip-analyzer`. Installing a newer `.deb` the same way upgrades it; `sudo apt remove stock-dip-analyzer` removes it.
- **Other Linux (x64):** `stock-dip-analyzer-<version>-x86_64.AppImage`. Run `chmod +x` on it, then start it. It needs FUSE 2 (`sudo apt install libfuse2t64` on Ubuntu 24.04, `libfuse2` on 22.04), or start it with `--appimage-extract-and-run`. Where user namespaces are blocked, as on Ubuntu 24.04, the AppImage starts without Chromium's sandbox; use the `.deb` there.

Settings are kept per install (a packaged app and `npm start` keep separate ones); Settings → Backup exports and imports them.

## Run locally

Requires Node.js 22.12 or later (supported by this Vite version); `.nvmrc` names 24, the version CI uses, and `package.json` declares the minimum in `engines`. `npm run doctor` checks this machine for everything below that can stop `npm start` or `npm run verify` (the Node.js version, the installed dependencies, the Electron binary and its sandbox, ports 5174 and 4174, a display, Playwright's Chromium) and prints the fix for each problem; it changes nothing.

```bash
npm ci
npm start
```

`npm start` runs Vite, starts Electron once Vite answers on `127.0.0.1:5174`, and stops the two together. Quitting the app stops Vite. Ctrl+C, closing the terminal, or SIGTERM to `npm start` (what an editor's Stop button or `kill` sends) stops both. If either one exits on its own, the other is stopped too. Force-killing npm's own process alone (`kill -9`, or ending only that process in Task Manager) can still leave them running. Arguments after `npm start --` go to Electron. `npm ci` does not download Electron itself: the first `npm start` (or `npm run electron`, or `npm run test:live` without `ELECTRON_EXE`) downloads the Electron binary matching the installed `electron` package from Electron's GitHub releases and checks it against the SHA-256 sums that package ships; set `ELECTRON_MIRROR` to download from a mirror instead. `npm run dev` provides a browser layout preview; market data requires Electron. Both serve the renderer on `127.0.0.1:5174` with `--strictPort`: if that port is taken, Vite exits instead of moving to another port, because `npm run electron` waits on 5174 and the main process trusts only that address in development. `npm start` refuses to start at all while something already answers there, such as an earlier `npm run dev`, and says so. Existing refresh settings and alternate themes are retained.

On Ubuntu 23.10 and later, AppArmor blocks the user namespaces Chromium's sandbox uses, and the Electron binary that `npm start` downloads is not set up to sandbox without them, so it stops with "The SUID sandbox helper binary was found, but is not configured correctly". `npm start` says so, with the fix, before it starts Electron. Install the `.deb` instead, or make the downloaded helper setuid root (again after every fresh `npm ci`):

```bash
sudo chown root:root node_modules/electron/dist/chrome-sandbox
sudo chmod 4755 node_modules/electron/dist/chrome-sandbox
```

## Futures desk and modern workspace

The Futures tab groups Finviz reference instruments across indices, rates, energy, metals, grains, softs, and currencies. It includes search, overview cards, actual source sparklines, and an instrument detail panel whose chart carries Finviz's own time labels and names its sampling interval (5-minute, hourly, daily, weekly or monthly). An unchanged instrument is shown flat.

The default Pierce/27 theme uses black-ink surfaces, complementary accents, readable tabular numbers, and active navigation; Seizure Mode is started from Settings → Appearance only, after a photosensitivity warning. Each desk names itself in the window title, a desk you switch to opens at the top of the page with keyboard focus on its heading, and unknown addresses show a Page not found desk. A desk that fails to render shows an error panel with Reload and Go to Overview while the header and navigation keep working; leaving it, by Go to Overview or any navigation, opens the next desk with focus on its heading.

Only the stock page's charting code loads separately, and it is warmed in the background after startup; if that warm-up fails, the first visit can still load it, and when it cannot, the desk shows its error panel, whose Reload recovers once the network is back. Desk auto-refresh pauses while the window is hidden and catches up once when it is shown again; the Futures desk only skips the refreshes that fall due while it is hidden. An Overview left open in a hidden window keeps scanning while any alert type is enabled, because its scans raise the alerts. Refreshes preserve the interface, and reduced motion is respected.

## Data integrity

- Runtime views never substitute synthetic prices, scores, or news. A browser preview without Electron's source connection shows unavailable data.
- Retrieval time and source quote time are different fields. Unknown quote timestamps remain unknown; retrieving a response does not establish quote freshness. An Overview row's Retrieved time is when its Finviz screener page was retrieved (in the Photonics Basket, which reads Yahoo only, when its Yahoo chart was); its score breakdown shows the Yahoo quote time and when that chart was retrieved, which can be earlier than a screener row's own time when Settings → Data & sources → Chart cache reused the chart.
- Finviz's [FAQ](https://finviz.com/help/faq) specifies a **20-minute futures delay**, while its [current futures page](https://finviz.com/futures) says **15 minutes**. The app conservatively displays 20 minutes. This is delayed reference data, not a real-time exchange feed or a freshness guarantee.
- The Finviz futures feed does not supply a confirmed delivery contract or source quote timestamp. Native price units and Treasury decimal fractions are preserved; a universal dollar sign is not applied. A sparkline is drawn only when its last sample is within the session's high–low range (or 0.5 % of the price, if that is wider) of the quote; otherwise the chart is hidden with a note, because a thin market's 5-minute series can be a months-old history that ends far from the quote.
- Finviz US equity quotes are delayed one minute under its documented regular service. Yahoo delay metadata is shown when supplied; otherwise the delay is unknown. Yahoo's chart endpoint, which the app uses, supplies none. Displayed quote times include their timezone.
- Failed refreshes retain previous retrieved values only with stale/cached notices. While an Overview scan refreshes, each earlier row keeps its original score, quote time and retrieval time until it is rescored. Unknown and invalid values remain unavailable rather than becoming zero or a Hold rating, and a value that rounds to zero is never shown with a minus sign.
- Recovery scores are rule-based technical scores from a fixed one-month Yahoo history and its current source quote. They are not calibrated recovery probabilities or guarantees. Changing the detail chart range does not change the scoring period. The score's RSI is a simple 14-period RSI (Cutler's) over that month and is labelled "Simple RSI"; the RSI (14) Finviz and TradingView show is Wilder's and can differ.
- Technical alerts require a positive price, at least 15 daily closes, and a source quote whose own timestamp is between one minute ahead (clock skew) and five minutes old; a source that states a delay above zero is refused. Yahoo's chart endpoint states no delay, so the quote's age decides: during trading, a feed delayed by more than five minutes is refused, and from five minutes after a session's last trade until the next session trades, no technical alerts fire. Alerts come only from the Overview's scans, as each name is scored. A scan runs when you open the Overview or pick a sector or scan size there (unless a recent scan is reused), when you press Refresh quotes, and at each Settings → Scanner → Refresh interval while the Overview is the open desk; the interval is Off by default, and a scan already running finishes, and can still raise alerts, after you leave the Overview. An alert is raised when its condition turns true, stays silent while the condition holds, and re-arms when it clears or a new exchange-local day starts. When several conditions turn true together, one alert is raised: the first of breakout, breakdown, bullish and bearish that the Settings → Alerts switches and Minimum score allow. Minimum score applies to Bullish alerts only; breakout, breakdown and bearish alerts are raised whatever the score. The score rewards a dip and a bounce: a breakout, a price above the prior one-month closing high, has neither and scores 50 or less in practice, and breakdown and bearish warnings come from low-scoring setups. Messages describe observed technical conditions, not unmeasured trading flows.
- Excluded sectors (Settings → Scanner) narrow broad "any sector" scans only: the Overview's Any Sector scan and Discovery. A sector picked on the Overview is scanned in full. ETF rankings show the return period or dividend yield corresponding to their ranking criteria.
- When a Finviz page can no longer be read (a required column is unparseable, or Finviz ignores the requested page), or Yahoo fails for every name or for 16 names in a row, the Overview says so in words, and such a scan is never reused.

## Security

The app shows third-party web content (a TradingView chart in a sandboxed iframe, Finviz/Yahoo/Chartmill/StockCharts/Fidelity pages in embedded viewers), so the desktop shell is locked down accordingly:

- **Process model.** The renderer runs with `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false`. `preload.cjs` exposes one function, `window.dipAnalyzer.invoke`, limited to `fetch-url`, `fetch-yahoo-chart` and `configure-network`. Page code cannot call Node, and the only Electron API it can reach besides that function is the `<webview>` element that hosts the research viewers. That bridge and the Content Security Policy below limit what code running in the app window itself, such as a compromised bundled library, can do, but they do not keep it from local files: a packaged build's window is a `file://` page, which Electron by default lets fetch other `file://` URLs, and such code can also drive a research viewer (see *Navigation and guests*).
- **Outbound requests.** `fetch-url` only accepts HTTPS URLs on the default port at `finviz.com`, `www.finviz.com` and `news.google.com`; `fetch-yahoo-chart` builds its own Yahoo URL after checking the symbol, range and interval. Anything else is refused in the main process before a request exists. For `fetch-url`, the main process follows redirects itself, at most five, holding every hop to the same allowlist, and keeps cookies in memory only, per host: each hop's cookies are filed under that hop's host and merged by name, a cookie set with a `Max-Age` of zero or less, or a past `Expires`, is deleted, and none is sent to another host. `fetch-yahoo-chart` requests only Yahoo's chart host (`query1.finance.yahoo.com`) and refuses every redirect: Yahoo answers that URL itself, so any redirect, whether to a consent page, another Yahoo host or the local network, fails the request with "Refused redirect to \<origin>." and is neither followed nor retried. Responses on both channels are read as a stream and refused past 15 MB, and an HTTP error answer from Yahoo is read for its explanation only up to 64 KB.
- **Navigation and guests.** The app window cannot navigate anywhere but the app, server redirects included, and a `file://` URL naming another host (a Windows UNC share) is refused. Every `<webview>` is attached without Node, isolated, sandboxed and without a preload, and may only start on the stock page's research sites, over HTTPS on the default port: `finviz.com`, `www.chartmill.com`, `stockcharts.com`, `digital.fidelity.com` and `finance.yahoo.com`. Once open, a viewer's own page can move, redirects included, only to HTTPS pages. That lock covers the navigations a viewer's page starts and server redirects, not loads the app window starts through the `<webview>` API, which can also read a viewer's page back: code running in the app window, such as a compromised bundled library, could load a `file://` or plain-HTTP page into a viewer and read it, and the lock would not stop it. The viewers share an in-memory session of their own, so cookies and sign-ins made there, such as a Fidelity login, never reach the app's profile on disk and are gone when the app quits: you sign in again in each run. Their media plays with sound only after a click or key press in that viewer, because Electron's default autoplay policy (`no-user-gesture-required`) lets an ad start playing sound by itself. Downloads a research site offers go through Electron's save dialog, so you confirm each file.
- **Links and popups.** `window.open` and `target="_blank"` never create app windows. The app's own links (news, StockFetcher, ETF Database) open http(s) URLs in the system browser. A link in a research viewer opens in the system browser only if it is HTTPS and comes within one second of a click, key press or tap in that viewer, once per gesture; scripted and ad popups are dropped. Known limits: a timer-driven popup that fires within that second can still open one HTTPS page, and since gestures come from the input events Electron reports for the viewer's page, a click inside a cross-site frame embedded in it may not count, so a new-window link in such a frame may do nothing.
- **Permissions.** Every permission request and check is denied (camera, microphone, location, notifications, fullscreen, clipboard reads and the rest), with one exception: the app window's own page may write text to the clipboard, which Settings → Backup → Copy and the Options desk’s Copy Order Ticket need. The TradingView frame and the research viewers get nothing. A server that asks any page for a TLS client certificate gets none: left to its default, Electron would send the first matching certificate from the system store without asking, so an ad frame in a research viewer could learn the name and organisation in a work or smart-card certificate. No provider or research site needs one; a site that requires one cannot be used in a viewer.
- **TradingView.** The chart is TradingView's own embed page in an iframe on `https://s.tradingview.com`, whose URL the app builds (`src/utils/tradingView.js`); TradingView's loader script never runs in the document that holds the desktop bridge. The iframe is sandboxed with `allow-scripts allow-same-origin` only (no popups, top navigation, downloads or forms) and gets no referrer, so links inside the chart do nothing.
- **Content Security Policy** (production builds, injected by `vite.config.js`): `default-src 'self'`; scripts, images, fonts, media, workers and connections from the app only; frames only from `https://s.tradingview.com`; `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`. Inline styles remain allowed because documents parsed from Finviz markup fall under the policy.
- **What ships.** The installer contains Electron 45.2.3 (Node 24.22.2, Chromium 156), `main.cjs`, `preload.cjs` and the built `dist/`. Every npm package, React and Electron included, is a devDependency, so `npm audit --omit=dev` checks nothing and always reports 0; Electron updates arrive through Dependabot in a group of their own. A full `npm audit` reports 0 critical, 0 high and 11 moderate findings, from three advisories: GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4 (minimatch 7 to 11.0.7: a denial of service on crafted glob patterns, and `minimatch.escape()` output that does not match the literal input) and GHSA-c6wh-w8c3-cv3g (glob up to 14.0.5: an absolute `ignore` pattern is skipped when `root` or `cwd` is set). All of them are reached only through electron-builder's dependency tree, which runs at build time and is not packaged. `package.json` `overrides` pin two build-tool dependencies past their advisories: cross-spawn to 7.1.2 or later (used by electron-builder, ESLint and cross-env; 7.0.0 to 7.1.0 has command and argument injection on Windows) and tar to 8.1.4 or later (used by electron-builder and node-gyp; 8.0.1 and earlier has symlink escapes and parser bugs during extraction). Remove an override only once `npm ls cross-spawn tar` shows every dependent already asks for a fixed version. Do not run `npm audit fix --force`: its only fix for the rest is a downgrade to electron-builder 24.13.3.
- **No telemetry.** The app sends nothing about the user anywhere. Settings live in `localStorage` and contain no secrets.
- **Build output.** `npm run build` writes the installer and the unpacked app to `release/` (never into `dist/`, which is the renderer bundle that gets packed).
- **Installer signing.** Releases are unsigned until a code-signing certificate is configured as the release workflow's `CSC_LINK` / `CSC_KEY_PASSWORD` secrets; Windows SmartScreen will warn on an unsigned installer, and `SHA256SUMS.txt` is attached to every release for verification. The secrets are set only in the environment of the release job's electron-builder step, which is not isolation: the job's earlier steps (npm install scripts, the tests, lint and the renderer build) run on the same runner and can reach them and the job's write token. electron-builder also loads `electron-builder.env` from the working directory by itself, so `.gitignore` keeps that file, `*.pfx` and `*.p12` out of the repository; never commit signing material.

Data sources are public Finviz pages, Finviz's futures JSON endpoint, Yahoo Finance's chart endpoint and Google News RSS, used as a personal research tool with browser-like request headers. Their terms of use govern redistribution; review them before publishing the app to others.

## Verify and build

```bash
npm test
npm run lint
npm run build:renderer
```

`npm run verify` runs those three and then the browser regressions described below, against a dev server and a production preview that it starts and stops itself, the way CI's Linux job does; it stops at the first failure and ends with one line per check. `npm run verify -- --quick` runs the three commands above only.

Coding agents (Google Antigravity, Codex, Cursor and others) find the commands, the rules that must hold and step-by-step skills in [AGENTS.md](AGENTS.md) and `.agents/`; see *Using Antigravity*.

`npm test` runs the unit tests with Node's built-in test runner: financial parsing, current Finviz table schemas and paging, daily session comparisons, missing data, futures fractions, source provenance, cached failures, RSS integrity, settings validation and the alert rules. `main.cjs` and `preload.cjs` run there too, in a `vm` harness against a stand-in for Electron (`tests/helpers/mainProcess.js`), so the window, navigation, webview, permission, client-certificate and network policies are tested without an Electron binary. `npm run lint` gives every JavaScript file ESLint's recommended rules, `main.cjs`, `preload.cjs`, the tests and the verification scripts included, each with the globals of the place it runs, and the renderer the React rules too (`eslint.config.js`); `tests/lintConfig.test.js` checks that set-up. The C++ core's parity suites build and run with CMake and CTest; see [native/README.md](native/README.md).

The browser regressions drive headless Chromium against a server you start; they do not start one themselves, and take its address from `UI_BASE_URL` (default `http://127.0.0.1:5174`). Run them against both servers: only the production build carries the Content Security Policy and the minified CSS, and any CSP violation fails the run.

```bash
npx playwright install --with-deps chromium

# Vite dev server: run `npm run dev` in another terminal, then
npm run test:ui

# Production build: run `npm run build:renderer`, then
# `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort` in another terminal, then
UI_BASE_URL=http://127.0.0.1:4173 npm run test:ui
```

`npm run test:ui` runs `scripts/verify-ui.mjs`, then `scripts/verify-alerts.mjs`. Where a check needs provider data, both stub the desktop bridge the way `preload.cjs` ships it (`window.dipAnalyzer.invoke`) and serve recorded responses from `tests/fixtures/` (and one chart with test-only closes, described in [tests/fixtures/ui/README.md](tests/fixtures/ui/README.md)), never a live feed; the stub and the page watcher they share are in `scripts/ui-harness.mjs`. `verify-ui.mjs` checks every desk and a not-found route at 1440 and 390 px without the desktop bridge (the desk's heading, one `h1` in `<main>`, its own unavailable notices, no price, the window title, no sideways scroll); futures filtering, decimal precision and retained cached quotes; the Appearance and Data settings, the number fields and Backup → Copy; the stock page on recorded data (52-week strip, statistics, publishers, tones, price axis, independent sections, symbol switch and the refresh schedule that restarts with it, the sandboxed TradingView frame); keyboard links, unclipped source lines and sector settling on the Overview; that a desk opened from a scrolled page opens at the top with its heading focused, and where focus goes after a desk error and when Seizure Mode ends, whose controls stay clear of the alert history button at 320 px; selected states and focus rings under forced colours; recovery from a failed stock-page chunk, whether the browser fetches it again or the error panel's Reload is needed; refused storage; and the legacy `window.require('electron')` bridge that `src/utils/bridge.js` keeps for these scripts. `verify-alerts.mjs` checks the alert sound and its limits, the history drawer and where focus goes as it opens and closes, that the history button never hides a focused control, that the alert layer stays in view in Alien Fractal, and the alert rules end to end, with the browser clock set two and six minutes after a recorded close: breakdowns, the bearish trend raised instead when Breakdown alerts are off, a breakout raised by a scan at the default Minimum score, the quote and retrieval times a score shows after a refresh that reused its chart, and an Overview in a hidden window that keeps scanning while an alert type is enabled and pauses when none is. Screenshots are written to the ignored `artifacts/` directory.

Two checks use live data and are run by hand:

- `npm run test:finviz` fetches every Finviz screener view the desks request, the stock page's quote page and the futures API, and runs the app's parsers on them, without Electron. It exits 1 when a view returns no rows, starts at the wrong row or ignores its sector filter or signal, when the quote page loses a statistic, its 52-week bounds or its headline publishers, when the futures API returns no priced instrument, or when a screener view, the quote page or the futures API is redirected.
- `npm run test:live` launches the app in Electron through Playwright (starting the dev server itself, or driving a packaged build named by `ELECTRON_EXE`), walks every route twice with live data and times what a user feels. It needs a display (on Linux without one, run it under `xvfb-run -a`) and, without `ELECTRON_EXE`, the Electron binary (see *Run locally*). In that dev mode it runs Vite with Node itself on `127.0.0.1:5174` and stops it when the run ends, even one that failed; it refuses to start while something already answers there (stop `npm run dev` first), and fails at once, with Vite's own message, when its server exits before answering. It exits 1 and lists every failed check: renderer isolation, a research viewer that reaches Node or is outside the private research session (or no viewer to probe), the bridge surface, the TradingView sandbox, the CSP of a packaged build, page errors from the app, CSP violations (or violations it could not read), refused requests, Backup → Copy, or a desk without live data (`LIVE_DATA_OPTIONAL=1` reports the last as warnings). Page errors from a third-party frame, such as TradingView's chart, and provider redirects the main process refused, such as Yahoo sending a chart request to a consent page, are listed as warnings. It presses Copy once, so the system clipboard ends up holding the settings export. Screenshots and `report.json` go to `artifacts/live/`.

CI has five workflows in `.github/workflows/`. `ci.yml` runs the tests, lint, the renderer build and the browser regressions on Linux for every pull request and every push to `master`. It runs the unit tests a second time with `TZ=America/New_York` and `LANG=de_DE.UTF-8`, after checking that Node really resolved that zone and locale (an `LC_ALL` would override `LANG`), and the browser regressions a second time against `vite preview` of the production build on `127.0.0.1:4174`. `native-core.yml` runs the C++ parity suites on Ubuntu and Windows, plus a sanitizer build, for pushes to `master` and pull requests that touch the core or the code it mirrors. `windows-installer.yml` runs the tests, lint and browser regressions on Windows and builds an unsigned NSIS installer, for pull requests and pushes to `master`; it then runs that one file the way a user would (silently), checks that the app and its Start menu and desktop shortcuts are there, and starts the installed app, which must open its window within 60 seconds. `linux-packages.yml` builds the `.deb` and the AppImage for pull requests and pushes to `master`, checks what they contain, installs the `.deb` with apt on Ubuntu 24.04 and starts the installed app, which must open its window within 60 seconds. `release.yml` turns a `v*` tag, or **Run workflow** on `master` with the `package.json` version (the publish job then creates the tag), into a GitHub Release: a small job checks the tag against the version in `package.json` while `ci.yml` and `native-core.yml` run as reusable workflows with the release workflow's read-only token and no secrets; only after all three have passed on the tagged commit are the Windows installer and, through `linux-packages.yml`, the Linux packages built, with read-only tokens, and a separate publish job, the only one with write access, creates the release with every file and their SHA-256 sums. Dependabot proposes npm and GitHub Actions updates weekly.

`npm run build` also invokes electron-builder to create a platform installer. Native packaging requires the target platform's build dependencies; the renderer build alone does not verify an installer.

## Using Antigravity

Google Antigravity reads this repository's agent setup on its own: `AGENTS.md` on every turn, the three rules in `.agents/rules/` when the agent works on their files (the C++ mirror, the Electron security surface, the CI workflows), and the five skills in `.agents/skills/` when a task matches them.

1. Pull the latest `master` and open the repository's root folder (the one with `package.json`) as the workspace, or add it to a project in the Antigravity app. Antigravity looks for these files in the open folder and its parent folders up to the repository root, not in subfolders.
2. Check that it found them. In the Antigravity CLI (`agy`), `/context` lists the loaded rule files and how many tokens the rules and skills use; after a `git pull` in a session that is already running, `/skills reload` (or a new conversation) picks up the skills. In the IDE, the skills (`run-app`, `verify-changes`, `fix-finviz-parsing`, `build-linux-package`, `cut-release`) are under the Customizations menu.
3. Ask in plain words: "run the app", "verify my change", "the Overview shows no rows, fix the Finviz parsing", "build the Linux package". In the Antigravity app and CLI a skill also runs as a slash command, such as `/run-app`.
4. To be asked less often, allow the safe commands for this project. In the CLI, `/permissions` opens the Permissions Manager; under the Project scope add `command(npm test)`, `command(npm run verify)` and `command(npm run lint)`. In the app, a project's permissions are under Settings → Projects. Leave `npm start` and anything with `sudo` to ask.

## Source limits

Public providers can be unavailable, delayed, rate limited, or change their response schemas. Network requests have bounded timeouts (Settings → Data & sources → Request timeout, 12 s by default), and failures are shown in the interface in the provider's words: its HTTP status, Yahoo's own explanation, or the network error. Live prices with exchange entitlements require an authorized feed or broker connection; Finviz's built-in futures delay cannot be removed by faster polling.
## Release history

### v2.2.0

A security and data-integrity pass over every desk, and installable Linux packages. The changes are listed in [CHANGELOG.md](CHANGELOG.md); the review behind them is in [docs/upgrade-scan-2026-10-31.md](docs/upgrade-scan-2026-10-31.md).

* **Linux packages.** Each release now carries a `.deb` for Ubuntu and Debian and an AppImage for other distributions, next to the Windows installer (see *Install*). The `.deb` adds **DDS response** to the app menu and, on Ubuntu 24.04, the AppArmor profile Chromium's sandbox needs. A new CI workflow builds both on every pull request, installs the `.deb` on Ubuntu 24.04 and opens the installed app.
* **`npm start` stops cleanly.** Vite and Electron start and stop together: Ctrl+C, closing the terminal, an editor's Stop button or quitting the app no longer leaves Vite holding port 5174, which made the next `npm start` fail.
* **Technical alerts fire.** They required a source that states a zero delay, and Yahoo's chart endpoint never states one. An alert now needs a positive price, at least 15 daily closes and a quote at most five minutes old (one minute ahead is tolerated as clock skew), so alerts come only during the regular session and in the five minutes after its last trade. The Overview's scans raise them: for alerts through the session, keep the Overview open and set Settings → Scanner → Refresh interval, which is Off by default. A condition alerts once when it turns true (one alert per name and refresh: the first the alert settings allow); Minimum score gates only Bullish alerts, because a breakout, a fresh one-month closing high, has no dip to score and scores 50 or less in practice, so the default minimum of 60 would hide every one; a burst shows at most three toasts plus "+N more alerts", and at most one alert sound plays every two seconds.
* **TradingView sandboxed.** Its loader script no longer runs next to the desktop bridge: the chart is TradingView's own page in a sandboxed iframe, links inside it do nothing, and the Content Security Policy allows scripts from the app only.
* **Research viewers locked down.** Embedded viewers start only on the stock page's five research sites (Finviz, Chartmill, StockCharts, Fidelity, Yahoo Finance), and the sites in them can move only to HTTPS pages. They share a private in-memory session, so a Fidelity sign-in lasts until the app quits; a link in one opens in the system browser only right after a click, key press or tap in it, and their media plays sound only after a click or key press, so an ad cannot start playing sound by itself. No site the app shows is given a TLS client certificate from the computer's certificate store.
* **Settings that stick.** Data & sources holds two live preferences, Chart cache and Request timeout, which now survive restarts, imports and backups. Number fields apply when you leave them or press Enter, imports are checked against the choices the desk offers, and the desktop app's own page may now write to the clipboard (the one permission the app grants), which Backup → Copy needs there. Seizure Mode left the header's theme list: it starts from Settings → Appearance, behind a photosensitivity warning.
* **Overview.** The RelVol column is gone (no source the Overview scan uses supplies an average volume); Excluded sectors narrow Any Sector scans only, so a picked sector is scanned in full; the RSI column reads Simple RSI, because it is not the Wilder RSI(14) Finviz shows; the table shows 100 rows at a time; a row's score breakdown shows when its Yahoo chart was retrieved, next to the quote time; ratings are coloured by verdict on every desk; and a Yahoo outage or a Finviz layout change is reported in words, with the scan run again on the next visit.
* **Discovery applies unusual volume.** Finviz ignored it as a filter, so the desk listed volatile stocks by volume whether or not their volume was unusual; it is now sent as the signal Finviz applies.
* **Stock page and futures.** The 52-week strip is back and names its source; Finviz and Yahoo sections load on their own; headlines name their publisher. A futures sparkline whose samples end away from the quote is hidden with a note.
* **Quiet in the background.** Auto-refresh pauses while the window is hidden, except the Overview scan while an alert type is enabled.
* **Keyboard, screen readers and high contrast.** A desk you switch to opens at the top of the page with focus on its heading, also when you leave a desk that failed; opening the alert history moves focus into it, and closing it returns focus to the Alert history button; Tab skips the TradingView frame until the chart has loaded; and under Windows High Contrast, selected options and rows, pressed buttons and the current desk's navigation link take the system's selection colours.
* **Builds and CI.** Electron 45.2.1; electron-builder 26.18.1, which fixes the AppImage launcher flaw and retries the Windows folder rename behind the old 26.8.1 pin; a Linux CI workflow on every pull request, which also repeats the unit tests in New York time with a German locale and runs the browser regressions on the production build; a tag is released only after CI and the native parity suites pass on it; ESLint now checks every JavaScript file, the Electron main process and preload included; Dependabot.

Verification: `npm test` 334/334 (also with `TZ=America/New_York` and `LANG=de_DE.UTF-8` in CI), `npx eslint --max-warnings 0 .` clean, `npm run build:renderer`, `ctest` 7/7 in CI (six parity suites, with their case counts in [native/README.md](native/README.md), and the locale regression), `npm run test:ui` passing against both the dev server and the production preview on Linux, `npm run test:finviz` 9/9 live checks, and `npm run test:live` passing with live data on every desk against Electron 45.2.1 in dev mode on Linux and against the installed 2.2.0 `.deb` on Ubuntu 24.04, where the packaged build's Content Security Policy is in force. CI builds and inspects the unsigned Windows installer but does not install or launch it. Not yet tried in a running app: the app on Windows, and the research viewers' link gate and autoplay rule (the CHANGELOG's *Not in this release* says how to check them).

### v2.1.0 — Response

Same desks, same data rules, measured to be fast.

* **Finviz screener repaired.** Finviz changed its grid again on 2026-10-21 (short header labels, sort indicators); every screener desk showed nothing. The parser now binds headers by their accessible name and a live smoke test (`npm run test:finviz`) checks all seven views plus the futures API in seconds.
* **Overview scan streams.** Pages arrive four at a time and are shown in order as they land; scoring starts on the first rows with eight Yahoo requests in flight. At depth 100 the first rows and first score appear 0.9 s after a reload and the whole table is scored in 3.3 s. The scan keeps running when you leave the page; coming back shows it instantly (Settings → Scanner → *Reuse a scan for*, default 90 s), every row with its original retrieval time.
* **Instant route switches.** The desks no longer suspend on first visit (React 19's fallback throttle cost exactly 300 ms per cold switch); the stock page's charting chunk is warmed during idle time. Measured cold mount: 0 ms on every route; Futures data in ~90 ms, ETF rankings ~240 ms (three pages in parallel), Oil Watch ~160 ms.
* **Settings that now act:** *Chart cache* is honoured by scoring, the stock page and Oil Watch (reused quotes keep their retrieval time); *Request timeout* is applied by the desktop process immediately.
* **Hardened desktop shell.** Sandboxed, context-isolated renderer with a one-function bridge; provider allowlist on every request the renderer can make; navigation lock; guest viewers without Node; all permissions denied; a Content Security Policy in production builds; Electron 45. Details under *Security* below.
* **CI on master and tagged releases.** Both workflows run on pushes to `master`; pushing a `v*` tag builds, checks and publishes the installer as a GitHub Release.

Verification: `npm test` 112/112, `npx eslint .` clean, `vite build`, `npm run test:finviz` 8/8 live views, `npm run test:live` 0 page errors with no provider errors at depth 100 and 500.

### v2.0.0 — Pierce/27

The layout is the same; the style is new, every setting is deliberate, and the C++ core now covers far more than scoring.

* **Pierce/27 design system** (`src/styles/tokens.css`, contract in `docs/design/pierce27-brief.md`):
  * Every hue sits on a 27° grid in OKLCH — H(k) = 27·k mod 360. Because 27·20 ≡ 180, the complement of grid hue k is grid hue k + 20, so each colour pair is two multiples of 27 placed exactly opposite: magenta ↔ green (primary), cyan ↔ red (secondary), violet ↔ yellow, amber ↔ blue. Up/down, selected/unselected and action/context are drawn with these complements rather than with shades of one colour.
  * Tints, shades and washes are not hand-picked: lightness, chroma and alpha are multiplied by 0.73, 0.46 and 0.27. Durations follow the same scale (270 ms, 540 ms, a 2.7 s pulse on live indicators). Radii are 9 / 6 / 13 px.
  * Black-ink ground, hairline borders, a 2 % sheen on every panel, soft 27 px glows scaled by a user-set intensity, and one long ease-out curve. No new web fonts; the app renders identically offline.
  * The previous themes (Modern, Alien Fractal, Seizure Mode) remain selectable; all pages consume role tokens only.
* **Settings desk** (`/settings`): one versioned document (`dipAnalyzerSettingsV2`, migrated once from the old keys) with a sticky section index and per-section reset — Appearance (theme cards with live complement swatches, density, motion, glow), Scanner (excluded sectors, refresh interval, scan depth, default rating filter, default sort), Futures (default market group, default timeframe, delay notice), Alerts (sound, volume, which alert types fire, minimum score, history limit), Data & sources (read-only facts: chart response caching disabled, 12 s request timeout, Finviz 1 min / 20 min delays, Yahoo delay as reported), Backup (export / import / reset) and About. Every control is keyboard-reachable with a visible focus ring; the Dashboard, Futures desk and alert system read their defaults from it.
* **Futures desk** ships in this version with the data-integrity rules of v1.3 unchanged: no simulated quotes, no invented headlines, retrieval time and source quote time always shown separately, unavailable shown as unavailable.
* **Native C++ core** (`native/`, C++20, MSVC `/W4 /WX` and GCC `-Wall -Wextra -Werror -pedantic`), each module checked against the JavaScript reference by a deterministic parity suite run under CTest on Windows and Linux:
  * `dip_analysis` — recovery score, EMA/RSI, factors, verdicts, trend flags (528 cases)
  * `dip_format` — compact/percent/price formatting incl. en-US `toLocaleString` semantics (3 192 cases)
  * `dip_jsonlite` + `dip_futures` — strict RFC 8259 JSON parser and the Finviz futures payload validation, grouping and snapshot rules (577 cases)
  * `dip_marketdata` — Yahoo chart points, previous-close selection across exchange days via `std::chrono` time zones, day change, alert eligibility (13 481 cases)
  * `dip_oilnews` — headline/source split and high-impact classification with de-escalation suppression (3 853 cases)
  * `dip_palette` — the Pierce/27 palette as a generated `constexpr` header (`scripts/gen-native-palette.mjs`), with a byte-for-byte drift check (1 008 cases)
  * Still JavaScript by design: DOM/RSS parsing, networking, the Electron shell and the React UI. A native (Qt) window is **not** part of this release.
* **Fixed:** the native parity verifier failed on Windows because the driver's text-mode stdout ends lines with CRLF; the saved Finviz screener page is now a fixture under `tests/fixtures/`; committed build and lint logs were removed.

Verification: `npm test` 67/67, `npx eslint .` clean, `vite build`, `ctest` 6/6 parity suites, `scripts/verify-ui.mjs` and `scripts/verify-alerts.mjs` pass; `scripts/screenshot-routes.mjs` captures every route.
