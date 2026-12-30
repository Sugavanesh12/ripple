# Ripple

A change meant for one screen can show up somewhere else. In the demo, a change to shared fare logic raises the total on screens the author did not intend to change.

**Ripple finds changes. You decide whether they’re correct.**

The Angular adapter is a source-based prototype. The repository includes a booking configuration and a second small catalog fixture.

## Try the demo

The [Ripple homepage](https://sugavanesh12.github.io/ripple/) and [local version](#quick-start) show how a shared fare change adds £10 to a booking. The story uses a saved comparison of the Angular demo. Choose **Trace the £10 change**, then expand the shared file or select a screen to see its captured totals. The illustrated ticket summarises the trip. The before and after crops come from the actual comparison. The homepage works without GitHub API access.

Choose **Full report** to open the [explicit sample report](https://sugavanesh12.github.io/ripple/?report=replay/report.json) and expand the card for `/booking/step-4`. The bundled example shows **Total due** rising from **£120 to £130**. Steps 2 and 3 were declared intended in that example, so Ripple flags the changes on steps 1 and 4 for review.

For a real pull request, [PR #16](https://github.com/Sugavanesh12/ripple/pull/16) changed “Total due” to “Total due today” on step 4. The [PR comment](https://github.com/Sugavanesh12/ripple/pull/16#issuecomment-7943292028) reported **1/1 affected route checked, 2 intended changes and 0 possible side effects**. Its [direct report](https://sugavanesh12.github.io/ripple/?report=reports/pr-16/report.json) shows the saved comparison while retained.

Direct PR reports carry the PR number and a **Saved snapshot** label. Use Developer view to check freshness. A **No affected screens** verdict means no screen checks ran. **All clear** requires at least one affected screen, complete coverage and no possible side effects. Intended changes still need review.

## What Developer view opens

Choose **Developer view** (`?view=developer`) for the existing report Overview. Direct `?report=…` links always open the requested report, even if the URL also contains the developer option. Click **Ripple** in the report header to return to the story.

The developer view checks the newest open pull request from this repository targeting `main`. It opens a published report only when it matches the current base and head commits, PR description, and latest successful replay attempt. If the newest PR is waiting for evidence, the Overview says so. It also explains when there is no qualifying PR, the latest replay failed, or current evidence could not be verified.

After verifying the report and every referenced image and grouping duplicate evidence, the Overview rechecks which PR qualifies and the selected PR details. It then checks the latest workflow listing against the individual replay ID, attempt and status. A changed or unavailable result keeps the verified badge and evidence off the Overview. When it shows evidence, the images are made from the bytes that passed the checksum check. Older retained reports can still open through an explicit link. The sample is available as an explicit choice.

A push to `main` alone can leave a PR waiting for current evidence. **Open PR** is a manual recovery link. Update the PR branch to include the current base when it is behind. Editing the description while preserving intent can trigger a replay, but PR #9 reused an older analyzer after an edit. GitHub's **Re-run jobs** reuses the original event. The report compares the PR head with its merge base, so bring the PR branch up to date to test the PR together with newer changes from `main`. After looking up existing comments, the publisher rechecks the PR and confirms the source is still the latest completed replay attempt before posting a verdict. An existing comment or explicit link may still show historical evidence. [GitHub PR events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request) · [GitHub rerun behavior](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)

The label **verified at load** reflects GitHub's responses during those final checks. The API reads, the browser render and a GitHub comment write happen separately. GitHub can reflect updates late. A new PR, base change or retry can still arrive after the relevant API read and before display or publication. These checks cannot guarantee atomic freshness. Reload the Overview to check again.

The Overview checks the target branch tip as well as the base reported by the PR. A lagging PR base can otherwise make old evidence look current.

## How it works

1. **Find the screens to check.** Ripple follows changed Angular files to the screens that use them. If it cannot establish the route impact, it checks all known routes.
2. **Replay the same steps before and after.** Playwright runs the booking flows on both builds. Ripple compares screenshots, API requests, console errors, and accessibility findings.
3. **Show what needs review.** Add one standalone line such as `ripple-intent: /booking/step-4` to the PR description. Changes on that route are marked intended and stay visible. Differences elsewhere are flagged as possible side effects. Without a valid intent, every observed difference goes to review. **Check incomplete** means part of the comparison could not finish.

For qualifying demo PRs, the comment links to the browser report after deployment. If Pages returns HTTP 503 or times out while Ripple copies an existing report, screenshot or index, Ripple retries that file after one second and again after two seconds. If it still cannot fetch the file, publication stops and the previous site stays online. Use the report artifact linked from the PR comment in that case.

The public demo uses mock data and keeps reports for the latest 20 published PRs. Anyone can view published reports and screenshots. Use access-controlled hosting for private screens or code.

## Quick start

Install Git and Node.js 24.16.0, the version used in CI. Clone the repository and run the setup commands from its root.

```sh
git clone https://github.com/Sugavanesh12/ripple.git
cd ripple
npm ci
npx playwright install chromium
npm run report -- --host 127.0.0.1 --port 4221
```

Open the [local story](http://127.0.0.1:4221/) for the saved booking example. Use [Developer view](http://127.0.0.1:4221/?view=developer) to check current PR evidence. A local checkout without a freshly published report can show a waiting state. Use [Open the sample report](http://127.0.0.1:4221/?report=replay/report.json) for the bundled example. To load a downloaded report, extract the ZIP and select its folder using **Open report**.

| Command | What it does |
| --- | --- |
| `npm run demo` | Starts the booking wizard. |
| `npm run lint` and `npm test` | Run the lint and unit checks. |
| `npm run test:report` | Tests the homepage and report on desktop and mobile viewports. |
| `npm run benchmark` | Runs the frozen cases and writes a results table and reports under `test-results/benchmark/`. |

## Compare two commits

Run from a trusted checkout with the adapter changes. The local command resolves both refs to exact commits. The first example compares a feature branch to the tip of main. The second forces all known routes even when both revisions are identical.

```sh
npm run ripple -- --base origin/main --head HEAD --intent /booking/step-4
npm run ripple -- --base HEAD --head HEAD --all
```

Use one optional `--intent` route. A local check exits 0 for a completed comparison, including findings, and 2 on an incomplete check or tooling failure. Open the printed report's parent directory in the Overview and keep `report.json` beside `assets/`. An ordinary comparison of identical revisions can select zero routes. Use `--all` for an actual capture control. The older two-step booking commands remain available.

## Adapt an Angular app

1. Start with a trusted npm workspace that has Git history, a lockfile and an Angular CLI application producing a static browser directory with `index.html`. Both commits must build with `npm ci --ignore-scripts`. Install Ripple's locked dependencies and Chromium in its own checkout.
2. Copy the example configuration and journey module to the target application's repository root. Set `project` to the Angular project name and `output` to its relative browser directory. List every concrete screen path in `routes`. Set `journeys` to a trusted JavaScript or Node-compatible TypeScript module inside that checkout. [Example config](examples/catalog/ripple.json) and [example journeys](examples/catalog/journeys.mjs)
3. Export `prepare(page)` to fix time and stub network data. Export `flows` keyed by route. Reuse navigation and interaction functions from selected Playwright tests and adapt them to `run(page, checkpoint)`. Declare each named checkpoint and capture the configured screen before leaving it. Ripple adds a final checkpoint. Missing flows, failed steps and journeys that capture only other screens leave coverage incomplete. Ripple does not discover test suites automatically.
4. In the target repository, run the following command, replacing the relative Ripple location and route as needed. `--config` defaults to `ripple.json`. Use `npm run test:catalog` from Ripple's root to reproduce the small two-screen experiment with temporary Git history and the existing locked workspace dependencies.

```sh
node ../ripple/packages/cli/src/check.ts --config ripple.json --base HEAD~1 --head HEAD --intent /catalog
```

The adapter handles Angular static output, fixed paths and one configured project per comparison. Apps with authentication, server rendering, parameterized routes or external services need additional preparation. The tracer combines discovered and configured routes and falls back to all known routes on uncertainty. An incomplete inventory can leave unseen screens outside that fallback.

## PR checks and trust

The read-only replay checks out the PR base and verifies the fetched PR head SHA. It compares the exact merge base against that head. Its job summary lists route coverage, outside-intent and intended counts, and the report artifact includes available screenshots. Changes and interrupted journeys are informational. Tooling failures can fail the job. The introducing PR uses the analyzer already on its base, so the new configuration takes effect once available on the base branch.

Treat the configuration, journey code and dependencies in the checkout that invokes Ripple as trusted. A comparison executes application build code from both revisions. Run unfamiliar changes on an isolated disposable runner without credentials or confidential files. The build environment filters inherited variables, which cannot sandbox arbitrary code. The replay uses read-only repository access and disables persisted checkout credentials. The separate comment publisher identifies the run and attempt, and public Pages publication is restricted to the booking demo. Screenshots, request bodies and console output can contain sensitive information. Use only mock data here.

## What the catalog exercise showed

The second Angular app has a catalog and a basket. Run `npm run test:catalog` to build the fixture, create isolated Git revisions and run the four checks. Automated setup took 32.04 seconds on the verification machine. Angular compilation passed all four cases in 1.49 to 1.83 seconds each. Ripple took 92.76 to 99.73 seconds per case including dependency installation, builds and replay.

Identical builds produced zero differences. A catalog title edit affected only the intended screen. A shared price edit from 12 to 15 also changed the basket, which Ripple flagged. When the checkout action disappeared, Ripple kept the subtotal and failure screenshots and marked the comparison incomplete.

The fixture had no existing browser suite. Compilation alone missed the shared regression. Ripple caught that one regression and raised zero false alarms on the two controls. These timings exclude writing the adapter. [Measurements and limitations](docs/EVIDENCE.md#catalog-and-release-verification)

## Benchmark and limits

The benchmark uses **15 planted regressions and four safe controls** in the mock booking app. The two original runs each caught **12 of 15** and flagged one safe control. The after-fix run also caught **12 of 15**, with one completed miss, two incomplete bugs, and zero false alarms. Three safe controls passed. The fourth timed out and passed a separate retry. The results table preserves both outcomes. [Results and case-by-case notes](benchmark/RESULTS.md) · [Frozen expectations](benchmark/expectations.json)

Ripple sees what the recorded flows exercise. The benchmark missed a reset bug behind an unclicked button. Two other cases interrupted the flow before their evidence could be paired. These measurements apply to this demo and its flows. [Benchmark setup](benchmark/README.md)

A later verification completed all 19 cases in 584.42 seconds. Ripple caught 12 bugs, missed B11, and left B06 and B12 incomplete. All four controls were clean. The historical runs and C04 retry remain in the original results. The [homepage verification](docs/EVIDENCE.md#december-26-storytelling-homepage) repeated these outcomes in 614.94 seconds. [Verification notes](docs/EVIDENCE.md) and [demo script](docs/DEMO.md)

## How Codex was used

Codex helped plan and implement Ripple, write benchmark patches, and run checks. The evidence log records the work, user decisions and corrections, and observed results. It also records gaps where model or effort details could not be verified. [Codex evidence log](docs/EVIDENCE.md)
