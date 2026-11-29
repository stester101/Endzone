# Endzone browser — development record

Last updated: 2026-11-29. Working copy: `C:\Users\stest\Repos\Endzone-browser` (fresh clone of github.com/stester101/Endzone).
- Development branch: **`browser/dev`**, local only and **not pushed**.
- No APK built. `friends-edition` untouched. The original local repo `C:\Users\stest\Repos\Endzone` was not modified.

## 0. Status
| Commit | Change |
|---|---|
| `b886dd5` | Branch from `redesign/premium-2` plus the cherry-picked browser spread commit (`17f7bd5`). Resolved a trivial CSS conflict. |
| `ff17ece` | Removed sweat mode: JS, button, tour step, CSS, and the check-app assertion. The action bar, share slip, tour and export/merge import are kept. Android `keepAwake` bridge code is left in Java, unused. |
| `cdf4dfb` | Settlement fix (see the decisions below). Adds `outcome()`, `returnInfo()` and `effectiveReturn()` in markets.js, and postponed and cancelled flags in espn.js. `returnOf` now uses the void-adjusted return. New test `scripts/check-settlement.cjs`. |
| `d0cabf3` | Single-bet return is calculated from stake × odds. A typed bookmaker return overrides it and shows a hint if it differs by more than 1%. Duplicate legs are blocked on save. |
| `3af224f` | Betslip and data safety (details below). |
| `d238128` | UX pass (details below). |
| `18d08fc` | Desktop split view: at 1024 px or wider, open bets stay in the right column beside Games and Live. The hover glow uses theme colours. |

**`3af224f` in detail**
- **Betslip:**
  - The bet-structure dropdown is replaced by a sliding Accumulator / System switch (UX library: sliding segmented control). System is disabled with fewer than 2 legs.
  - Fold sizes are tap chips showing the bet count, with a dynamic hint (the hard-coded "7 selections" text is gone).
  - One-tap stake chips: £1, £2, £5, £10, £20 and the last used stake.
  - A warning when a slip includes a finished game.
- **Bet cards:**
  - An amber prompt when a void leg can't be priced automatically (no odds per leg), with Edit return.
  - A "No ESPN record — Mark void" one-tap for player legs on finished games.
- **Delete:** the button becomes its own confirm ("Tap again to delete", reverts after 3 s), and Undo now covers up to 20 deletes.
- **Data:**
  - Load keeps every readable bet. Unreadable bets go to `endzone-quarantine-<ts>` instead of wiping all bets.
  - Every bet gets a stable `id`, including new and duplicated bets.
  - Rolling backups in `endzone-backups`: daily, plus one before each import, last 5 kept.
  - Import validates each leg, merges by `id`, reports skipped bets, and refuses a file with nothing valid.
- **Desktop (`desktop.css`, by Agent B):**
  - Left nav rail.
  - Games grid with 2 columns at 1024 px, 3 at 1280 px and 4 at 1600 px.
  - Bets in 2 columns, and the betslip as an inline right panel.
  - Phone layout unchanged.
- **New `ux.css`:** Sprig tokens, smooth/spring curves, reduced-motion respected.

**Android parity:** `MainActivity` now inlines `ux.css` and `desktop.css` the same way as `sprig.css`. This is untested because no APK has been built.

**`d238128` UX pass** (from Agent C's walkthrough; desktop and theme CSS by Agent D)
- **Header:**
  - Settings gear added. Export and Import were previously unreachable.
  - Visible light/night button.
- **Navigation:** the tabs could lock if a page animation never finished. They now unlock after 0.5 s.
- **Slip:**
  - Confirm is sticky and shows the return ("Confirm bet · returns £12.50").
  - The three add buttons are one row: + Selection / + Each team / + Copy bet.
  - The slip opens automatically on desktop when you add a leg.
  - A "Remove" button for finished-game legs.
  - Stake chips sit on their own full-width row.
  - Leg Edit and × buttons are 36 px.
- **Builder:**
  - Opens on the game you last touched, or straight from a game card via "+ Spread, player or other bet".
  - Team buttons show team names (bug: they showed records).
  - Market chips: Win, Spread, Anytime TD, Rush, Rec and Pass yds, 20+ pts. The full list stays in a select.
  - Team tap buttons replace the dropdown.
  - Spread line chips centred on the ESPN/DraftKings line, which is auto-selected (decision: prefill spread lines only, not odds). Switching team flips the sign.
  - Player target chips (Anytime/2+/3+, yardage and reception milestones).
- **Settlement wording:** a push shows "Push · void (odds 1.0)".
- **CSS (Agent D):**
  - Bets in 3 columns at 1280 px, and the sort strip as one compact row.
  - Fixed expanded bet cards overlapping the next card.
  - Live tab in 2 columns.
  - Light-theme status chips use the theme tokens.
  - The stake label no longer overlaps its input on mobile.
- **Taps for a spread leg:** about 13 taps and 9 keystrokes before; 5 taps and no typing now (measured).

**UX backlog completed** (2026-11-29; the desktop CSS for this round is by Agent E)
- **Filters, Sort and Settings** are a 360 px popover on desktop instead of a full-screen sheet. Phone is unchanged.
- **Sort:**
  - One vocabulary: Win %, Needs, Return, Stake, Legs, Name, Newest.
  - The active chip shows ↑ or ↓, and tapping it again reverses the order (1 tap instead of 3).
  - The header strip says "Name" instead of "Bet".
- **Box score** is a 440 px right-side drawer on desktop, so the games grid stays visible.
- **Stats:**
  - 2-column chart grid at 1366 px.
  - Games you have bets on come first. Per-game linked bets already existed.
- **Player picker:** chips for the 8 likely players for the chosen market and team (QB for passing; RB/QB for rushing; WR/TE/RB for receiving; RB/WR/TE/QB for TDs). Anytime TD leg: 6 taps and no typing, previously 14+.
- **Bet cards:** the return shows ⚠ when a void leg can't be priced automatically.

**Known minor issues:**
- The popover can overlap the header's Filter and Sort buttons while it is open.
- Player chip ranking uses roster order when ESPN has no stats yet.
- In a hidden browser pane, CSS animations don't run, so the drawer measures off-screen. It is fine when the pane is visible (Agent E verified this).

## Deployment (2026-11-29, approved by Simon)
- **Live:** https://stester101.github.io/Endzone/ (public). The site serves `app/src/main/assets` only.
- **Branch:** `browser/dev` was pushed to origin. `main` and `friends-edition` are untouched, and no APK was built: `android.yml` runs only on `main` and `redesign/**`.
- **Workflow:** `.github/workflows/pages.yml`. Each push to `browser/dev` runs `check-app`, `check-settlement` and `check-markets`, then deploys. It uses configure-pages v6, upload-pages-artifact v5 and deploy-pages v5. The first attempt failed on older action versions.
- **Repo settings changed:**
  - Pages enabled with build type "workflow".
  - Deployment branch policy `browser/dev` added to the `github-pages` environment.
- **Verified:**
  - All assets return 200.
  - The live page loads 16 ESPN games with no console errors.
- Bets are stored per browser (localStorage). To move bets in, use Settings → Export on the device that has them, then Import on the site.

**Next:** Android parity review and the APK build, when authorised.

Labels: **[V]** verified in code or by running it · **[H]** historical requirement from the handover · **[P]** proposed.

## 1. Repository state [V]
| Ref | Head | Notes |
|---|---|---|
| `origin/main` | `17f7bd5` (2026-11-15) "Add spread betting to browser version" | Matches the handover head. |
| `origin/redesign/premium-2` | `7ede856` (2026-11-15) | 18 commits not on main: night theme, premium.js, sweat mode, share slip, tour, export/merge import, sprig.css. **It does not include `17f7bd5`.** Merge-base `43b081e`. |
| `origin/friends-edition` | `2ec22c7` | Do not touch. |
| Local `C:\Users\stest\Repos\Endzone` | branch `overnight/t3-endzone` = `7ede856`; worktree `_t1wt` on `overnight/t1-bug-hunter` (12 unpushed commits: sweat mode, refresh carry-over fix) | Left alone. Local `main` is one commit behind origin. |

## 2. Stack [V]
- A single-page app in `app/src/main/assets/`: `index.html` (200 KB of inline JS and CSS), `markets.js` (market definitions, progress, settlement, system folds), `espn.js` (ESPN adapter), `stats.js`, `lucide.min.js`. No build step and no framework.
- Android is a thin WebView wrapper (`MainActivity.java`). The browser and the APK share the same files.
- Browser run: serve `app/src/main/assets` statically (for example `npx http-server app/src/main/assets -p 8137 -c-1`). Verified working on 2026-11-29 with week 12 live data, and no console errors.
- Tests: `node scripts/check-*.cjs`. All 7 passed on main on 2026-11-29. There is no spread settlement test.
- CI: `.github/workflows/android.yml` builds an APK and publishes a release on every push to `main`. **A push to main ships an APK**, so browser work stays on a branch.

## 3. Persistence and feed [V]
- localStorage keys:
  - `endzone-v1` = {bets, draft, prefs, settings, draftName, nameEdited, slipConfig, gameData}.
  - `endzone-backup-before-v2` (a one-time copy).
  - `endzone-espn-cache` and `endzone-probability-history`.
- No schema version, no migrations, and no stable bet IDs (bets are identified by array index and name).
- ESPN feed: `site.api.espn.com/apis/site/v2/sports/football/nfl/` returns `Access-Control-Allow-Origin: *`, so **no proxy is needed**. Scores refresh every 30 s while the page is visible.
- The browser does not receive Android data. Moving bets requires export/import, and that exists only on premium-2.

## 4. Deployed preview [V]
`endzone-browser-preview…chatgpt.site` returns 401 (ChatGPT sign-in), so it could not be compared with the repo. Treat it as unverified.

## 5. Betslip flow as implemented [V]
- **Entry:**
  - Tap a team on a game card to add a moneyline leg.
  - In the slip, use **+ Team scoring markets** (a sheet with Market and Games dropdowns), **+ Existing bet selections**, or **+ Add selection** (the compose sheet for spread, combo and player legs).
  - JSON import fills the draft for review.
- **Structure:** a `<select>` (One accumulator / System) plus a Fold-size `<select>`. It is still a dropdown.
- **Odds:**
  - Single mode: a total-odds field. Potential return is **required**, and stake and odds are optional.
  - System mode: odds per leg and a stake per bet.
- **Save:** "Confirm bet" or "Create N bets" saves, clears the inputs and switches to Bets. The draft legs persist across a reload, but stake, odds and return do not.
- **Edit** works through editBet. **Delete** has no confirmation and a single-slot Undo.
- **Import:** JSON only; paste import is absent on main. The text is kept on error and is not cleared after a successful read until save.
- **Export:** premium-2 only.

## 6. Findings (ranked)
| # | Sev | Finding | Status |
|---|---|---|---|
| 1 | High | ✅ FIXED cdf4dfb — Spread push settles as **won**: `settle()` maps `void` to `won`, so at 27-20 a −7 leg is "won". This contradicts commit `17a23cc`. | [V] reproduced in node |
| 2 | High | Main and premium-2 have diverged. Browser spread support is on main only, and export, merge import and sweat mode are on premium-2 only. | [V] |
| 3 | High | premium-2 import has no validation or backup. The loader drops **all** bets if any leg is malformed, and the next save writes `[]`. | [P] by reading, unverified |
| 4 | Med | ✅ FIXED cdf4dfb — A moneyline tie stays `open` forever. Postponed games stay upcoming. A cancelled game reported as `post` may settle as 0-0 and lose. | Tie [V]; the rest by reading |
| 5 | Med | The return is a static stored number. Voiding a leg later does not recalculate it, and projected and settled returns are not separated. | by reading |
| 6 | Med | saveDraft has no duplicate-leg or same-game conflict check (for example both teams to win). Finished games can be added. | by reading |
| 7 | Med | System-mode hint is hard-coded: "7 selections + 6-folds = 7 separate bets" shows with 1 selection, next to an empty fold-size list. | [V] in UI |
| 8 | Med | Desktop or Chromebook shows a phone-width column centred on a wide screen. | [V] at 1024 px |
| 9 | Low | Delete has no confirmation and a single Undo. No stable bet IDs, with name clashes. One stale backup. | by reading |
| 10 | Low | UI: three "add" buttons in the slip; "Stakeoptional" label spacing; truncated odds placeholder; `<select>` elements with no accessible label; draft stake/odds lost on reload; collapsed slip bar may cover the Live nav button. | [V] in UI (slip bar overlap unverified) |

## 7. Prioritised backlog [P]
Done items are marked ✅.
1. ✅ Browser branch. ✅ Spread and settlement regression tests.
2. ✅ Fixed settlement and void-adjusted returns. Still to do:
   - A UI prompt when a void leg can't be adjusted (no per-leg odds).
   - Show the settled return against the projected return on bet cards.
   - Handle a spread push inside a combo.
3. Betslip UX:
   - Segmented buttons for structure and fold size, with dynamic hint text (bug #7).
   - One "Add selection" entry with market chips.
   - ✅ Return from stake × odds.
   - Persist stake and odds in the draft.
   - ✅ Duplicate-leg block.
   - A warning when adding finished or stale fixtures (verified: a finished game can be added and settles immediately).
4. Data safety:
   - Stable bet IDs and `schemaVersion` with a migration.
   - A rolling backup before every import or migration.
   - Per-bet validation on load (quarantine bad bets, never wipe them all).
   - Confirm deletes and keep a multi-level Undo.
5. Export and merge import on the browser build (from premium-2), hardened.
6. Desktop layout: multi-column Games, with the slip as a side panel at ≥1024 px.
7. Accessibility labels, and a check of the slip bar overlap.
8. Games, Live and Stats parity review against Android.

## 8. Decisions (2026-11-29)
- **Base:** premium-2 features plus browser spread. Remove sweat mode, and keep import and export.
- **Settlement:** Simon said "fix all the logic relating to bets". The rules applied (engineering defaults, change on request):
  - A manual leg result always wins.
  - Spread push → void at 1.0.
  - Moneyline tie at final → void at 1.0.
  - ESPN `STATUS_CANCELED` or abandoned → void.
  - `STATUS_POSTPONED` → pending, and the game shows "Postponed" instead of a 0-0 final.
  - Missing data never settles a leg as lost.
  - The stored bet state stays `open/won/lost` for compatibility. A bet with every leg won or void counts as `won`, and its return is reduced to stake × the non-void odds.
  - If a leg is void but there are no per-leg odds (a total-odds accumulator), the stored return is kept and flagged `adjustable:false`. The UI prompt for this is still to do.
  - Player did-not-play still settles as lost (ESPN gives no reliable DNP signal). Change it manually.
- **Return entry:** auto-calculated, with an override.
- **Hosting:** GitHub Pages from a branch. The repo is public, so the site would be public. Not yet deployed.

## 9. Android parity log
- Any change to `markets.js` or `index.html` also changes the APK on its next build. No APK will be built until authorised.

## 10. Tests run
- 2026-11-29: `node scripts/check-*.cjs` on main ran 7 of 7 and all passed.
- Node reproduction of spread push and moneyline tie (finding 1 and 4).
- On `browser/dev`, 2026-11-29:
  - All 8 check scripts pass, including the new `check-settlement.cjs`.
  - Browser smoke test at localhost:8137 with live week 12 data:
    - No console errors, and sweat mode is absent.
    - Adding a leg with stake 10 and odds 5/2 auto-calculated £35.00.
    - A typed override of 40 showed the mismatch hint.
    - The saved bet persisted across a reload.
  - The test bet was then removed from local storage.

## 11. How to run
```
npx http-server app/src/main/assets -p 8137 -c-1
node scripts/check-settlement.cjs   # plus the other scripts/check-*.cjs
```

## Correction (2026-11-29, Simon's feedback)
Simon: the original UI (pills, indicators, colours, layout) was fine. Only the betting functions and flow needed fixing. The visual changes were a mistake and have been reverted in `07998c6`.
- **Removed:**
  - `desktop.css` (rail nav, grids, popovers, drawer) and `theme-fixes.css`.
  - The desktop split view, the extra theme button, the sort label renames, the add-button relabelling, and slip auto-open.
- **`ux.css`:** now layout-only. New controls use the app's own `.ez-chip` pills. Previously ux.css overrode `.ez-chip`, which changed the original status pills.
- **Kept (functional):**
  - Settlement fixes and void-adjusted returns.
  - Data safety (quarantine, IDs, backups, validated import).
  - Return auto-calculation.
  - Duplicate-leg block.
  - Finished-game warning and Remove.
  - Void and DNP prompts.
  - Tap-twice delete with multi-level undo.
  - Stake chips and the structure / fold pills.
  - Sticky Confirm.
  - Builder chips (market, team, line, player, target) and the ESPN spread line.
  - Stats ordering (your games first).
  - Settings gear: Export/Import were otherwise unreachable.
- **New betting flow:** each slip leg has a To win / Spread switch. Tapping Spread converts the leg and pre-selects the ESPN/DraftKings line, with ±1 line chips beside it. A spread is now 2 taps (team, Spread) from the game card. Tapping the team again removes it.
- **Shelved:** `design/betting-mockup.html` (rejected direction, kept for reference only).
- **Verified:** side-by-side against `ff17ece` at 1366 px (same layout), and all 8 checks pass.

## Player bets flow (2026-11-29)
- **`+ Player` on each slip leg:** opens the selection builder on that game and team, with Anytime TD pre-selected.
- **Player chips are ranked from ESPN's game summary:**
  - The team's passing, rushing and receiving leaders come first, matched to the market (QB for passing, RB for rushing, receivers for receiving).
  - Then in-game stats, then position.
  - Players listed Out, IR, suspended or PUP are hidden; doubtful and questionable players are labelled.
  - `espn.js detail()` now stores `g.leaders` and `g.injuries`.
- **Builder:** the "Requirement 1" header is hidden for single bets, and the chips are compact. Styling is still the app's own pills.
- **Measured:** an Anytime TD leg takes 5 taps (team, slip, + Player, player, Add) and no typing.

## Team markets flow (2026-11-29)
- **Team scoring markets sheet (the "each team" bulk route):**
  - The 23-option market dropdown is replaced by tap pills in groups: Points 10+ to 40+, Touchdowns 1+ to 4+, Rushing TD, Field goals, and Halves & quarters.
  - Games scope is pills too: 5pm, 5pm + late games, All games, Pick games. Pick games shows one pill per game with its kick-off.
  - The original selects are kept hidden as the source of state, so settlement and build logic are unchanged.
- **`+ Team` on each slip leg:** opens the builder for that game and team with the same grouped team-market pills. The builder's "Team" market pill lights up for any team market.
- **Look:** app pills only, compact size.
- **Verified in browser:** sheet with 2+ TDs, Pick games and one game gives 2 legs. Through + Team, TD 1+ adds a td1 leg. All 8 checks pass.

## Odds entry (2026-11-29)
- **Odds pill on each slip leg** (accumulator mode): tap "Add odds" and pick from 12 common fractional prices (1/2 to 5/2, including Evs), or type another in "Other".
  - A newly tapped leg opens its picker, and after you pick it jumps to the next leg without odds.
  - Leg odds multiply into the total and the return, using the existing `computedDraftOdds`.
  - Legs save `odds` (decimal) plus `oddsText` (as entered). That gives void-adjusted returns per-leg odds automatically.
- **Builder:** the same odds pills sit under the quoted-odds field.
- **Verified:** 2-leg acca at 5/6 and 6/4 with a £10 stake returns £45.83 (8 taps, no typing). All 8 checks pass.

## Editing saved bets (2026-11-29)
- **Bug fixed:** the editor pre-filled the old stored return, so changing the stake or odds still saved the old return. If the stored return equals stake × odds, the field now opens blank and auto-calculates ("Auto: £x, type to override"), with the same mismatch hint as the slip.
- **Stake pills:** £1, £2, £5, £10, £20.
- **Per-leg editing:**
  - Result pills: Auto, Won, Lost, Void (manual settlement).
  - An odds pill with the 12 common prices.
  - Spread line nudges of ±0.5 and ±1.
  - When every leg has odds, the total odds become their product (shown to 4 dp) and the return recalculates.
- **Placed date (`addedAt`):** now reset only when the selections themselves change (game, side or market). Results, odds and line corrections keep the original date, so the 7-day P&L stays right. Any leg change still re-settles the bet.
- **Verified:** a seeded £10 bet at odds 3 opened with "Auto: 30.00". £5 with legs at 10/11 and Evs auto-returns £19.09. Won and a -3.5 line saved correctly. All 8 checks pass.

## Live bet tracking (2026-11-29)
Audited against live games (NE@LAC, WSH@ARI, SEA@SF) using seeded test bets, which were removed afterwards.
- **Spread legs are named by team:** "LAC +3.5 spread" instead of "Home +3.5 spread".
- **Single-target legs say what they need,** instead of "0 / 1 targets met":
  - Spread: "Needs 3.5 more points to cover" with the margin (-3.5) as the value. When ahead: "Covering by X · provisional until full time". On the number: "Exactly on the line · would be a push now".
  - Points: "13 more pts needed" with the value 7/20.
- **Multi-target legs** (each half, every quarter) name the outstanding target, e.g. "1/2 met · 2nd half: not started", or the target that was missed.
- **Bet card summary** uses settlement outcomes: "1/3 won", "· 1 void", "Leg lost", "All won". This replaces "2 left".
- **Live feed:** already met the handover (TD/FG with scorer, QB and yards, and no redundant score-change text). No change.
