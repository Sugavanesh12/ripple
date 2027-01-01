# Ripple evidence log

Record observed results and feedback as work progresses. Use **planned** for checks or artifacts that do not exist yet.

| Date | Stage | Task | Model | Reasoning effort | Why | Result | Commit | What I corrected |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 | Post-merge verification | [Check Explore on main and Pages](#december-31-pr-22-on-main-and-pages) | gpt-6.3-astra | high | Check the release, coordinate three independent live reviews and compare public evidence with saved runs | All seven Explore examples worked from the homepage. All 214 indexed files matched their checksums. See the navigation caveat below. | `88ad1be` | Use the bare homepage for judges. Direct fragment navigation and a referral query did not reliably scroll to Explore. |
| 2026-12-31 | Homepage | [Explore Ripple](#december-31-explore-ripple) | gpt-6.3-astra | high | Integrate the approved design, coordinate parallel implementation and verify the examples against the saved evidence | 186 tests and four catalog scenarios passed on the final checks. Lint and both builds passed. Hosted verification is planned. | This commit on `codex/explore-ripple` | The developer asked to make the full feature set discoverable. Review separated the API run from the visual story. An axe failure led to using visible button text for accessible names. |
| 2026-12-30 | Post-merge verification | [Verify PR #20 on main and Pages](#december-30-pr-20-on-main-and-pages) | Unavailable | Unavailable | Check the public demo a judge can open and verify the review fixes against real reports | All 14 report views loaded. The 194 files in 11 published PR snapshots matched the index. Three independent reviewers checked the live site. | `1dbaf4f` | The old submission draft described the homepage as PR discovery. A separate local draft now leads with the interactive story. Existing PR comments retain their original wording. |
| 2026-12-30 | Review fixes | [Resolve the final demo review](#december-30-review-fixes) | Unavailable | Unavailable | Make coverage, saved evidence and the Angular PR workflow clear to a first-time reviewer | Verified the local production build against published PR data and checked mobile, keyboard and image navigation. | `codex/final-review-polish` | The user requested all review fixes before committing. Independent checks prompted a contrast fix, consistent job summaries and explicit handling of failed traces with no routes. |
| 2026-12-30 | Hackathon review | [Complete the catalog retry](#december-30-catalog-integration-follow-up) and [review the live demo](#december-30-live-hackathon-review) | Unavailable | Unavailable | Check what a judge can verify without setup | The unchanged catalog retry passed four scenarios. Five independent reviewers assessed the site. All 13 report views opened. | `c1b72e1` | Kept the original failed install evidence. Flagged zero-coverage wording, historical snapshot context and mobile overflow for follow-up. |
| 2026-12-29 | Post-merge verification | Check [PR #19](https://github.com/Sugavanesh12/ripple/pull/19) on main and verify retained reports | Unavailable | Unavailable | Check that the published demo and old report links still work after the retry fix | [Verification results](#december-29-publication-after-pr-19) include a successful Pages deployment and 175 matching file checksums across ten reports. | `c1b72e1` | The live run logged no retry. The 503 was injected locally. The archive still excludes PR #18. |
| 2026-12-28 | Report publication | Retry transient failures when staging retained Pages evidence | Unavailable | Unavailable | Preserve the new report and verified history through a temporary outage | [Local verification](#december-28-report-publication-retries) preserved ten reports and verified 175 files. Hosted verification is planned. | This commit | User approved these four files for a branch push and draft PR only. User requested an isolated branch and independent checks. A real read timeout during the 503 rehearsal prompted a shared retry limit for both failures. |
| 2026-12-28 | Post-merge verification | Verify PR #18, live homepage, Developer view and retained reports | Unavailable | Unavailable | Confirm the deployed story and preserve the limits of current and historical PR evidence | [Verification results](#december-28-merged-homepage-and-live-verification). Main deployment passed. PR #18 has an artifact only. | fc0bc56 | User requested independent hosted checks. Distinguished the earlier HTTP 503 from the later successful deployment. |
| 2026-12-26 | Storytelling homepage | Show the saved £10 regression and preserve report links | Unavailable | Unavailable | Explain the problem before opening technical evidence | Local checks passed. See [verification and limitations](#december-26-storytelling-homepage). | This commit | User kept the existing report as Developer view. Clarified the booking total, enlarged mobile crops and separated the saved sample from PR discovery. |
| 2026-12-20 | Local verification | Confirm adapter results, public sample and release evidence | gpt-6.3-astra | Unavailable | Verify saved results independently and preserve incomplete checks | Final catalog run and booking control passed. Hosted dynamic behavior remains planned. | Uncommitted | Repeated the catalog test after losing the earlier exit status. Kept the sample separate from deployment evidence. |
| 2026-12-22 | Changed-line release verification | Verify merged tracer and a fresh hosted report | gpt-6.2-sol | Unavailable | Confirm that Git hunks survive the public report pipeline | Merged main and the fresh PR #16 report passed local and hosted checks. | 4612cdf, demo 9b436ff | User requested post-merge checks and independent hosted verification. |
| 2026-12-22 | Changed-line evidence | Restore bounded Git hunks to new reports | gpt-6.2-sol | Unavailable | Show what actually changed beside route evidence | Local Action replay, artifact validation and desktop and mobile rendering passed. Hosted verification awaits a new run with the fix. | Uncommitted | User asked to preserve the main evidence update, use independent review, and show files before committing. |
| 2026-12-22 | Freshness verification | Pull and verify merged PR #14 | gpt-6.2-sol | Unavailable | Exercise the branch-tip guard on the deployed Overview | Merged and released. The live Overview withheld the older PR #13 verdict and offered recovery. | 9ca02d9 | User asked for independent plan review, local checks, and live Overview and comment evidence. |
| 2026-12-21 | Freshness fix review | Prepare the eight files on codex/verify-live-base for approval | Unavailable | Unavailable | Keep the target-branch check separate from the live demo | Eight tracked files identified. Commit, push and draft PR await approval. | Uncommitted | User requested a scan for private paths, secrets and generated output before publication. |
| 2026-12-21 | Merge and hosted check | Verify main, PR feedback and published evidence | Unavailable | Unavailable | Confirm the merged result on two screen sizes | PR #12 merged. PR #9 used stale tooling. PR #13 verified live, including 16 checksums. | 9dd5ed2, demo 22900d0 | User approved the PR #9 edit and a separate one-line draft from current main. |
| 2026-12-21 | Branch freshness | Check actual branch tip and offer recovery for legacy reports | Unavailable | Unavailable | PR metadata can lag the branch | Local tests and independent source review passed. Deployment planned. | Uncommitted | Fixed response order after lint and independent review. |
| 2026-12-21 | Commit preparation | Review the Angular adapter, report verification, CI and catalog changes for publication | Unavailable | Unavailable | Keep the reviewed work together on codex/plain-language-readme | File list prepared for approval. Commit, push and draft PR pending. | Uncommitted | User requested a private-path, secret and generated-output scan and file approval before publication. Merge and deployment remain pending. |
| 2026-12-20 | Benchmark recovery | Confirm final results from the frozen booking exercise | gpt-6.3-astra | Unavailable | Preserve interrupted evidence separately | Fresh run complete, 12 caught, one miss, two incomplete, four safe controls. | Uncommitted | The interrupted run never produced aggregate results. Rechecked each replacement report against the frozen inputs. |
| 2026-12-20 | Angular adapter | Extract orchestration and configure an exact two-ref check | gpt-6.3-astra | Unavailable | Exercise selected journeys outside booking | CLI, tracer and coverage checks detailed below. | Uncommitted | Review identified wrong-route passes, hidden route deletions, ignored application folders and parent screens. Added regressions. |
| 2026-12-20 | PR feedback | Use the shared check, summarize route coverage and label comment snapshots | gpt-6.3-astra | Unavailable | Preserve an informational replay with a read-only token | Six analyzer and 17 publisher tests passed locally. Hosted checks pending. | Uncommitted | Review identified the missing config on the introducing base and findings from routes visited by another journey. |
| 2026-12-20 | Catalog validation | Exercise an independent two-route fixture with a shared price | gpt-6.3-astra | Unavailable | Measure setup, comparison and control outcomes | All four cases passed on the final run. See measurements below. | Uncommitted | Corrected provider-wrapped route discovery and added a focused test. |
| 2026-12-20 | Demo preparation | Document the recorded local sample and script | gpt-6.3-astra | Unavailable | Keep saved and live evidence distinct | Desktop and mobile images and a playable 26.12-second WebM are local. Hosted success and submission remain planned. | Uncommitted | User requested independent review and authorized hosted verification before release. |
| 2026-12-20 | Final-read mitigation | Cross-check run details after preparing the view and verify the publisher source and PR again before writing | gpt-6.3-astra | Unavailable | Reduce the time in which stale evidence can be accepted | 16 focused browser and 17 publisher tests passed. Independent source re-review passed. Hosted checks remain pending. | Uncommitted | Review identified changes during final reads. Documented the remaining non-atomic window and manual PR recovery. |
| 2026-12-19 | Freshness re-review | Recheck PR selection and replay identity after loading evidence and before posting a verdict | Unavailable | Unavailable | Prevent an older run from passing when GitHub shows a newer run, attempt, or qualifying PR | Four browser cases and two publisher cases failed before the fix. The local browser, unit, Action, lint and build checks passed afterward. | Uncommitted | Independent re-review confirmed verified screenshot bytes and base checks and identified the remaining selection and run races. User asked to preserve manual recovery and leave the changes available for another review. |
| 2026-12-19 | Independent review fixes | Bind displayed evidence to its checksum, recheck the PR base, and give reviewers a way to request fresh evidence | Unavailable | Unavailable | Keep current evidence and PR verdicts tied to the checked PR state | Three browser regressions and one publisher regression reproduced on the snapshot. All local checks passed after the fixes. Hosted replay and follow-up review remain planned. | Uncommitted | Independent review identified unchecked displayed bytes, a stale waiting state after a base-only push, a base change during load, and a stale-base comment. User requested tests before fixes and a new independent review before publishing the fixes. |
| 2026-12-19 | Dynamic report default | Verify the current PR before opening published evidence | gpt-6.2-sol | Unavailable | Show current evidence and clearly explain waiting or unavailable states | Local tests and preview passed. Hosted deployment remains unverified. | Uncommitted | User requested an explicit sample, accurate freshness limits, and documentation only during independent code review. |
| 2026-12-19 | README | Explain Ripple, show the live example, and document local setup and benchmark limits | gpt-6.2-sol | Unavailable | Give new readers a verified starting point | Live links, clone steps, lint, 49 tests and both builds verified. | Uncommitted | User approved the README and requested clone and cd steps, evidence details, and a file scan before any commit. |
| 2026-12-18 | Capture route and settling | Attribute evidence to the displayed route and wait for pending network and render activity | gpt-6.2-sol | Unavailable | Unavailable | All 19 frozen cases reran. C03 was safe and the B11 timing flag disappeared. C04 timed out on head navigation. | Uncommitted | User asked to preserve v1, compare against frozen inputs, and retain B11, B06 and B12 as known limits. |
| 2026-12-18 | Booking benchmark and lint | Freeze and score 15 regression patches and four controls twice | gpt-6.2-sol | Unavailable | Unavailable | 12 of 15 caught each time, one completed miss, two incomplete bugs and one false-alarm control. B11 had one transient extra flag in run 1. | Uncommitted | User required refreshed main, diverse bugs, frozen expectations, two full runs and causes for misses and false alarms. |
| 2026-12-18 | Per-PR report publication | Publish the demo's latest reports next to the Overview and link directly from comments | gpt-6.2-sol | Unavailable | Unavailable | Direct link, retention and fallback verified locally. Hosted deployment **planned**. | Uncommitted | User approved demo-only publishing, latest 20 reports and the README privacy note. |
| 2026-12-18 | Overview redesign | Show the verdict, action and per-screen evidence from a real report | Unavailable | Unavailable | Unavailable | All three verdict states verified on desktop and mobile. Results below. | Uncommitted | User requested plain labels, a visible intent legend, keyboard-accessible evidence, and an explicit fallback for reports without code lines. |
| 2026-12-15 | Repository rename | Rename the GitHub repository, update the Pages base path and refresh Markdown links | gpt-6.2-sol | Unavailable | Publish the report at the Ripple project URL | GitHub confirmed the rename, and the local origin points to the new repository. From the repository root, `npm.cmd test` exited 0 with 43 Node and four Angular tests. The report production build with `--base-href /ripple/` exited 0, and its generated index uses that base. Hosted deployment pending. | This change | User approved the rename and requested updates wherever the old links were stored in Markdown. |
| 2026-12-15 | Report import, PR counts and Pages | Open an extracted artifact locally, share counting rules and prepare the static site for deployment | GPT-6 (Codex) | Unavailable | Unavailable | Imported the actual PR #4 artifact offline on desktop and mobile. Four routes checked. Nine raw records group into three intended changes and three possible side effects. The publisher from main decoded and rendered the grouped v1 summary. Live Pages deployment **planned**. | Uncommitted | User requested a prominent Open report button with ZIP instructions, compatibility with the deployed publisher, a real PR #4 test and a file list before committing. |
| 2026-12-12 | Setup | Check tools and create repository setup files | GPT-6 (Codex) | Unavailable | Establish project scope and verification before implementation | Node v24.16.0, npm 12.0.2, and Git 2.54.0.windows.1 available. GitHub connector confirmed push and admin permission. Shell Git remote check failed at DNS. Playwright MCP connection, lint, tests, build, and benchmark are planned. | Planned | No user corrections recorded. |
| 2026-12-12 | Setup | Connect Playwright MCP | GPT-6 (Codex) | Unavailable | Verify browser tooling for later Ripple work | Enabled in Codex user configuration. A standalone MCP client initialized the server and verified that headless navigation produced the expected page heading. Loading the server in a fresh Codex chat remains to be verified. | Planned | No user corrections recorded. |
| 2026-12-12 | Setup verification | Navigate, snapshot and close via the chat's Playwright MCP tools | Codex | Unavailable | Resolve the previous open chat verification | Navigation and close succeeded. The accessibility snapshot exposed the title Example Domain and contained no heading node. | Uncommitted | No user correction. |
| 2026-12-12 | Specification | Specify acceptance criteria and business and technical views | GPT-6.2-astra (Codex), recorded in the original evidence | Unavailable | Connect reviewer decisions to route-level evidence | Added SPEC.md and two architecture PNGs. | `103afec` | User specified Angular for the frontend. The specification uses Angular for both the wizard and static report. |
| 2026-12-12 | Plan | Schedule solo delivery and extend contributor guidance | GPT-6.2-astra (Codex), recorded in the original evidence | Unavailable | Give each task a completion test | Added PLAN.md and extended AGENTS.md in place. Full benchmark measurements remain planned. | `103afec` | User requested planning only and preservation of the existing AGENTS.md instructions. |
| 2026-12-12 | Architecture | Select releases, define the report contract and create eight empty workspaces | GPT-6.2-astra (Codex), recorded in the original evidence | Unavailable | Keep the Angular tracer isolated and make capture and comparison reusable | Verified npm release metadata. Selected TypeScript 6.0.3 within the Angular 22.3.3 peer range. Eight placeholder checks passed. | `9a51187`, `103afec` | User asked for Ripple to check its own commits. Added the first-parent check alongside the PR-wide comparison. |
| 2026-12-12 | Booking app | Build and verify the four-step Angular wizard | Unavailable | Unavailable | Establish a deterministic demo and browser baseline | Four Angular tests and all ten browser cases passed after a clean install in the actual repository. | `d0e2a54` | User requested verification from the actual repository and three consecutive browser runs. The stability recheck passed all ten cases on each run. |
| 2026-12-13 | Tracer | Implement Angular route impact and prove a route-local edit | Unavailable | Unavailable | Explain why each route is selected | Fixture suite passed. A booking-state edit selected four routes and a step-4-only edit selected only step 4. | `548a4ba` | User asked for a narrowing check after the shared-service example. Added the isolated step 4 verification. |
| 2026-12-13 | Runner and compare | Replay both revisions and classify differences | Unavailable for implementation. `gpt-6.2-sol` recorded for publication. | Unavailable | Detect booking regressions across the traced routes | Identical builds had zero findings. The first planted wrong-total case flagged step 4 outside step 2 intent. Merged in [PR #1](https://github.com/Sugavanesh12/ripple/pull/1). | `4924801`, `604fc1f` | User approved the dependencies and requested a separate branch and draft PR with step 2 intent. |
| 2026-12-14 | Overview | Surface coverage, findings and trace evidence | Unavailable | Unavailable | Let a reviewer inspect both scope and behavior | The merged build passed eight Overview browser tests and the report schema checks. Merged in [PR #2](https://github.com/Sugavanesh12/ripple/pull/2). | `0e92d56`, `e8f0818` | User required a combined incomplete headline, real captured totals, a branching impact map, and screen-level counts. |
| 2026-12-14 | Fixes | Preserve raw evidence while grouping confirmed repeats and paired request changes | Unavailable | Unavailable | Keep distinct changes visible and avoid inflated counts | The shared-state sample has nine raw findings and six grouped changes. The main-branch integration suite flagged the planted step 4 change. | `0e92d56`, `e8f0818` | User kept price assertions in normal tests, moved them out of replay, asked for the field label in the crop and required human review for intended changes. |
| 2026-12-14 | Reviews | Audit merged PR discussion and review status | Unavailable | Unavailable | Record review activity and its scope | CodeRabbit skipped automatic review on both PRs. The [PR #2 review summary](https://github.com/Sugavanesh12/ripple/pull/2#issuecomment-7698349832) records a completed Codex code review with zero findings at `0e92d56`. | `0e92d56` | User requested the PR #2 review. The verified discussions record no resulting code corrections. |
| 2026-12-14 | GitHub Action | Replay PR revisions, upload evidence and update one verified comment | `gpt-6.2-sol`, active implementation model | Unavailable | Keep comparison away from the write token and publish a compact review summary | Four adapter tests, six publisher tests, 43 Node entries, four Angular tests, and both production builds passed. Local adapter replay checked all four routes with zero findings and a schema-valid report. On merged `main` at `e8f0818`, the first Windows production build exited 1 with `EPERM` creating the report assets directory. Retrying with permission to write the directory exited 0. GitHub-hosted publication remains planned. | `e7b7033` | User added description edits, cancellation by PR, strict artifact validation and safe comment text, links to the run and report artifact, and evidence updates before committing. The introducing PR is expected to receive its report artifact without a Ripple comment. |

Git history confirms implementation and merge SHAs. Prior evidence supplies the recorded planning models and publication model. It does not identify the reasons for choosing those models or their reasoning efforts. GitHub review metadata does not identify the review model or reasoning effort. The full 15-case benchmark, standalone CLI and configured lint remain planned.

Action checks ran from the repository root. `node --test packages/action/test/analyze.test.mjs`, `python -B -m unittest discover -s packages/action/test -p 'test_*.py'`, `npm.cmd test`, and `npm.cmd run build` exited 0. The adapter replayed `604fc1f` against `e8f0818` from a local PR event fixture. The invalid event probe exited 1 as expected. The publisher tests used GitHub API fixtures and did not post a live comment.

The [first hosted replay](https://github.com/Sugavanesh12/ripple/actions/runs/49289354858) on `e7b7033` uploaded an incomplete report because the booking recipe looked for npm's CLI at the wrong location on Linux. Commit `8cb79c0` passes the installed npm CLI path to the recipe. The [hosted retry](https://github.com/Sugavanesh12/ripple/actions/runs/49289877359) checked four of four routes, found zero differences, and uploaded the report and screenshots.

[PR #3](https://github.com/Sugavanesh12/ripple/pull/3) merged into `main` at `1b2d6ff`. From the repository root, `npm.cmd test` passed 43 Node and four Angular tests. `npm.cmd run test:flows` passed 10 booking browser tests, `npm.cmd run test:report` passed eight Overview browser tests, and the two Action test commands above passed four adapter and six publisher tests. `npm.cmd run test:capture` passed four entries. The identical-build control found zero differences, the planted step 4 regression was flagged, and both reports passed schema validation. `npm.cmd run build` built both apps. All commands exited 0.

### Planning verification, 12 December 2026

Working directory for all checks is the repository root. No package manifest, lockfile, workspace build configuration or CI workflow exists in this checkout.

| Check | Command | Status | Exit | Result |
| --- | --- | --- | --- | --- |
| Lint | Pending manifest | Planned | — | No lint entry point. |
| Tests | Pending manifest | Planned | — | No application test entry point. |
| Build | Pending manifest | Planned | — | No application build entry point. |
| Planted-bug benchmark | Pending manifest | Planned | — | No runner. Catch rate, misses and false alarms have yet to be measured. |

Documentation checks ran at the repository root. `git diff --check` exited 0; the planning files were untracked. A separate Python check read the Markdown directly, resolved relative links, checked trailing whitespace and verified both 1540 × 820 PNG files. An initial assertion assumed 24 tasks and exited 1. The corrected check validated the actual requirement of dated tasks with a completion test in every row and confirmed 22 tasks across all 21 dates (exit 0).

### Architecture and skeleton verification, 12 December 2026

Working directory was the repository root for all entries. No commit exists yet. The first-parent comparison is planned until there are two buildable revisions and a runnable CLI.

| Check | Command | Status | Exit | Result |
| --- | --- | --- | --- | --- |
| Lint | Pending script | Planned | — | No lint entry point. |
| Tests | `npm.cmd test` | Passed | 0 | Eight private workspace manifests checked. Placeholder coverage only. |
| Build | Pending script | Planned | — | No application build entry point. |
| Benchmark | Pending script | Planned | — | Runner and planted cases are scheduled. |
| Lockfile | `npm.cmd install --package-lock-only --offline --ignore-scripts --no-audit --no-fund` | Passed | 0 | Only local workspace links resolved. |
| JSON contract | PowerShell `Test-Json` with `-SchemaFile docs/architecture/report.schema.json` | Passed | 0 | Accepted a v1 incomplete-run example; rejected the same payload with schemaVersion 2. |

### Booking demo verification, 12 December 2026

The user requested verification against the real repository after an earlier temporary-copy run. All results below were obtained from the repository root (`.`). Git reported branch `master`, no commits, and no configured remote. The final installation used the repository's `node_modules/` directory. The npm cache, temporary files and Playwright browser used a separate drive. Angular and Vitest used one worker each.

| Check | Command | Status | Exit | Result |
| --- | --- | --- | --- | --- |
| Clean install | `npm.cmd ci --offline --no-audit --no-fund` | Passed | 0 | Installed 327 locked packages. Earlier attempts hit insufficient disk space and a junction error. Lossless compression of large npm metadata cache files freed enough space for the local install. npm warned about four blocked dependency install scripts. |
| Lint | No script | Planned | — | No configured lint entry point. |
| Workspace and unit tests | `npm.cmd test` | Passed | 0 | Eight workspace checks and four Angular unit tests passed, including the rendered £270 review total. |
| Production build | `npm.cmd run build` | Passed | 0 | Generated dist/booking with four lazy step chunks. The first build failed with TS2347 in heading focus handling. The fix explicitly types the injected ElementRef. |
| Browser flows | `npm.cmd run test:flows` | Passed | 0 | Final run passed all 10 cases in 14.2 seconds. Four independent step specs and one end-to-end journey each ran on desktop and mobile Chromium viewports. Earlier run had six passes and four failures involving worker exits, insufficient resources and a timeout. |
| Ripple comparison and benchmark | No entry points | Planned | — | No first-parent revision or runnable Ripple CLI or benchmark exists. |

### B07 benchmark rehearsal, 12 December 2026

The user proposed planting booking bugs and committing fixes so Ripple can be checked against known outcomes. Added separate plant and fix patches for B07. No experiment commits exist yet.

| Check | Command | Status | Exit | Result |
| --- | --- | --- | --- | --- |
| Patch sequence | `git apply --unidiff-zero --directory=<isolated-test-results-folder> <patch>` | Passed | 0 | Applied both patches to copies of the affected files. Checked that the plant adds GBP to the shared payload and the fix restores the original confirmation source while retaining GBP at the quote call site. |
| Clean booking tests | `npm.cmd test` | Passed | 0 | Eight workspace checks and four booking tests passed from the repository root. Initial run failed with a temp-file rename error. The retry used a workspace temp directory. |
| Production build | `npm.cmd run build` | Passed | 0 | Clean booking built from the repository root. |
| Lint, B07 browser replay and Ripple benchmark | — | Planned | — | Lint has no entry point. Browser replay of the planted and fixed revisions and Ripple scoring are pending. |

### Booking stability verification, 12 December 2026

Ran all commands from the real repository root. The user supplied no specific screen error. The running booking dev server and its esbuild worker held native modules open. Two clean install attempts failed with `EPERM` (esbuild executable, then LMDB native module). Stopped the booking server for the clean install and restarted it after verification. The step 1 URL returned HTTP 200.

| Check | Command | Status | Exit | Result |
| --- | --- | --- | --- | --- |
| Clean install | `npm.cmd ci --offline --no-audit --no-fund` | Passed | 0 | Installed 327 packages. npm warned about four skipped dependency install scripts. |
| Tests | `npm.cmd test` | Passed | 0 | Eight workspace checks and four booking unit tests. |
| Production build | `npm.cmd run build` | Passed | 0 | Built the initial bundle and four lazy step chunks. |
| Playwright runs 1–3 | `npm.cmd run test:flows` | Passed | 0 each | 10/10 each run in 22.5s, 18.9s and 18.8s. Each run covered four steps and the full journey at desktop and mobile widths. |
| Lint and benchmark | No scripts | Planned | — | No runnable checks. |

No booking code or tests needed changes.

### Angular tracer, 13 December 2026

Wrote Git fixtures first. The initial run failed because the implementation module did not exist. A later shared-service fixture exposed an eager import that selected sibling routes. Corrected route-specific ownership and retained the expected route assertions.

| Check | Command | Status | Exit | Actual result |
| --- | --- | --- | --- | --- |
| Workspace tests (repository root) | `npm.cmd test` | Passed | 0 | 17 tracer fixture cases plus their parent test, 8 workspace checks and 4 Angular unit tests passed. Git fixtures required a writable temporary Git directory. |
| Production build (repository root) | `npm.cmd run build` | Passed | 0 | Angular emitted the booking application and four lazy chunks. Node runs the tracer TypeScript directly. |
| Booking trace (isolated Git repository of the booking sources) | `node <repository>/packages/tracer/src/main.ts HEAD~1 HEAD` | Passed | 0 | Changed the maximum party size in booking-state.ts from 4 to 3. Base c5e55d3b25339593050423e076caa9cf24617d92 and head 3aa63425744fae489c5c7e242c2ce9ef7d0658fd. One modified file, four routes in affected mode and zero unresolved files. Each step has an inject edge from the service, a lazy edge to its entry in main.ts and a route edge to its URL. PowerShell Test-Json validated the output against the trace definition. |
| Lint and planted-bug benchmark | No scripts | Planned | — | No runnable entry points. |

### Booking route-local tracer check

The user asked for a route-local check after the shared service selected all four routes. In a local clone under `test-results/`, changed the heading in `apps/booking/src/step-4.ts` from “Review your booking” to “Review your trip” and committed that single file. Ran `node <repository>/packages/tracer/src/main.ts HEAD~1 HEAD` from the clone. Exit 0. Comparing `548a4ba` with the local fixture commit `daec78a` selected only `/booking/step-4` in `affected` mode with zero unresolved files. Both revisions reported the same path from `step-4.ts` through its lazy route entry in `main.ts` to the URL.

### Runner and compare verification, 13 December 2026

Publication model `gpt-6.2-sol`. Reasoning effort unavailable. The supplied picker entry still contained the placeholders `<model>, <effort>`.

The user approved a separate runner and compare branch and a draft PR with `ripple-intent: /booking/step-2`. The commit includes source, tests, configuration and documentation. Generated evidence stays under the ignored `test-results/` directory.

All checks ran from the repository root. The identical control explicitly selected all four routes for two independent builds of `548a4ba`. The planted revision `212c3c1` changed only the displayed step 4 total. The actual tracer selected that route. The trusted flow captured the review screen before asserting £120.

| Check | Command | Status | Exit | Observed result |
| --- | --- | --- | --- | --- |
| Workspace and Angular tests | `npm.cmd test` | Passed | 0 | 34 Node test entries and 4 Angular unit tests passed, including missing-flow and missing-evidence cases. |
| Booking production build | `npm.cmd run build` | Passed | 0 | Generated the four lazy booking chunks. |
| Real-build control and plant | `npm.cmd run test:capture` | Passed | 0 | Control: 9 checkpoints per side, zero findings, clear. Plant: £130 observed, 71 differing pixels at review-total, one possible side effect. Head flow error and overall incomplete. |
| Browser signal fixture | `node --test packages/runner/test/signals.integration.test.ts` | Passed | 0 | Real Chromium captured and compared a changed API path, a new console error and an axe label violation. All were flagged without intent. This fixture also belongs to the test:capture command. |
| Existing wizard flows | `npm.cmd run test:flows` | Passed | 0 | All 10 desktop and mobile cases passed. |
| Report contract | PowerShell `Test-Json` against `docs/architecture/report.schema.json` | Passed | 0 | Validated both final reports in test-results/ripple/run-7ykmzo and run-h5rh7f. |
| Lint and full planted-bug benchmark | No scripts | Planned | — | No runnable entry points. |

The first cross-volume Git clone failed to hard-link objects. The runner now copies them. The initial identical control showed one-level RGB differences on 8–17 edge pixels in four checkpoints. A fixed pixelmatch threshold of 0.01 cleared two independent identical controls. An intervening head build failed before capture; its report correctly marked the route as an error. Build diagnostics now include the compiler output or exit signal. The final planted case completed both builds and detected the wrong total without changing the existing assertion.

## Report Overview · 13 December 2026

The default sample is the runner's original JSON and six PNG assets from the step 4 total regression. Base `604fc1f`, planted head `0b0d669`, declared intent `/booking/step-2`. The bundled JSON matches the source run byte for byte. The tracer selected only `/booking/step-4`. Its review checkpoint captured a 71-pixel difference before the head flow failed its £120 assertion after observing £130.

The user corrected the verdict copy during approval. The headline now reads **1 possible side effect · Check incomplete**. A route counts once across the revisions on which it exists. For the sample the counts are 1 affected, 0 checked, 0 not checked and 1 error. Intended-only findings also remain visible on an incomplete run.

All commands below ran from the repository root on `codex/report-overview`.

| Check | Command | Exit | Observed result |
| --- | --- | --- | --- |
| Unit and workspace tests | `npm.cmd test` | 0 | 38 Node test entries and 4 booking Angular tests passed. Includes real sample counts, complete review, missing coverage, missing checkpoints, one-sided routes and local evidence URLs. |
| Report browser tests | `npm.cmd run test:report` | 0 | 6 passed across desktop and mobile. Verified evidence images, diff link, textual findings, fallback reason, rejection of invalid reports, keyboard navigation and absence of horizontal overflow. Axe reported zero WCAG A/AA violations on the default sample at both widths. |
| Booking flows | `npm.cmd run test:flows` | 0 | 10 passed across desktop and mobile. |
| Lint and full benchmark | Planned | — | Entry points are absent. |

The initial sandboxed unit run could not create a temporary Git fixture. Running with fixture access succeeded. The report dev server initially rejected JSON import attributes. The schema loader now uses Angular's plain JSON import and is separate from the Node-tested coverage logic. The installed browser cache initially lacked the headless shell required by locked Playwright. Installing the matching browser runtime restored browser execution without changing package dependencies. The UI screenshots are saved under `test-results/report-ui/`.

## Shared-state Overview · 14 December 2026

| Stage | Task | Model | Reasoning effort | Why | Commit | What I corrected |
| --- | --- | --- | --- | --- | --- | --- |
| Report evidence | Replay a shared price change, capture the displayed total and show highlighted evidence | Codex | Unavailable | Show the observed price and whether the comparison finished | Working tree on `codex/report-overview` | Kept fixed-price assertions in normal booking tests. Ripple reads the rendered value and continues to confirmation. Corrected the accessible names of the full-image links after axe flagged a mismatch. |

The reproduction lives in `packages/runner/test/booking.integration.test.ts`. Its disposable Git fixture changes only `booking-state.ts` and applies a £10 charge to a Coastliner booking without a bike. The actual traced revisions were `604fc1f` and `5dc657b` with intent `/booking/step-2`. All four routes finished on both sides. Ripple recorded four intended findings on step 2 and five possible side-effect findings on step 4, including the changed confirmation request. There were zero findings in the independent identical-build control.

The browser captured the visible label **Total due** and values **£120** and **£130** at `review-total`. The comparator counted 404 changed pixels across that checkpoint's full screenshots. Each detail image frames the local change within the recorded total's bounds and opens its original image. The orange outline on the original heading comes from `BookingShell.onStep()` focusing the route heading and the wizard's `:focus-visible` style. The bundled shared-state JSON and all 33 images match the source artifacts in `test-results/ripple/run-TgCiLG/`.

All checks ran from the repository root.

| Command | Exit | Observed result |
| --- | --- | --- |
| `npm.cmd test` | 0 | 39 Node test entries and 4 Angular unit tests passed. A synthetic price pair with another currency also verified the label, values and crop border. |
| `npm.cmd run test:flows` | 0 | All 10 normal booking browser cases passed. |
| `npm.cmd run test:capture` | 0 | All 4 entries passed, including the real shared-state plant, identical control and browser signal fixture. |
| `npm.cmd run test:report` | 0 | All 8 desktop and mobile cases passed. The default sample produced zero axe violations at both widths. Verified keyboard opening of the full image, hover and focus paths, fallback evidence, and the earlier incomplete sample's verdict reason. |
| `npm.cmd run build` | 0 | Booking and report production builds succeeded. |
| PowerShell `Test-Json` against `docs/architecture/report.schema.json` | 0 | Both bundled reports validated. |
| Lint and full 15-bug benchmark | Planned | No entry points available. |

Desktop and mobile screenshots are in `test-results/report-ui/`. The older incomplete sample remains available at `?report=sample/report.json`.

## Overview finding audit · 14 December 2026

The audit used the original shared-state sample at base `604fc1f`, head `5dc657b`, before the Overview grouping changed. The planted Coastliner pricing rule adds £10 when the booking has no bike. All nine records remain individually inspectable.

| Route | Signal | Checkpoint | Cause |
| --- | --- | --- | --- |
| /booking/step-2 | Visual | travellers-saved | The two-traveller booking total changes from £240 to £250. |
| /booking/step-2 | Visual | flow-end | The higher total persists on the extras screen at the end of the step 2 flow. |
| /booking/step-2 | Request removed | flow-end | The original quote POST with total 240 disappears. |
| /booking/step-2 | Request added | flow-end | The replacement quote POST has total 250. |
| /booking/step-4 | Visual | review-total | Total due changes from £120 to £130. |
| /booking/step-4 | Visual | booking-confirmed | The changed price remains visible after confirmation. |
| /booking/step-4 | Request removed | booking-confirmed | The original confirmation POST with total 120 disappears. |
| /booking/step-4 | Request added | booking-confirmed | The replacement confirmation POST has total 130. |
| /booking/step-4 | Visual | flow-end | The final capture repeats the confirmation screen. |

SHA-256 matched on the base pair and on the head pair of the step 4 confirmation and terminal screenshots. Those checkpoints repeat the same visual evidence. The two step 2 screenshot pairs have different hashes and show different screens. Each POST body replacement generates a removal and an addition under the runner's request multiset comparison. The audit found no unexplained noise. Grouping preserves nine raw findings, four intended and five possible side effects.

### Screen-level verdict and review groups

The refreshed real sample uses base `604fc1f`, planted head `fa0c521`, and step 2 intent. All four routes completed. The raw JSON and all PNGs come from `test-results/ripple/run-1z8SuN/`. The crops include captured label and amount pixels on both sides. The runner recorded nine findings. The Overview presents six changes across two screens.

| Screen | Displayed changes and original finding numbers |
| --- | --- |
| Step 2 · Changed on intended route, please review | Travellers screenshot (1), flow-end screenshot (2), changed quote request (3 and 4). |
| Step 4 · Possible side effect | Review screenshot (5), confirmation screenshot (6 with repeated flow-end evidence 9), changed confirmation request (7 and 8). |

The user asked to count screens in the headline, changes in each route group, and retain the original findings for inspection. Screen status and request pairing use the route and classification from the report. Byte-identical before and after PNGs permit nesting repeated visual evidence. Distinct screenshots of the same total remain visible. The README states the human review limit.

Verification from the repository root on `codex/report-overview`:

| Command | Exit | Observed result |
| --- | --- | --- |
| `npm.cmd test` | 0 | 43 Node test entries and 4 Angular tests passed. Tests reconcile every raw finding number, verify unchanged JSON, and keep ambiguous, cross-screen, cross-checkpoint and different-method/URL requests separate. |
| `npm.cmd run test:report` | 0 | 8 Playwright tests across desktop and mobile, including the exact verdict, route review label, repeat under finding 6, request evidence, keyboard navigation, zero axe violations on the default Overview, and reflow at 320 CSS pixels. |
| `npm.cmd run build` | 0 | Production builds for booking and report UI passed. |
| PowerShell `Test-Json` with `docs/architecture/report.schema.json` | 0 | The refreshed bundled report validates. |
| Lint and full 15-case benchmark | Planned | No runnable entry points. |

## Extracted report and Pages verification, 15 December 2026

Checks ran from the repository root on `codex/report-import-pages`, based on `1b2d6ff`. The [PR #4 report artifact](https://github.com/Sugavanesh12/ripple/actions/runs/49337901920/artifacts/16782535622) contains the planted total change at `169548e`. Desktop and mobile Chromium both imported its extracted outer folder offline. The historical comment counted five possible and four intended raw records. The updated summary counts three distinct changes in each category and retains all nine evidence records. Replay loads the adapter from the PR base, so a PR introducing this change still uses the previous counts.

| Check | Exit | Observed result |
| --- | --- | --- |
| `npm.cmd test` | 0 on retry | 43 Node and four Angular tests passed. The initial sandboxed run could not write the temporary Git fixture config on Windows. |
| `node --test packages/action/test/analyze.test.mjs` and `python -m unittest discover -s packages/action/test` | 0 each | Four adapter and six publisher tests passed. A separate compatibility check fed the new PR #4 summary through the decoder and renderer from `origin/main`. |
| `npm.cmd run test:report` with `RIPPLE_IMPORT_FOLDER=test-results/pr4-import` | 0 on retry | All 12 desktop and mobile tests passed. Initial invalid-folder probes reported a missing PNG before an unsafe path. The importer now checks all path references before opening images. |
| `npm.cmd run test:flows` | 0 | All 10 booking flows passed. |
| `npm.cmd run build` | 0 | Both apps built. A loopback Chromium check loaded the production sample, images and import control under `/geeksforgeeks/`. |
| `npm.cmd run test:capture` | 0 | Four test entries passed. Identical builds had zero differences. The shared fare regression on step 4 was flagged with step 2 intent. |
| Workflow validation | 0 | Parsed all three workflow YAML files and checked every action reference for a full SHA. Verified the four release tags, commit dates and Node 24 manifests against upstream. |
| Live Pages deployment, lint and 15-case benchmark | **planned** | Deployment runs after a push to main with GitHub Actions selected as the Pages source. Lint and full benchmark commands are absent. |

Verified upstream releases (all more than 14 days old on 15 December 2026): [checkout v7.0.1, 20 July](https://github.com/actions/checkout/releases/tag/v7.0.1), [setup-node v7.1.0, 8 October](https://github.com/actions/setup-node/releases/tag/v7.1.0), [upload-artifact v7.0.2, 7 October](https://github.com/actions/upload-artifact/releases/tag/v7.0.2), and [deploy-pages v5.0.1, 1 September](https://github.com/actions/deploy-pages/releases/tag/v5.0.1).

Before publication, GitHub confirmed the canonical repository name as `Sugavanesh12/geeksforgeeks`. From the repository root, `node node_modules/@angular/cli/bin/ng.js build report-ui --base-href /geeksforgeeks/` exited 0. A separate assertion verified the generated base URL, the push-to-main trigger, empty workflow-level permissions, build-only contents read access, and deploy-only Pages and OIDC write access.

## Overview redesign verification

Checked from the root of the isolated codex/overview-evidence worktree based on b72a135. The curated replay contains the existing mock planted-fare report and its referenced PNGs. The report records four checked screens, two intended changes and two possible side effects. The schema includes the optional patch and intent fields from the pending report-data branch.

| Check | Exit | Result |
| --- | --- | --- |
| npm.cmd ci --ignore-scripts --no-audit --no-fund | 0 | Installed the existing lockfile. |
| npm.cmd test | 0 | 43 Node tests and four Angular booking tests passed. |
| npm.cmd run test:report | 0 | 12 browser tests passed across desktop and mobile, covering keyboard slider use, expanded evidence, literal markup, legacy and incomplete reports, full-coverage gating, offline imports and 320-pixel reflow. |
| npm.cmd run build | 0 | Production booking and report builds passed. |
| Local production smoke test with Playwright and axe-core | 0 | Rendered the identical-build control, archived incomplete report and planted-bug report at 1440 and 375 CSS pixels. Each state loaded its card images and passed the automated WCAG A/AA checks, reduced-motion and viewport-width checks. Captured all six layouts and both expanded evidence panels under test-results/report-ui. |
| Lint and full benchmark | **planned** | No runnable scripts. |

## Per-PR report publication verification

Ran from the repository root on codex/per-pr-evidence, based on f08d1ab. The Pages workflow stages only validated demo report JSON and PNGs from verified same-repository runs. It carries the latest 20 reports into subsequent deployments and leaves the workflow artifact link available if publication fails. A browser link appears after successful deployment. Existing PRs receive that link on their next successful qualifying run.

| Check | Exit | Result |
| --- | --- | --- |
| python -B -m unittest discover -s packages/action/test | 0 on retry | 11 tests passed, covering the verified artifact handoff, direct link, fallback, unsafe paths, pruning and checksum checks. The first run exposed a missing test import path. |
| node --test packages/action/test/analyze.test.mjs | 0 | Four adapter tests passed. |
| npm.cmd test | 0 | 43 Node tests and four Angular tests passed. |
| npm.cmd run test:report | 0 | 14 browser tests passed, including direct PR links and relative PNG loading on desktop and mobile. |
| npm.cmd run build | 0 | Both production builds passed. The workflow YAML wiring also passed the local check. |
| Live Pages deployment and PR comment | **planned** | The default branch must contain the workflow before GitHub can publish new PR evidence. |
| Lint and 15-bug benchmark | **planned** | The separate implementation awaits plan approval. |

## Booking benchmark and lint verification

Ran from the repository root on codex/booking-benchmark-lint, branched from refreshed main at 551dd6a. The [frozen oracle](../benchmark/expectations.json) and all 19 patch hashes were verified before scoring and again after both runs. Both runs printed oracle hash d78a007febf408d8c4c1459a8f2958b4e0daa669152156bfa16f51d4fed3ae89. No expectations or patches changed after scoring began.

| Command | Exit | Observed result |
| --- | --- | --- |
| npm.cmd run lint | 0 on retry | Angular template checks, benchmark syntax checks and Git whitespace checks passed. The initial direct report compiler invocation needed the repository root to include shared contracts. |
| npm.cmd test | 0 | 45 Node tests and four Angular tests passed, including both benchmark scoring tests. |
| npm.cmd run build | 0 | Both production apps built. |
| npm.cmd run benchmark, run 1 | 0 | All 19 cases ran in 670.42 seconds. 12 caught, one completed miss, two incomplete bugs and one false-alarm control. Four unexpected pairs. |
| npm.cmd run benchmark, run 2 | 0 | All 19 cases ran in 667.58 seconds. The same case outcomes, with three unexpected pairs. |
| Frozen results comparison | 0 | B11 only. Run 1 captured a transient step 3 visual difference that was absent in run 2. |

The benchmark output and temporary builds used drive D on this machine. The [results table](../benchmark/RESULTS.md) records each case, the observed timings and diagnoses.

## Capture route and settling verification

Checked from the repository root on codex/route-capture-settling, branched from bcbb0af. Route evidence was split from flow coverage, and the runner waits for pending requests, fonts and a quiet DOM across rendering frames. No fixed sleep is used. The [after fix table](../benchmark/RESULTS.md#after-fix) records every case. The frozen expectation hash was d78a007febf408d8c4c1459a8f2958b4e0daa669152156bfa16f51d4fed3ae89 and all 19 patch hashes still match.

| Command | Exit | Observed result |
| --- | --- | --- |
| npm.cmd run lint | 0 | Both Angular template checks, benchmark syntax and Git whitespace checks passed. |
| npm.cmd test | 0 | 45 Node tests and four Angular tests passed. |
| node --test packages/runner/test/signals.integration.test.ts | 0 | Two Chromium cases passed, including delayed updates and cross-route screenshots, requests and console evidence. |
| npm.cmd run test:report | 0 | 14 browser tests passed across desktop and mobile. |
| python -B -m unittest discover -s packages/action/test | 0 | 11 publisher tests passed. |
| npm.cmd run build | 0 | Both production builds passed. |
| npm.cmd run benchmark | 0 | 19 cases in 4011.52 seconds. 12 caught, one completed miss, two incomplete bugs and zero false alarms. Three controls passed and C04 was incomplete. |

C03's step 2 flow finished on step 3 and all reported deltas stayed on step 3. B11 still misses the unexercised click. Its step 3 comparison showed £150 on base and head. B06 and B12 still lack a matching normal checkpoint. C04 hit a head navigation timeout during a prolonged local stall. It remains incomplete in the full-run table.

The isolated C04 retry exited 0 and was safe in 50.69 seconds. The 19-case result remains as measured. PowerShell Test-Json validated all 19 new reports against the updated schema, and the publisher accepted C03's archive. After verification, the system drive ran out of space while saving the final notes. Ignored Angular build output, cache and installed Angular packages were removed from this worktree to save the recorded results. Reinstall from the existing lockfile before running the Angular commands again.


## Plain-language README verification

The README is ready for review on codex/plain-language-readme, based on main at 77a3867. The README and this evidence entry are uncommitted. The benchmark section cites the recorded v1 and after-fix results, including the incomplete C04 control and its passing isolated retry.

| Check | Exit | Observed result |
| --- | --- | --- |
| Git clone and cd | 0 | The documented clone created the ripple directory. The fresh checkout contained the lockfile and was at 77a3867. |
| Live demo and PR comment links | 0 | The live demo, the PR #9 report page and its underlying JSON returned HTTP 200. GitHub's comment recorded four checked routes, two intended changes and zero possible side effects. |
| npm.cmd run --silent trace -- origin/main HEAD | 0 | Emitted valid trace JSON from the documentation branch. |
| npm.cmd run lint | 0 | Angular template, benchmark script syntax and Git whitespace checks passed. |
| npm.cmd test | 0 | 45 Node tests and four Angular tests passed. |
| npm.cmd run build | 0 | Both production builds passed. |
| Documentation scan and git diff --check | 0 | The changed files contain no personal paths. The change list contains only README.md and docs/EVIDENCE.md, with no generated output. |


## Dynamic default verification

Verification ran in the uncommitted codex/plain-language-readme worktree, based on main at 77a3867. Independent review remains pending. The default selects the newest open same-repository PR targeting main and checks the base and head revisions, description, latest successful replay attempt and report checksum. Older publications without this metadata remain available through direct links while retained. Freshness is checked at load and depends on the public GitHub API and the Pages report index. No live deployment of this change was verified. The earlier hosted PR #9 direct-link check remains historical evidence.

| Check | Exit | Observed result |
| --- | --- | --- |
| npm.cmd run lint | 0 | Angular diagnostics, benchmark syntax and whitespace checks passed. |
| npm.cmd test | 0 | 45 Node and four Angular tests passed. |
| npm.cmd run test:report | 0 | 40 tests passed across desktop and mobile. Covered valid current evidence, no qualifying PR, pending and failed runs, stale revisions, description and attempt, missing or invalid index, checksum mismatch, explicit links and local imports. |
| node --test packages/action/test/analyze.test.mjs | 0 | Four adapter tests passed. |
| python -B -m unittest discover -s packages/action/test | 0 | 12 publisher tests passed, including retention of the newer run-attempt metadata. |
| npm.cmd run build | 0 | Booking and report production builds passed. |
| Local Chromium preview | 0 | Loopback listener at 127.0.0.1:4221. The home page displayed “Waiting for current evidence for PR #9 to be published.” The explicit sample loaded and showed two screens with possible side effects. |
| Hosted dynamic default | Planned | Requires deployment and a new qualifying publication with freshness metadata. |

The README preserves the recorded benchmark counts and the separate C04 retry. The documentation update made no changes to the implementation under independent review.

## Independent review fixes

The initial README and dynamic Overview were committed and pushed as f6bf621 after scanning the intended diff. The local review fixes below are uncommitted on the same branch. Checks ran from the Ripple worktree root. Browser and publisher tests used GitHub and Pages fixtures.

| Check | Exit | Observed result |
| --- | --- | --- |
| npm.cmd run test:report -- --project desktop --grep "rejects screenshot\|base-only update\|base changes during" | 1 | Before the fixes, three tests failed. A changed PNG was accepted, the stale-base state offered no replay link, and a moving base did not suppress the verified badge. |
| python -B -m unittest discover -s packages/action/test -p test_publish.py -k base_moves | 1 | Before the fix, a base change during comment preparation still produced a verdict POST. |
| npm.cmd run lint | 0 | Angular diagnostics, benchmark script syntax and whitespace checks passed. |
| npm.cmd test | 0 | 45 Node tests and four Angular tests passed. |
| python -B -m unittest discover -s packages/action/test | 0 | 14 publisher and Pages tests passed, including checks for stale and missing base proof in comments. |
| node --test packages/action/test/analyze.test.mjs | 0 | Four Action adapter tests passed. |
| npm.cmd run test:report | 0 | 46 Chromium tests passed across desktop and mobile, using port 4222 to leave the existing preview running. Checks included the bytes used by the rendered image, checksum rejection, base-only refresh guidance and a base change during load. |
| npm.cmd run build | 0 | Booking and Overview production builds passed. |
| Hosted replay and Pages publication | Planned | A real PR edit and its publication have yet to be checked on GitHub. |
| Independent follow-up review | Planned | Fixes are available in the worktree. |

After a base-only update, a reviewer with edit access can save a PR description edit while retaining the intent or update the PR branch to trigger a fresh replay. Base-only pushes do not automatically start a replay. Freshness is checked during load and before a new verdict is posted. Existing comments and explicit links can still show historical evidence. The benchmark and its recorded limitations were unchanged.


## Freshness re-review

Checks ran from the same Ripple worktree rooted at the pushed snapshot f6bf621, with the prior review fixes still uncommitted. Tests use fixtures to introduce changes during PNG fetches and during the GitHub comment lookup.

| Check | Exit | Observed result |
| --- | --- | --- |
| npm.cmd run test:report -- --project desktop --grep "withholds superseded" | 1 | Before the fix, four tests failed. The page accepted a superseded retry, a new run, or an older PR, and it skipped the final run lookup that would have returned HTTP 503. |
| python -B -m unittest discover -s packages/action/test -p test_publish.py -k starts_during_comment_lookup | 1 | Before the fix, two tests failed. The old run posted a new verdict during a retry and patched a verdict after another run queued. |
| npm.cmd run lint | 0 | Angular diagnostics, benchmark script syntax and Git whitespace checks passed. |
| npm.cmd test | 0 | 45 Node and four Angular tests passed. |
| python -B -m unittest discover -s packages/action/test | 0 | 16 publisher and Pages tests passed. |
| node --test packages/action/test/analyze.test.mjs | 0 | Four Action adapter tests passed. |
| npm.cmd run test:report | 0 | 54 Chromium tests passed across desktop and mobile using port 4222. The four new cases passed on both sizes, and the checksum and displayed-byte regressions still passed. |
| npm.cmd run build | 0 | Booking and Overview production builds passed. |

The Overview reselects the newest qualifying PR and rechecks the selected PR and latest run after verifying the evidence. The publisher checks again after comment lookup and before writing. These are separate GitHub API reads and there is no atomic check-and-write. Changes can occur after the latest relevant response, and GitHub can take time to reflect them. Existing comments and explicit links may show historical evidence. A PR edit is manual recovery. A hosted replay, Pages publication and independent follow-up review remain planned. All review fixes are uncommitted.


## Final-read mitigation

All commands ran at the worktree root with RIPPLE_REPORT_PORT set to 4222 for browser checks.

| Check | Exit | Observed result |
| --- | --- | --- |
| npm.cmd run test:report -- --project desktop --grep detail-retry | 1 | Before the fix the Overview missed a retry visible on the individual run while the list still showed the original attempt. |
| python -B -m unittest discover -s packages/action/test -k final_lookup_drift | 1 | Before the fix all three subcases wrote stale comments when the base, attempt or newest run changed during a late lookup. |
| python -B -m unittest discover -s packages/action/test | 0 | 17 publisher and Pages tests passed after the fix. |
| npm.cmd run test:report -- --grep "withholds\|defaults to evidence\|rejects screenshot" | 0 | 16 focused desktop and mobile cases passed, including verified image bytes and late run changes. |

The verified view groups image evidence before the freshness checks, then checks PR selection and compares the run list with individual run details. The comment publisher checks the source run, refreshed list and PR again before writing. Any relevant update after its last read, or a change GitHub has yet to expose, can still outrun display or publication. These checks add API calls and may hit rate limits. PR editing remains manual recovery. Browser and publisher probes used fixtures.

The interrupted run-Z5uNbo had 18 booking reports and no aggregate output. A fresh npm.cmd run benchmark started in run-d5yzch. The interrupted run cannot establish final counts.


## Angular adapter and evidence pack

The following checks ran at the Ripple worktree root. The replacement benchmark ran before the adapter extraction. Its measurement applies to the booking workflow at that point.

| Command | Exit | Result |
| --- | --- | --- |
| npm.cmd run benchmark | 0 | run-d5yzch completed in 584.42 seconds. The coordinator rescored 19 reports with the frozen expectations. Twelve bugs caught, B11 missed, B06 and B12 incomplete, all four controls safe, zero false alarms, three missed pairs and two extra pairs. |
| npm.cmd run ripple -- --base HEAD --head HEAD | 0 | Exact-ref CLI smoke check selected zero affected routes. Actual identical replay requires --all. |
| node --test packages/cli/test/check.test.ts | 0 | Six tests covered configuration, nested application folders, provider routing, parent routes, environment filtering, missing flows and wrong-screen coverage. |
| node --test packages/tracer/test/trace.test.ts | 0 | 19 entries including configured route deletion. |
| node --test packages/action/test/analyze.test.mjs | 0 | Six tests including divergent merge-base selection, cross-route feedback and untrusted route labels. |
| python -B -m unittest discover -s packages/action/test | 1 then 0 | Requiring an attempt broke historical direct render callers. Kept the optional rendering argument and supplied the actual attempt from publication. All 17 tests passed. |
| npm.cmd run test:catalog | 1 | In case-d2zdb2, the identical case was clear and the title change had one intended finding. The scope assertion caught discovery falling back to both routes because provideRouter was inside a providers array. The tracer now recognizes that shape. |

The local report and image fixtures in the browser tests exercise trust checks independently of GitHub. The PR workflow uses the analyzer on the base commit. The introducing PR therefore exercises the earlier booking analyzer. The replay token grants read access only. The checked-out builds still execute code and require disposable infrastructure without secrets.

The coordinator verified playback of the local sample recording. The local files under test-results/release are local-sample-desktop.png, local-sample-mobile.png and local-sample.webm. See the [demo script](DEMO.md). No hosted verification or submission was performed.


## Final local checks after adapter review

The coordinator ran the following commands from the worktree root. Some checks overlapped the catalog measurements. Timings are observations from a shared machine.

| Command | Exit | Result |
| --- | --- | --- |
| npm.cmd run lint | 0 | Angular diagnostics, benchmark syntax and whitespace checks passed. |
| npm.cmd test | 0 | 52 Node and four Angular tests passed. |
| python -B -m unittest discover -s packages/action/test | 0 | 17 tests passed. |
| node --test packages/action/test/analyze.test.mjs | 0 | Six adapter tests passed. |
| npm.cmd run test:report | 0 | 56 Chromium cases across desktop and mobile, RIPPLE_REPORT_PORT=4222. |
| npm.cmd run build | 0 | Booking and Overview production builds passed. |
| node packages/action/src/analyze.mjs <temporary-output-directory> | 0 | A synthetic PR event at f6bf621 for both revisions produced matching summary revisions and explicitly reported zero journeys. |
| node <ripple>/packages/cli/src/check.ts --config ripple.json --base HEAD~1 --head HEAD --intent /a | 0 | A temporary external repository with a documentation edit selected zero routes and recorded both exact revisions. |
| Same external command with --all | 2 | Intentionally missing journey produced an incomplete report with the route marked not checked. |

The independent trust reviewer cleared the nested application folder and route-parent fixes. The earlier review also confirmed displayed image verification and checks for superseded replay attempts. These results do not establish atomic freshness or live GitHub behavior.

## Catalog and release verification

On 20 December 2026 the coordinator took over as sole writer after the implementation agent stopped. The earlier catalog run case-IYtKLg saved four measurements before its exit status became unavailable. The final command used the stronger route, revision, screenshot and coverage assertions. All commands ran at the Ripple worktree root.

| Command | Exit | Result |
| --- | --- | --- |
| npm.cmd run test:flows | 0 | 10 booking browser cases passed in 27.6 seconds. |
| npm.cmd run ripple -- --base HEAD --head HEAD --all | 0 | Both revisions resolved to f6bf621. All four booking routes passed on each build, with zero findings in run-aAcu6w. |
| npm.cmd run test:catalog | 0 | All four cases passed in case-bqFb5z. Automated fixture setup took 32.04 seconds, including the locked install. |
| Playwright Chromium public sample check | 0 | Four cards, two screens with possible side effects. The deployed sample lacked the local label. The public root and sample JSON returned HTTP 200. |

| Catalog case | Compiler seconds | Ripple seconds | Observed result |
| --- | ---: | ---: | --- |
| Identical | 1.49 | 95.26 | Both routes checked. Zero findings. |
| Intended title | 1.83 | 92.76 | Only /catalog checked. One intended visual change. |
| Shared price | 1.72 | 94.25 | One intended catalog change and two basket checkpoints with an outside-intent visual change. |
| Interrupted checkout | 1.59 | 99.73 | Base basket passed. Head basket errored after the subtotal. Both subtotal and flow-error screenshots survived. The verdict was incomplete. |

The new fixture had no prior browser suite. Its baseline was Angular compilation with ngc -p tsconfig.json --noEmit. All four builds compiled. The compiler missed the single shared regression and Ripple caught it. Both had zero false alarms on the two controls. The interrupted case is counted separately. Setup excludes human integration time. This exercise measures a small local fixture using the workspace lockfile. The completed frozen benchmark predates adapter extraction.

The [public sample](https://sugavanesh12.github.io/ripple/?report=replay/report.json) is historical evidence. Verification of a deployed current PR, refresh on a changed attempt, and live comment publication remain planned. No deployment or submission was performed.

## December 21 post-merge verification

The approved 37 files were committed as c41f987. The main worktree fast-forwarded from 77a3867 to 9dd5ed2 with git pull --ff-only origin main. The tree matches the reviewed head. [PR #12](https://github.com/Sugavanesh12/ripple/pull/12) merged before the publisher looked up the open PR. Its [Pages deployment](https://github.com/Sugavanesh12/ripple/actions/runs/50841009007) succeeded.

All commands ran from the indicated worktree root. The follow-up used codex/verify-live-base based on 9dd5ed2.

| Command | Merged main | Local follow-up |
| --- | --- | --- |
| npm.cmd ci --ignore-scripts --no-audit --no-fund --prefer-offline | Existing dependencies | 0, 338 packages |
| npm.cmd run lint | 0 | 1 on mismatched response tuple, 0 after correction |
| npm.cmd test | 0, 52 Node and 4 Angular | 0, 52 Node and 4 Angular |
| python -B -m unittest discover -s packages/action/test | 0, 17 | 0, 18 |
| node --test packages/action/test/analyze.test.mjs | 0, 6 | 0, 6 |
| npm.cmd run test:report | 0, 56 at port 4222 | 0, 58 at port 4224 |
| npm.cmd run test:flows | 0, 10 | Main only |
| npm.cmd run build | 0, both apps | 0, both apps |
| npm.cmd run benchmark | 0, run-9wJMLi, 507.26 seconds | Main only |

The frozen benchmark caught 12 of 15 bugs, missed B11 and left B06 and B12 incomplete. All four controls were safe. There were three missed pairs and two extra pairs. Catalog measurements above are from the reviewed tree before merge.

The approved [PR #9 edit](https://github.com/Sugavanesh12/ripple/pull/9) triggered [run 50842084303](https://github.com/Sugavanesh12/ripple/actions/runs/50842084303) with base 551dd6a while main was at 9dd5ed2. The older analyzer omitted base proof. The [publisher](https://github.com/Sugavanesh12/ripple/actions/runs/50842370897) left the December 18 comment in place. No stale badge was observed.

[Draft PR #13](https://github.com/Sugavanesh12/ripple/pull/13) changed only the step 4 label. The [replay](https://github.com/Sugavanesh12/ripple/actions/runs/50843088293) compared 9dd5ed2 with 22900d0. The [publisher](https://github.com/Sugavanesh12/ripple/actions/runs/50843351604) posted [one comment](https://github.com/Sugavanesh12/ripple/pull/13#issuecomment-7918626820) with 1/1 checked, two intended changes, zero outside intent. The public root went from waiting to verified at load on attempt 1. The independent browser check confirmed desktop and mobile rendering, PR identity, description digest and 16/16 checksums. Direct access opened with no verification badge. The trace includes step-4.ts directly linked to its lazy route, with no intermediate screen file or patch text. Hosted captures are in the main worktree under test-results/release/hosted-pr13-desktop.png and hosted-pr13-mobile.png.

Before the local fix, three desktop regressions for legacy, absent and stale evidence failed, and a stale PR fixture permitted a verdict. The local Overview and publisher now check the branch tip separately. Independent source re-review passed. This extra guard has only local coverage. Separate API reads still allow later changes. Hosted retry drift and recovery on the same PR remain unverified.

## December 22 freshness verification

The local main worktree fast-forwarded from 9dd5ed2 to 9ca02d9 via git pull --ff-only origin main. Commit 066c6db is the second parent of the merge, and the two trees match. The [main push deployment](https://github.com/Sugavanesh12/ripple/actions/runs/50846481746) completed successfully. [PR #14](https://github.com/Sugavanesh12/ripple/pull/14)

Independent source inspection confirmed the planned Overview check against the live main branch, manual recovery for missing or legacy evidence, and the publisher guard before staging a report or writing a verdict. Both publisher jobs have contents read permission. Changed-line evidence remains a separate task. Separate GitHub reads and writes leave a time window in which the branch can change.

Playwright confirmed that the public root read /branches/main successfully, showed "The report is behind main" for draft PR #13, and offered an Open PR #13 link. The direct report still opened as a historical snapshot without a verification badge. The browser logged an unrelated root favicon 404. [Live Overview](https://sugavanesh12.github.io/ripple/) and [historical report](https://sugavanesh12.github.io/ripple/?report=reports/pr-13/report.json)

At the first check, PR #13's comment was still dated December 21 and linked to attempt 1 of run 50843088293. PR #14's comment reported 4/4 checked on attempt 1 of run 50845153117. GitHub posted that comment before the merge, so it does not exercise the newly deployed publisher. [PR #13 comment](https://github.com/Sugavanesh12/ripple/pull/13#issuecomment-7918626820) and [PR #14 comment](https://github.com/Sugavanesh12/ripple/pull/14#issuecomment-7919066351)

With user approval, a verification note was appended to draft PR #13 while keeping its step-4 intent. [Replay 50981302127](https://github.com/Sugavanesh12/ripple/actions/runs/50981302127) succeeded with stale base 9dd5ed2. [Publication run 50981471257](https://github.com/Sugavanesh12/ripple/actions/runs/50981471257) succeeded, including the comment job. Afterward, the public index and the single existing Ripple comment still pointed to run 50843088293, attempt 1. The comment retained its December 21 16:14:51 UTC timestamp. The live homepage showed waiting with zero cards and a recovery link. This confirms stale evidence and verdicts were withheld on a real replay. A fresh publication from the new base was outside this stale replay check.

All commands below ran from the main worktree root on 9ca02d9. The first attempt to launch local verification hit the automatic approval service usage limit. A later retry ran successfully.

| Command | Exit | Result |
| --- | --- | --- |
| npm.cmd run lint | 0 | Angular diagnostics, benchmark syntax and Git whitespace checks passed. |
| npm.cmd test | 0 | 52 Node and four Angular tests passed. |
| python -B -m unittest discover -s packages/action/test | 0 | 18 publisher and Pages tests passed. |
| node --test packages/action/test/analyze.test.mjs | 0 | Six Action adapter tests passed. |
| npm.cmd run test:report | 0 | 58 Chromium tests passed at desktop and mobile sizes using RIPPLE_REPORT_PORT=4222. |
| npm.cmd run test:flows | 0 | 10 booking flows passed. |
| npm.cmd run build | 0 | Booking and Overview production builds passed. |
| npm.cmd run benchmark | 0 | Run run-12IV5S completed in 441.39 seconds. Caught 12 of 15 bugs. B11 missed, B06 and B12 incomplete, all four controls safe, zero false alarms, three missed pairs and two extra pairs. |

The independent browser agent reproduced the live refusal and recovery link at desktop width 1440 and mobile width 375. Both historical direct reports opened.

## December 22 changed-line evidence

Branched codex/live-changed-lines from main at 9ca02d9 with the prior evidence-log update. The report contract and Overview already accepted and rendered patches as plain text. The tracer emitted only file status and paths. It now emits bounded unified hunks from the immutable comparison commits, using literal pathspecs and without launching external diff or text conversion. The byte limits are 8 KiB per file and 128 KiB per report. Binary, unavailable, truncated and text-free changes have explanatory notes. A pure rename has no changed lines when examined within the report budget.

The initial fixture placed its pure rename after the report budget was exhausted. Independent review reproduced that Git can report R100 for a rename with reordered lines. The final implementation reads the diff for renames within the budget. The fixture tests both pure and reordered renames before testing budget exhaustion. Independent source review and a separate tracer check against the historical PR #13 SHAs confirmed the actual hunk.

| Command | Exit | Result |
| --- | --- | --- |
| npm.cmd run lint | 0 | Angular, script syntax and Git whitespace checks passed after the correction. |
| npm.cmd test | 1 then 0 | Initial fixture ran its pure rename after exhausting the budget. Final run passed 53 Node and four Angular tests. |
| python -B -m unittest discover -s packages/action/test | 0 | 18 tests passed. |
| node --test packages/action/test/analyze.test.mjs | 0 | Six Action adapter tests passed. |
| npm.cmd run test:report | 0 | 58 Chromium tests passed with RIPPLE_REPORT_PORT=4222. |
| npm.cmd run build | 0 | Both production builds passed. |
| npm.cmd run benchmark | 0 | run-gYQUJ9 finished in 419.43 seconds. Twelve caught, B11 missed, B06 and B12 incomplete, four controls safe, zero false alarms. |
| node packages/action/src/analyze.mjs with a local PR #13 event | 0 | Compared 9dd5ed2 to 22900d0 and checked only step 4. Two intended changes and zero possible side effects. The report has the old and new labels and the original line numbers. |
| Pages archive validator against the generated report | 0 | Preserved report bytes across a 16-file package. |
| Playwright against the generated report in the built Overview | 0 | At 1440 px and 375 px, both labels appeared as literal diff lines with one screen card. |

Commands ran from the Ripple worktree root. The [historical hosted report](https://sugavanesh12.github.io/ripple/?report=reports/pr-13/report.json) predates this producer. Hosting verification requires a new replay from a base that includes the fix.

## December 22 hosted changed-line verification

The main worktree fast-forwarded from 9ca02d9 to 4612cdf via git pull --ff-only origin main. The merge includes b335dbd and has the same tree. The [main Pages deployment](https://github.com/Sugavanesh12/ripple/actions/runs/51009871039) succeeded. The [PR #15 replay](https://github.com/Sugavanesh12/ripple/actions/runs/50985473816) used pre-fix base 9ca02d9.

Independent checks confirmed that existing public PR #13 and PR #15 reports still open and lack patch text. With user approval, [draft PR #16](https://github.com/Sugavanesh12/ripple/pull/16) was opened from 4612cdf at head 9b436ff. Its sole change is the step 4 label from Total due to Total due today, with step 4 intent.

[Replay 51010293215](https://github.com/Sugavanesh12/ripple/actions/runs/51010293215) succeeded on attempt 1. The [Pages and comment workflow](https://github.com/Sugavanesh12/ripple/actions/runs/51010549884) published the report and a [Ripple comment](https://github.com/Sugavanesh12/ripple/pull/16#issuecomment-7943292028). The comment recorded 1/1 checked, two intended changes and zero possible side effects. It links to the [report archive](https://github.com/Sugavanesh12/ripple/actions/runs/51010293215/artifacts/17526477995).

The fresh index points to the approved base, head, run and attempt. The public report JSON matched its indexed SHA-256 and included an untruncated hunk at line 16 with the removed and added label. Chromium at widths 1440 and 375 rendered each line as plain text both on the verified homepage and on the direct report. The homepage showed PR #16 verified at load. The direct report had no freshness badge. [Live Overview](https://sugavanesh12.github.io/ripple/) and [direct report](https://sugavanesh12.github.io/ripple/?report=reports/pr-16/report.json)

The two subagents independently confirmed the merge, deployment, report metadata and replay artifact. After a service usage-limit interruption, the browser agent independently confirmed all four rendered checks, no horizontal overflow, all 16 published file checksums and the PR description digest.

| Command from main worktree at 4612cdf | Exit | Result |
| --- | --- | --- |
| npm.cmd run lint | 0 | Lint and whitespace checks passed. |
| npm.cmd test | 0 | 53 Node and four Angular tests passed. |
| python -B -m unittest discover -s packages/action/test | 0 | 18 publisher and Pages tests passed. |
| node --test packages/action/test/analyze.test.mjs | 0 | Six Action adapter tests passed. |
| npm.cmd run test:report | 0 | 58 Chromium tests passed using RIPPLE_REPORT_PORT=4222. |
| npm.cmd run test:flows | 0 | 10 booking browser cases passed. |
| npm.cmd run build | 0 | Booking and Overview production builds passed. |
| npm.cmd run benchmark | 0 | run-3zpEvy completed in 885.64 seconds after the initial launch was blocked by the automatic approval service usage limit. Twelve caught, B11 missed, B06 and B12 incomplete, all four controls safe, zero false alarms. |

Hosted browser checks and captures completed on December 23 after the approval service became available. Desktop and mobile screenshots are saved locally under test-results/release as hosted-pr16-desktop.png and hosted-pr16-mobile.png.

## December 26 storytelling homepage

The linked Ripple worktree started from main at 26d8ff0 (PR #17) on `codex/storytelling-homepage`. The root uses the bundled planted-bug comparison. The ticket is an illustration. Its totals, the diff, the four route classifications and the before and after crops come from the saved replay. **Full report** opens that sample. **Developer view** opens current PR discovery and folder import. Explicit report URLs take precedence.

The user approved the story mockup, requested specialist review and asked to see desktop and mobile screenshots before committing. Separate agents worked on the sample adapter, browser coverage and compatibility review. Three simulated first-time reviewers looked at the rendered application from the perspectives of a judge, a mobile visitor and an Angular developer. They understood the £10 increase but wanted clearer context, bigger comparisons and an explanation of the missed and incomplete cases. A fourth simulated reviewer looked at the final desktop version as a small-team product lead. They would try a single checkout flow but highlighted the risk of unexercised interactions. These were simulated reviews, with no external customer interviews.

The revised opening explains the extra £10 without a bike and the two unexpected screens. The mobile view stacks the captures. Independent source review prompted stronger old-price contrast, an accessible price comparison, forced-colors support and a link to the verification that completed all four controls. The follow-up review found no serious remaining issue. It also caught the distinction between the unchanged rail fare and the increased booking total.

All commands below ran from the linked repository root using Node 24.16.0. Browser captures and build output remain ignored.

| Command | Exit | Observed result |
| --- | --- | --- |
| `npm.cmd run lint` | 0 | Angular compilation, script syntax and whitespace checks passed. |
| `npm.cmd test` | 0 | 53 Node and 4 Angular tests passed. |
| `npm.cmd run test:report` with `RIPPLE_REPORT_PORT=4222` | 0 | 62 Chromium cases across desktop and mobile, including the story, literal diff, keyboard selection, axe checks, explicit report priority, import and live evidence checks using fixtures. |
| `npm.cmd run test:flows` | 0 | 10 booking cases passed across desktop and mobile. |
| `python -B -m unittest discover -s packages/action/test` | 0 | 18 publisher and Pages tests passed. |
| `node --test packages/action/test/analyze.test.mjs` | 0 | Six Action tests passed. |
| `npm.cmd run build` | 0 | Booking and report production builds passed. |
| `node node_modules/@angular/cli/bin/ng.js build report-ui --base-href /ripple/ --output-path test-results/story-pages` | 0 | Built the local Pages preview. |
| `npm.cmd run benchmark` | 0 | Frozen run run-FjYXNC completed 19 cases in 614.94 seconds. Caught 12/15. B11 missed the unclicked reset. B06 timed out waiting for the confirmation request and B12 could not select the traveller control. All four controls were safe, with zero false alarms. Three expected route/signal pairs were missing and two extra pairs appeared in B04 and B13. |

A separate Playwright check served the local production files under the Pages path in Chromium. The first visual check found that the ticket badge overlapped the price bounds by up to two pixels. The spacing was corrected and covered by a regression assertion. The ad hoc check initially assumed one PR slider and then read the count before rendering finished. Waiting for both sliders and testing each with the keyboard passed. At widths 320, 375, 390, 768, 900, 1081, 1280 and 1440 there was no horizontal overflow. The homepage and sample made no discovery calls. Developer discovery used a simulated empty GitHub response. The direct PR #16 check used the public report and screenshots with the local application and showed the real label diff without a freshness badge.

Local production screenshots are under `test-results/release/story-*.png`. The story has not been deployed. Hosted verification and comparison of a future commit against its parent are **planned**. At local review, the changes were uncommitted. The user subsequently approved these 15 files for a commit, branch push and draft PR against main. Merge and deployment remain on hold.

## December 28 merged homepage and live verification

[PR #18](https://github.com/Sugavanesh12/ripple/pull/18) merged into `main` at `fc0bc56`. From the clean linked Ripple worktree, `git switch main` and `git pull --ff-only origin main` succeeded. The first parent is `26d8ff0`. The second parent is the approved 15-file commit `7c45021`. The ancestry check exited 0 and the merge tree matched the feature commit. The [main Pages build and deployment](https://github.com/Sugavanesh12/ripple/actions/runs/52232514597) succeeded.

### Hosted checks

Three independent browser reviewers checked the public site without mocked responses.

- The [homepage](https://sugavanesh12.github.io/ripple/) showed the labelled booking example and illustrated £120 to £130 change at 1440×950 and 390×844. Keyboard users could open the saved code change and select all four screens, including at 320 px. All eight crops decoded. Trip and Review showed possible side effects. Travellers and Extras were intended. The homepage made no GitHub API requests and showed no horizontal overflow.
- [Developer view](https://sugavanesh12.github.io/ripple/?view=developer) correctly withheld the old PR #16 verdict at 1440×1000 and 375×812. It offered a recovery link to PR #16. Its saved base was `4612cdf`, behind the deployed `fc0bc56`. The sample opened four screens with two possible side effects. Return navigation worked. A missing favicon produced a cosmetic 404. The initial permission review for a local Node browser command timed out, so the reviewer used Playwright MCP. A separate Chromium check took the loaded page offline and imported the public replay folder. Four cards and eight images loaded without a verification badge. No PR was modified to generate fresh evidence. A live positive freshness check on this version remains **planned**.
- The [PR #16 report](https://sugavanesh12.github.io/ripple/?report=reports/pr-16/report.json) showed the literal line 16 edit from “Total due” to “Total due today”. The [PR #13 report](https://sugavanesh12.github.io/ripple/?report=reports/pr-13/report.json) explained that code lines were unavailable. Both showed one checked route and two intended changes, with six images and two keyboard-operated sliders each at 1440×1000 and 375×812. Neither claimed current verification. All 32 indexed files across these two reports matched their published SHA-256 values.
- A separate 1280×850 browser pass opened eight of the nine [indexed reports](https://sugavanesh12.github.io/ripple/reports/index.json) on its first attempt (exit 1). PR #13 timed out after 18 seconds and passed on retry (exit 0). All nine retained reports opened across those attempts.

The [PR #18 replay](https://github.com/Sugavanesh12/ripple/actions/runs/51983828395) checked four routes with zero findings. Its [comment](https://github.com/Sugavanesh12/ripple/pull/18#issuecomment-8099243174) linked the run and artifact only. The [pre-merge evidence staging job](https://github.com/Sugavanesh12/ripple/actions/runs/51983976539/job/160726692202) failed with HTTP 503 fetching a previously published file in `retain`. That deployment was skipped. PR #18 was absent from the index, and a manually constructed report URL returned 404 with “Check incomplete”. The later successful main deployment did not regenerate that PR report.

### Local checks on fc0bc56

Commands ran from the repository root with Node 24.16.0. The integration runs overlapped the benchmark, so timings describe this run only.

| Command | Exit | Result |
| --- | --- | --- |
| `npm.cmd run lint` | 0 | Angular, syntax and whitespace checks passed. |
| `npm.cmd test` | 0 | 53 Node tests and four Angular tests passed. |
| `python -B -m unittest discover -s packages/action/test` | 0 | 18 publisher and Pages tests passed. |
| `node --test packages/action/test/analyze.test.mjs` | 0 | Six analyzer tests passed. |
| `npm.cmd run test:report` with `RIPPLE_REPORT_PORT=4222` | 0 | 62 desktop and mobile Chromium tests passed. |
| `npm.cmd run test:flows` | 0 | 10 booking browser tests passed. |
| `npm.cmd run build` | 0 | Booking and report production builds passed. |
| `npm.cmd run ripple -- --base 26d8ff038e0969038c65fe6e05f0b3bbb111c988 --head fc0bc568eff91c7cd2dc87f5af56bd80a50942fb` | 0 | No intent. Global and unresolved changes selected all four booking routes. Both revisions passed all four with nine checkpoints each. Zero findings and no diagnostics in run-vxRrir. |
| `npm.cmd run test:capture` | 0 | Five tests passed. Identical booking builds had no differences. A planted shared change with step 2 intent flagged the step 4 total. Request, console, accessibility and delayed-update attribution checks passed. |
| `npm.cmd run benchmark` | 0 | Frozen run `run-HRybzU` completed 19 cases in 544.16 seconds. Caught 12 of 15 bugs. B11 missed the unclicked reset. B06 timed out waiting for a request and B12 could not select the traveller control. All four controls passed with zero false alarms. Three expected route and signal pairs were missing and two additional pairs appeared in B04 and B13. |
| `npm.cmd run test:catalog` | 0 | All four scenarios passed in `case-uGjbJe`. Identical builds had no differences. The title edit stayed on the intended catalog route. The shared price change reached the basket. The interrupted checkout was incomplete and preserved the subtotal and error screenshots. Setup took 32.9 seconds. Ripple took 100.03, 85.78, 85.72, 92.86 seconds respectively. |

## December 28 report publication retries

Branched `codex/retry-report-publication` from `main` at `fc0bc56` and preserved the earlier PR #18 verification above. The [failed staging job](https://github.com/Sugavanesh12/ripple/actions/runs/51983976539/job/160726692202) stopped at the first HTTP 503 while copying a retained public file.

Each public index, JSON or PNG download now gets up to three attempts in total for HTTP 503, a read timeout or a wrapped connection timeout. Ripple closes HTTP errors before waiting one second and then two seconds. Successful files are not downloaded again. The same size limits, checksums, redirect rules and report retention limits still apply. An initial index 404 retains the existing first-deployment behavior. A 404 following a transient error cannot reset the index. An initial 404 on an established site remains a risk because it is indistinguishable from a missing first index.

Only staging reads changed. A persistent outage stops staging before the new index is written. No workflow permissions, comment writes or deployment steps changed. The PR artifact remains the fallback. These local checks did not publish PR #18 or deploy the fix.

| Command from the linked repository root | Exit | Observed result |
| --- | --- | --- |
| `python -B -m unittest discover -s packages/action/test -p test_pages_evidence.py` | 1 then 0 | The original publisher failed the four new 503 regression tests. The first revision then failed a new timeout regression. All 11 Pages tests passed with the final changes, including the mixed 503, timeout and 404 sequence and a one-byte size overrun. |
| `npm.cmd run lint` | 0 | Angular, syntax and whitespace checks passed. |
| `npm.cmd test` | 0 | 53 Node and four Angular tests passed. |
| `python -B -m unittest discover -s packages/action/test` | 0 | 24 publisher and Pages tests passed after adding the timeout and remaining-byte checks. |
| `node --test packages/action/test/analyze.test.mjs` | 0 | Six analyzer tests passed. |
| `npm.cmd run test:report` with `RIPPLE_REPORT_PORT=4222` | 0 | 62 desktop and mobile browser cases passed. |
| `npm.cmd run test:flows` | 0 | Ten booking browser cases passed. |
| `npm.cmd run build` | 0 | Both production builds passed. |
| `npm.cmd run benchmark` | 0 | Run `run-uvJEo9` completed all 19 frozen cases in 437.63 seconds. Twelve of 15 bugs caught, B11 missed, B06 and B12 incomplete, four safe controls and zero false alarms. |

Independent source review found no blocking regressions. Two separate inline Python probes (`python -B -`, exit 0) exercised eight offline cases and seven loopback HTTP cases. They checked per-file retries, response cleanup, redirect rejection, missing files, exhausted retries, checksums and byte limits. The initial offline probe assumed a filesystem order and was corrected to check delays by path. An additional loopback timeout probe was stopped without a result. Three mixed-error probes at the HTTP opener boundary passed with a single three-attempt budget. No external publication was triggered.

A local staging rehearsal (`python -B -`) packaged the saved `run-t0CD13` comparison for PR #18 and used the public Pages archive as a read-only source. The initial attempt recovered from a simulated 503 on a PR #16 image but then stopped on a real 20-second read timeout (exit 1). The revised run recovered from the simulated 503 and four real timeouts on screenshots from PRs #9, #12, #11 and #10 (exit 0). It kept the nine existing index entries unchanged, added the local candidate and verified the SHA-256 values of all 175 staged files across ten reports. Output stayed in a temporary directory. Hosted verification after merge is **planned**.

## December 29 publication after PR 19

From the clean Ripple worktree root, `git switch main` and `git pull --ff-only origin main` succeeded. Local main and origin/main matched merge `c1b72e10b9fcba60d2f781215c18bdf528a2dbbb`. The first parent was `fc0bc568eff91c7cd2dc87f5af56bd80a50942fb`. The second parent was the approved PR head `0029985b7ae78430e41f72fb59b80799eab52003`. `git merge-base --is-ancestor 0029985 HEAD` exited 0 and `git diff --stat 0029985 HEAD` showed no changes.

[Pages run 52573746934](https://github.com/Sugavanesh12/ripple/actions/runs/52573746934) staged the archive, built and deployed successfully. The comment job was skipped on the main push. There was no retry message in the staging log. Recovery from a real hosted 503 remains unverified.

- Read-only Chromium checks (`node --input-type=commonjs -`, exit 0) loaded the [homepage](https://sugavanesh12.github.io/ripple/) and all four screen cards. At 390 pixels wide the page had no horizontal overflow. The [labelled sample](https://sugavanesh12.github.io/ripple/?report=replay/report.json) showed two screens with possible side effects.
- The [PR #19 comment](https://github.com/Sugavanesh12/ripple/pull/19) linked to the [published snapshot](https://sugavanesh12.github.io/ripple/?report=reports/pr-19/report.json) for run `52347347924`, attempt 1. Both showed four checked routes and no side effects. This snapshot predates the merge.
- [PR #16](https://sugavanesh12.github.io/ripple/?report=reports/pr-16/report.json) showed the intended step 4 edit from `Total due` to `Total due today`. The [developer view](https://sugavanesh12.github.io/ripple/?view=developer) correctly withheld a current verdict because #16 was behind main. No new PR or replay was triggered.
- A temporary local staging run (`python -B -`, exit 0) used the merged `retain` function and the public archive. A simulated HTTP 503 on the first request for `reports/pr-19/report.json` caused a one-second retry. Only that file needed a second attempt. All ten index entries were unchanged and all 175 staged files matched their published SHA-256 values. PR #18's failed publication was not backfilled.

Checks ran from the repository root with Node 24.16.0. No route intent was declared for the merge.

| Command | Exit | Observed result |
| --- | --- | --- |
| `npm.cmd run lint` | 0 | Angular, syntax and whitespace checks passed. |
| `npm.cmd test` | 0 | 53 Node tests and four Angular tests passed. |
| `python -B -m unittest discover -s packages/action/test` | 0 | 24 publisher and Pages tests passed. |
| `node --test packages/action/test/analyze.test.mjs` | 0 | Six analyzer tests passed. |
| `npm.cmd run test:report` with `RIPPLE_REPORT_PORT=4222` | 0 | 62 desktop and mobile browser cases passed. |
| `npm.cmd run test:flows` | 0 | Ten booking browser cases passed. |
| `npm.cmd run build` | 0 | Both production Angular builds passed. |
| `npm.cmd run ripple -- --base fc0bc568eff91c7cd2dc87f5af56bd80a50942fb --head c1b72e10b9fcba60d2f781215c18bdf528a2dbbb` | 0 | Run `run-fDoXWk` selected all four routes. All passed on both builds with zero findings and no diagnostics. |
| `npm.cmd run benchmark` | 0 | Run `run-Y4WKMx` finished all 19 cases in 924.53 seconds. Ripple caught 12 of 15 planted bugs (80%), missed one and left two incomplete. All four safe controls passed with zero false alarms. |
| `npm.cmd run test:capture` | 0 | All five tests passed. Identical builds gave zero findings in `run-pcTJZz`. With step 2 intent the planted shared fare change flagged the step 4 total in `run-3BB0MR`. The suite also checked request, console and axe signals and delayed updates across routes. |
| `npm.cmd run test:catalog` | 1 | In `case-UYY6i5` identical builds were clear. Both temporary `npm ci` commands failed during the intended-only case. The suite stopped at the coverage assertion before the shared and interrupted cases. |

### December 29 frozen benchmark

In `run-Y4WKMx`, Ripple caught **12 of 15 planted bugs** in the booking app, missed one and left two incomplete. All four safe controls passed with **zero false alarms**. The 19 cases took 924.53 seconds. [Earlier runs and per-case analysis](../benchmark/RESULTS.md#after-fix) cover the same frozen cases.

The frozen baseline and expectations hash matched `run-uvJEo9`, and all 19 case outcomes agreed. B11 was missed because replay never clicked Book another trip. B06 waited for POST after the change to GET. B12 could no longer locate the traveller control by its accessible label. Both timeouts counted as incomplete. Two additional step 4 signals appeared on caught bugs, a request change for B04 and a visual change for B13. Neither occurred on a safe control.

## December 30 catalog integration follow-up

The first catalog attempt crossed midnight. In `run-LlbFHC` the compiler passed, but both base and head reported installation errors for `/catalog` before capture. The comparison recorded 7,715.06 seconds elapsed. The saved diagnostics include a dependency deprecation warning and do not establish why the installs stopped. The assertion correctly rejected incomplete coverage.

On December 30, `npm.cmd run test:catalog` from the same root exited 0 on an isolated retry without code, test or dependency changes. All four scenarios in `case-gSRrJO` passed their assertions. Setup took 28.37 seconds. Times below cover the Ripple comparison for each case. The compiler passed all four.

| Case | Seconds | Result |
| --- | --- | --- |
| Identical | 72.31 | Clear with no findings across both routes. |
| Intended | 64.21 | Clear with a visual change confined to the intended catalog route. |
| Shared | 109.86 | Review required. The shared price change also affected the basket. |
| Interrupted | 99.77 | Incomplete as expected. The basket failed on head. Both the subtotal and error screenshots were present and nonempty. |

## December 30 live hackathon review

Five independent Codex reviewers checked the story, developer evidence, accessibility, PR freshness and project claims. These were agent reviews, not user research. The following results include direct checks against [the deployed site](https://sugavanesh12.github.io/ripple/) with installed headless Chromium and Playwright from the repository root (`node --input-type=commonjs -`, final checks exited 0). No publication, new PR or submission was triggered.

- All 13 homepage links resolved in the desktop review. The four story buttons matched their screen and captured totals after the view updated. The planted example showed two intended screens and two possible side effects. The public benchmark counts agree with the frozen run.
- All ten reports in the public index and the replay, archived sample and shared-state examples opened. All 39 available screen panels opened and closed, and 78 card images decoded. The initial probe read some panels before Angular updated. The repeated sweep waited for each panel to appear and disappear. PR #18 is absent from the index. Its missing report returned 404 and the UI showed Check incomplete.
- The replay's four sliders, full images, pixel differences, API, console, accessibility, code paths and raw findings were checked. All 12 full-image and difference links returned PNGs. This example demonstrates visual changes. The capture suite separately exercises other signals.
- Offline import rejected a folder missing report.json and preserved the existing verdict. The bundled shared-state folder then loaded locally with four checked routes, eight decoded crops, nine raw findings and no HTTP requests.
- Keyboard, touch emulation and reduced motion worked on the main story and sample. Axe reported no automatic WCAG A/AA violations on the homepage, sample, expanded review or PRs #11, #16 and #17. It left 11 to 13 contrast nodes per tested view for manual review. Full WCAG conformance, screen readers, physical devices, Firefox, WebKit and a fresh verified-current PR remain unverified.

### Issues found in the live review

1. The [docs-only PR #17](https://sugavanesh12.github.io/ripple/?report=reports/pr-17/report.json) says All clear and refers to checked screens with zero affected and zero checked. Explain that no screens were affected and no checks ran. Cover both the comment and the report.
2. Historical links such as [PR #16](https://sugavanesh12.github.io/ripple/?report=reports/pr-16/report.json) lack a prominent PR number and saved-snapshot label. The developer view correctly withheld a current verdict for this stale base.
3. All 92 file choices worked in the five multi-file reports. At 320 CSS pixels, PRs #10, #11, #12, #14 and #19 measured 323, 410, 387, 339 and 387 pixels wide respectively. PRs #11, #12 and #19 also overflowed at 375 pixels. A temporary browser-only test of `minmax(0, 1fr)` for the mobile impact map brought all five back to 320 pixels. The application files were unchanged.
4. Returning from the full image closed the selected evidence panel in Chromium. The first narrow-screen navigation probe timed out on the hidden Benchmark shortcut (exit 1). At 320 pixels only the brand and Developer view were visible in the header. Scrolling to the benchmark worked, but the direct GitHub link is also hidden on mobile.
5. The opening could identify the Angular PR workflow sooner. The verified benchmark link lands on a longer PR #16 section. The README still describes the deployed story in future tense. These are review suggestions, not completed fixes.

## December 30 review fixes

Branched from `main` at `c1b72e1` after checking it matched `origin/main`. The working tree retained the post-merge and hackathon review evidence above. The benchmark anchor targets the December 29 run. That new heading will only be available on GitHub after merge.

- A completed zero-route trace now says **No affected screens** in the UI, the GitHub job summary and the comment. The UI explains that no screen checks ran. Missing coverage, failed traces and contradictory evidence remain incomplete. Historical PR links show the PR number and **Saved snapshot**. Only live discovery can display **verified at load**.
- The homepage now explains the Angular PR workflow, keeps the project and benchmark navigation visible on mobile and links directly to the PR #16 report alongside its discussion. The README describes the deployed story in present tense.
- The mobile impact map fits long file names. Back restores the expanded screen for hosted images when the report revisions match. For imported and checksum-verified reports, full images open separately so their object URLs stay valid.
- Independent reviewers exercised the local production build with existing public PR data. They checked PRs #10, #11, #12, #14, #16, #17 and #19, the missing #18 report, keyboard and touch, reduced motion, and image return. The mobile header and impact maps fit 320, 375 and 390 CSS pixels. Manual contrast sampling found white ticket text as low as 4.07:1 over the illustration. Solid backing brought the text contrast to 12.79:1.

Commands ran at the repository root using Node 24.16.0. The report suite used `RIPPLE_REPORT_PORT=4222`. The tracer tests run within `npm.cmd test`.

| Command | Exit | Result |
| --- | --- | --- |
| `npm.cmd run test:report -- --project=desktop --grep 'zero affected\|long changed\|returning from\|direct PR report\|story navigation'` | 1 | Four new checks reproduced the original snapshot, zero-route, overflow and image return issues. The updated navigation already passed. |
| `npm.cmd run lint` | 0 | Angular template and TypeScript checks, script syntax and Git whitespace checks passed. |
| `npm.cmd test` | 0 | 55 Node and four Angular tests passed. |
| `python -B -m unittest discover -s packages/action/test` | 0 | All 27 tests passed. The publisher reviewer first reproduced two failing cases. |
| `node --test packages/action/test/analyze.test.mjs` | 0 | Seven tests passed, including the zero-route job summary. |
| `npm.cmd run test:report` | 0 | 70 desktop and mobile cases passed, including navigation, browser Back, verified image handling, zero-route errors and long file choices. |
| `npm.cmd run test:flows` | 0 | Ten booking cases passed. |
| `npm.cmd run build` | 0 | Booking and report production builds passed. |
| `npm.cmd run test:catalog` | 0 | All four scenarios passed in `case-vOxSmK`. Setup took 36.51 seconds. Identical and intended took 105.39 and 115.30 seconds and were clear. Shared took 115.90 seconds and flagged the basket. Interrupted took 133.82 seconds and retained incomplete evidence as expected. |
| `npm.cmd run test:capture` | 0 | Five tests passed, including the identical control (`run-aTAZGT`), planted shared fare change (`run-0yB4jf`), API, console, axe and delayed route attribution. |
| `npm.cmd run benchmark` | 0 | `run-NlLDrH` took 660.76 seconds. All 19 case outcomes, baseline and expectations hash matched `run-Y4WKMx`. Caught 12 of 15 bugs, missed B11, incomplete B06 and B12. All four controls were safe with zero false alarms. B04 also changed the request and B13 changed the layout. |
| `git diff --check` | 0 | No whitespace errors. Screenshots and build output stayed outside the tracked diff. |

Read-only Playwright probes (`node --input-type=commonjs -`) loaded the local production build on loopback, using public PR files for historical views. The first desktop-to-mobile screenshot probe reused a disposed browser response and exited 1. Resetting the response cache between contexts fixed the probe. The final run exited 0 and verified the desktop and mobile verdicts, the impact map file picker, failed-trace messaging and label contrast. Independent probes waited for image decoding before closing Chromium. The PR #16 homepage link opened the retained report separately from its GitHub discussion.

These checks used Chromium and viewport emulation. They do not establish full accessibility conformance, physical-device or screen-reader support. Verification of the new UI on Pages and of a real updated PR comment is **planned** after an authorized merge and deployment.

## December 30 PR 20 on main and Pages

From the clean Ripple worktree root, `git switch main` and `git pull --ff-only origin main` exited 0. Local main and origin/main matched [merge 1dbaf4f](https://github.com/Sugavanesh12/ripple/commit/1dbaf4f531aa0f0a3ee9f996eca2936dca23966a). Its first parent was `c1b72e1` and its second parent was the approved [PR #20](https://github.com/Sugavanesh12/ripple/pull/20) head `6ba0f58`. `git merge-base --is-ancestor 6ba0f585225b617b02ebd338726dba5d00b55e4e HEAD` exited 0. `git diff --stat 6ba0f58 HEAD` showed no changes.

[Pages run 52718563571](https://github.com/Sugavanesh12/ripple/actions/runs/52718563571) staged evidence and deployed successfully. The main push skipped the comment job. The [PR #20 comment](https://github.com/Sugavanesh12/ripple/pull/20#issuecomment-8216000531), [replay](https://github.com/Sugavanesh12/ripple/actions/runs/52717934453) and [saved report](https://sugavanesh12.github.io/ripple/?report=reports/pr-20/report.json) agreed on 4/4 checked and zero changes. A read-only archive check (`python -B -`, exit 0) preserved all 11 entries and verified 194 file checksums in temporary storage. No retries were needed.

### Live review

Three independent reviewers checked the deployed site. Additional Playwright checks used `node --input-type=commonjs -` from the repository root and exited 0.

- The public [homepage](https://sugavanesh12.github.io/ripple/) explained the Angular PR workflow. All four story controls, the benchmark anchor, public README, PR #16 discussion and [direct snapshot](https://sugavanesh12.github.io/ripple/?report=reports/pr-16/report.json) opened. The sample showed the two unexpected screens. PR #16 showed the intended step 4 label edit. Its direct file edit has no intermediate screen file, so the generic path message could be clearer.
- All 11 retained PRs showed the correct saved-snapshot label. These and three example reports opened, all 43 panels expanded and collapsed, and 86 preview images decoded. No horizontal overflow appeared at 320, 375 or 1366 CSS pixels. Back restored the open evidence on PR #16 and the sample. Offline folder import rejected a missing report and then loaded nine raw findings with zero HTTP requests. A full-image tab preserved the imported panel.
- At 320 and 375 pixels the five header links were visible. Keyboard focus, touch selection, reduced motion and the slider worked. The ticket label measured 12.79:1. Eighteen axe scans returned zero automatic violations with 9 to 15 contrast nodes per scan left for manual inspection. Physical devices, screen readers and full WCAG conformance remain unverified.
- The [PR #17 report](https://sugavanesh12.github.io/ripple/?report=reports/pr-17/report.json) said **No affected screens** and **No screen checks ran**. The older comment still uses the earlier wording. A new zero-route job summary and comment are covered by tests and await a qualifying live run. [Developer view](https://sugavanesh12.github.io/ripple/?view=developer) withheld a current verdict because the latest qualifying PR was behind main. No new PR or replay was requested.

### Verification on merged main

Commands ran at the repository root with Node 24.16.0. No route intent was specified for the merge.

| Command | Exit | Observed result |
| --- | --- | --- |
| `npm.cmd run lint` | 0 | Angular, syntax and whitespace checks passed. |
| `npm.cmd test` | 0 | 55 Node tests including the tracer and four Angular tests passed. |
| `python -B -m unittest discover -s packages/action/test` | 0 | 27 publisher and Pages tests passed. |
| `node --test packages/action/test/analyze.test.mjs` | 0 | Seven analyzer tests passed. |
| `npm.cmd run test:report` with `RIPPLE_REPORT_PORT=4222` | 0 | 70 desktop and mobile report cases passed. |
| `npm.cmd run test:flows` | 0 | Ten booking browser cases passed. |
| `npm.cmd run build` | 0 | Both production builds passed. |
| `npm.cmd run ripple -- --base c1b72e10b9fcba60d2f781215c18bdf528a2dbbb --head 1dbaf4f531aa0f0a3ee9f996eca2936dca23966a` | 0 | Run `run-qTHFsX` selected all four routes and completed nine checkpoints per build with zero findings or diagnostics. |
| `npm.cmd run test:catalog` | 0 | All four scenarios passed in `case-7a58de`. Setup took 35.26 seconds. Identical and intended changes were clear in 116.89 and 96.27 seconds. The shared edit flagged the basket in 109.24 seconds. Interrupted checkout was incomplete in 92.27 seconds and retained the subtotal and error screenshots. |
| `npm.cmd run test:capture` | 0 | Five tests passed. Identical builds had zero differences in `run-VwNV3J`. With step 2 declared as intended, `run-mjmpFF` flagged the planted fare change on step 3 (£240 to £250) and step 4 (£120 to £130). Request, console, axe and delayed route attribution checks passed. |
| `npm.cmd run benchmark` | 0 | `run-e8LWjq` finished 19 cases in 528.54 seconds with the same frozen baseline, expectations hash and outcomes as `run-NlLDrH`. Caught 12 of 15 bugs (80%). All four controls were safe, with zero false alarms. |
| `git diff --check` | 0 | Only this log changed in tracked files. |

B11 was missed because replay never clicked Book another trip. B06 timed out waiting for POST and B12 timed out locating the traveller control. Both were incomplete. B04 also produced a step 4 request change and B13 a step 4 visual change. These demo-specific results do not predict performance on other applications.

### Submission readiness

No blocking issue was found for the public demo. Use the homepage as the primary link and PR #16 as a saved, intended-only example. The separate local submission draft and fresh screenshots are in the ignored release folder. The older draft is preserved. Event-specific form fields, eligibility and submission acceptance have not been verified. No entry was submitted.

## December 31 Explore Ripple

The developer approved the interactive mockup and requested parallel implementation. Three agents worked on responsive styling, evidence extraction and Playwright coverage. A separate reviewer checked the integrated changes. The branch started at `3848578` on `main`. Model and effort refer to the two main implementation turns. No dependencies were added.

Explore sits between the booking story and the benchmark. The API example reads the saved `POST /api/confirm` body from the Review checkpoint on both revisions. Only Travellers was intended in that run. The visual example reuses the original Review crops from the separate replay that listed Travellers and Extras. Both show £120 changing to £130. The console and accessibility panels are curated benchmark excerpts with links to their frozen patches and results. The empty button is displayed as text.

The intended-only link opens the [saved PR #16 report](https://sugavanesh12.github.io/ripple/?report=reports/pr-16/report.json). Its changed line and observations showed “Total due” becoming “Total due today” at £120. The [bot comment](https://github.com/Sugavanesh12/ripple/pull/16#issuecomment-7943292028) showed one checked route, two intended changes and zero possible side effects. The snapshot can age out of the 20-report archive. The incomplete example opens the archived step 4 timeout. Developer view and direct report URLs keep their existing entry points.

### Local verification

Commands ran from the project root on `codex/explore-ripple`. Logs and screenshots are under ignored `test-results/explore-review/`. The first browser run and the corrected run are recorded separately. Independent checks continued after failures.

| Command | Exit | Observed result |
| --- | --- | --- |
| `npm.cmd run lint` | 0 | Passed before and after the accessibility correction. |
| `npm.cmd test` | 0 | 55 Node tests and 4 Angular tests passed. |
| `python -B -m unittest discover -s packages/action/test` | 0 | 27 Action tests passed. |
| `node --test packages/action/test/analyze.test.mjs` | 0 | 7 analysis tests passed. |
| `$env:RIPPLE_REPORT_PORT='4222'; npm.cmd run test:report` | 1, then 0 | First run had 77 passes and one desktop axe failure. All 78 passed on retry, including eight new Explore cases across two viewports. |
| `npm.cmd run test:flows` | 0 | 10 booking flows passed. |
| `npm.cmd run test:capture` | 0 | Five capture integration tests passed. |
| `npm.cmd run test:catalog` | 1 | The first identical-build check reported incomplete coverage. The isolated head install failed during `npm ci`. Its diagnostic preserved a deprecation warning but no conclusive underlying cause. Original evidence retained in `case-hL16sQ`. |
| `npm.cmd run test:catalog` | Interrupted | Retry `case-m7CmSb` saved the expected identical and intended results. The command session ended before the remaining results were recorded. |
| `npm.cmd run test:catalog` | 0 | Unchanged run `case-ewz1Ym` completed all four scenarios. Identical builds were clear (127.03 s), the intended edit was clear (96.30 s), the shared price flagged the basket (83.26 s), and the interrupted flow kept the basket evidence and reported incomplete (95.09 s). |
| `npm.cmd run build` | 0 | Booking and report UI production builds passed. |
| `npm.cmd run benchmark` | 0 | Run `run-PP7UWo` finished all 19 cases in 933.75 seconds as measured in its results file. |

The initial desktop selectors had an explicit accessible name that omitted the visible description. Removing the override lets each button use its rendered text. A regression assertion checks the accessible name against the visible text. The original story and Explore now have independent selection groups. The story test still requires exactly one pressed screen in its group.

A local Playwright check loaded the production assets at the `/ripple/` path. Switching all four examples at 320, 375, 390, 741, 800, 925, 926, 1024, 1280 and 1440 pixels produced no horizontal overflow or panel height changes at each width. Axe reported no violations in the four panels at 390 and 1440 pixels. Automated scans cover only part of accessibility. The API report showed one screen with a possible side effect. The visual report showed two. The archived report showed a possible side effect alongside its incomplete check.

All 19 outcomes matched the December 30 run with the same frozen expectations and baseline. Ripple caught 12 of 15 planted bugs, missed B11 because the flow never clicked Book another trip, and left B06 and B12 incomplete after the request and traveller locator timed out. B04 also showed an extra request and B13 an extra visual change. All four safe controls stayed clear. The B10 Extras checkpoint logged “Bike reservation validation failed” once after the change. The B13 Review total checkpoint gained one `button-name` violation. Both were absent at baseline. Results apply to the booking demo only.

Independent review found no blocking issues in the integrated changes or the desktop and mobile screenshots. The new section has only been checked locally. The developer approved these ten files for a branch push and draft PR only. A first-parent comparison is planned after the commit. Hosted verification awaits a release.

## December 31 PR 22 on main and Pages

[PR #22](https://github.com/Sugavanesh12/ripple/pull/22) merged at 10:43:36 UTC. A fast-forward pull moved the linked checkout from `3848578` to `88ad1be`. Its second parent is `a195676`, and the merge tree matches the reviewed tree. The repository was public. The [Pages build and deployment](https://github.com/Sugavanesh12/ripple/actions/runs/52950232778) succeeded.

### Hosted review

Three independent reviewers used fresh Chromium sessions on the [live homepage](https://sugavanesh12.github.io/ripple/). The examples refer to separate booking runs. The deployed JSON for the three bundled examples matched the Git blobs at `88ad1be`. The SHA-256 hashes of all three JavaScript files loaded by the live homepage matched the fresh local production build.

| Example | Public result |
| --- | --- |
| API request | [Shared-state replay](https://sugavanesh12.github.io/ripple/?report=shared-state/report.json) showed the Review confirmation request increasing from £120 to £130 for one traveller without a bike. Travellers was the only intended screen. |
| Console error | Selecting a bike logged “Bike reservation validation failed”. The link opened the [B10 patch](https://github.com/Sugavanesh12/ripple/blob/main/benchmark/patches/B10.patch). |
| Accessibility | The unnamed button appeared as literal code beside the axe rule `button-name`. The [B13 patch](https://github.com/Sugavanesh12/ripple/blob/main/benchmark/patches/B13.patch) and [historical results](https://github.com/Sugavanesh12/ripple/blob/main/benchmark/RESULTS.md#after-fix) opened. B10 and B13 are curated benchmark excerpts. |
| Visual change | Both Review crops matched the [visual replay](https://sugavanesh12.github.io/ripple/?report=replay/report.json). The report flagged two screens outside the intended Travellers and Extras routes. |
| Intended change | [PR #16](https://sugavanesh12.github.io/ripple/?report=reports/pr-16/report.json) showed the “Total due” to “Total due today” edit, one checked screen, two intended changes and no side effects. |
| Incomplete check | The [archived sample](https://sugavanesh12.github.io/ripple/?report=sample/report.json) showed a possible side effect and an incomplete check. The timeout expected £120 and saw £130. |
| GitHub automation | The [PR #16 comment](https://github.com/Sugavanesh12/ripple/pull/16#issuecomment-7943292028) opened at the correct anchor and agreed with the report. |

Desktop review opened 10 route cards across four reports, decoded 42 image elements and moved 11 sliders by keyboard. Chromium emulation at 320, 375 and 390 CSS pixels covered navigation, four story screens, keyboard selection, focus, stable panel heights and overflow. Axe found no violations in 12 Explore scans and three homepage scans. Some contrast checks needed manual review. Follow-up sampling found no Explore contrast blocker. Physical devices, screen readers and full WCAG conformance remain unverified.

All 214 files across 13 saved PR reports matched the published hashes on the first attempt. The [PR #22 snapshot](https://sugavanesh12.github.io/ripple/?report=reports/pr-22/report.json) compared `3848578` to `a195676`, checked all four booking routes and reported zero findings. No Ripple comment was visible on PR #22. The [publisher](https://github.com/Sugavanesh12/ripple/actions/runs/52950135003/job/163937922701) started its script at 10:43:59 UTC, after merge. This is consistent with its open-PR guard.

### Submission guidance

Use the bare homepage and select **Explore**. On fresh loads at 390 and 1440 pixels, `#explore` alone left the section below the fold. Starting at `?from=judge` also left the first Explore click at the top. Selecting Explore from the bare homepage worked at both widths. Developer view withheld stale PR #16 evidence as expected. No current verified PR success was observed. Saved PR links are subject to the 20-report retention limit.

### Verification on the merged revision

Commands ran from the repository root at `88ad1be`. The ignored folder `test-results/release/pr22-live/` holds local logs and screenshots of the public deployment.

| Command | Exit | Observed result |
| --- | --- | --- |
| `npm.cmd run lint` | 0 | Angular, syntax and diff checks passed. |
| `npm.cmd test` | 0 | 55 Node and 4 Angular tests passed. |
| `python -B -m unittest discover -s packages/action/test` | 0 | 27 Action tests passed. |
| `node --test packages/action/test/analyze.test.mjs` | 0 | 7 analysis tests passed. |
| `$env:RIPPLE_REPORT_PORT='4222'; npm.cmd run test:report` | 0 | 78 desktop and mobile cases passed. |
| `npm.cmd run test:flows` | 0 | 10 booking flows passed. |
| `npm.cmd run test:capture` | 0 | 5 capture checks passed. |
| `npm.cmd run test:catalog` | 0 | Four independent catalog scenarios passed in `case-Sbzsfk`. Identical builds (101.82 s) and the intended edit (79.98 s) were clear. A shared price edit flagged the basket (83.74 s). An interrupted flow retained partial basket evidence (93.41 s). |
| `npm.cmd run build` | 0 | Both booking and report UI production builds passed. |
| `npm.cmd run benchmark` | 0 | `run-ydNPiH` finished 19 cases in 589.27 seconds. All outcomes, the frozen baseline and the expectations digest matched `run-PP7UWo`. |
| `npm.cmd run ripple -- --base 38485786e098ee3bd9aff63a725a7a07b325aaa4 --head 88ad1bede2e344eaa8ef10e5c1624556e239531a` | 0 | First-parent run `run-0WXaIf` checked all four booking routes on both revisions. No intent was supplied. No findings or diagnostics. |
| `git diff --check` | 0 | Only this evidence log changed in tracked files. |

All 186 tests passed, plus four catalog scenarios. The booking benchmark caught 12 of 15 bugs. B11 needed a click outside the flow. B06 and B12 remained incomplete after the request and traveller locator timed out. B04 also triggered a request difference, and B13 also triggered a visual difference. No false alarms occurred in the four safe controls. These measurements apply to this demo only.

The bare homepage is ready for the hackathon review with the navigation caveat above. A separate local PDF adds the PR #22 verification to the original redacted evidence pack. It preserves the earlier chat archive and usage totals, and summarizes the later work. No submission or upload was made.

## Reviewer walkthrough with a real pull request

The user asked for a real bug PR that judges could inspect without setting up Ripple. After checking the published evidence, I added a separate homepage link. Model and reasoning effort are Unavailable.

### Open demo on GitHub

[Draft PR #23](https://github.com/Sugavanesh12/ripple/pull/23) was opened on 31 December 2026 UTC. The only change from `0be9d03` to `f6c3169` is one line in `booking-state.ts` that adds £10 to a Coastliner booking without a bike. The declared intent is `/booking/step-2`. Keep this branch unmerged. All commands below ran from the repository root.

- On the demo branch, `npm.cmd run lint` exited 0. `npm.cmd test` exited 1. All 55 Node tests and three of four Angular tests passed. The existing default booking assertion caught £130 instead of £120. No test was changed to accept the bug.
- [Replay 52955275685](https://github.com/Sugavanesh12/ripple/actions/runs/52955275685) and [publication 52955457168](https://github.com/Sugavanesh12/ripple/actions/runs/52955457168) succeeded. The [bot comment](https://github.com/Sugavanesh12/ripple/pull/23#issuecomment-8252576844) reported 4/4 routes checked, two intended changes and four possible side effects. Those four changes span two screens. Step 3 rose from £240 to £250 and step 4 from £120 to £130.
- In signed-out Chromium, the comment’s **See full evidence** opened the [saved PR #23 report](https://sugavanesh12.github.io/ripple/?report=reports/pr-23/report.json). At widths of 390 and 1440 pixels the report showed the actual diff, two flagged screens, the keyboard-operated slider and the changed `POST /api/confirm`. Four step 4 images decoded at each width without horizontal overflow. All 34 published files matched their SHA-256 entries. The manifest and report matched the PR revisions.
- [Developer view](https://sugavanesh12.github.io/ripple/?view=developer) showed “PR #23 · verified at load” during this check. A newer PR or a change to main can invalidate that selection. The comment opens a saved snapshot, subject to the 20-report limit.

### Separate homepage change

`codex/homepage-demo-pr` starts at clean `0be9d03` without the charge. **View real GitHub PR** identifies the separate step 2 demo. **Full report** retains the existing story sample with steps 2 and 3 intended. The focused browser check (`RIPPLE_REPORT_PORT=4227`, `npm.cmd run test:report -- --grep "open bug demo"`) exited 1 on both viewports before the link was added.

The signed-out Chromium walkthrough went from the local homepage to the real PR using Enter at 390 px, then through the bot link to the public two-screen verdict. At 320, 390 and 1440 px the link was in the initial viewport and the homepage had no horizontal overflow.

| Homepage branch command | Exit | Result |
| --- | --- | --- |
| `npm.cmd run lint` | 0 | Angular compilation, syntax and diff checks passed. |
| `npm.cmd test` | 0 | 55 Node and four Angular tests passed with the original fare calculation. |
| `$env:RIPPLE_REPORT_PORT='4227'; npm.cmd run test:report` | 0 | All 80 desktop and mobile cases passed, including the new sample and PR link checks. |
| `npm.cmd run build` | 0 | Both Angular production builds completed. |
| `git diff --check` | 0 | Four tracked edits only. Screenshots and logs are ignored. |

After local review, the user approved these four files for a separate draft PR against main. The demo in PR #23 stays open and unmerged. No hackathon submission was made. No detection logic changed, so the frozen benchmark was not repeated for this link.

## 1 January 2027 | PR #24 merge and live reviewer walkthrough

The user requested a post-merge check and no submission. Model and reasoning effort are Unavailable. Verification used Node 24.16.0 and npm 12.0.2 at the Ripple worktree root. No booking code or test expectations changed during verification.

### What a reviewer can open

- [PR #24](https://github.com/Sugavanesh12/ripple/pull/24) merged at 07:55:57 UTC. `git switch main` and `git pull --ff-only origin main` exited 0 and advanced the local branch from `0be9d03` to [`cc0ce57`](https://github.com/Sugavanesh12/ripple/commit/cc0ce578deb2c98ce319f7e6b1a111103680e70f). Both the merge and PR head `10586bf` passed `git merge-base --is-ancestor` against HEAD. The merged tree matches that PR head. [Pages deployment 53109773267](https://github.com/Sugavanesh12/ripple/actions/runs/53109773267) succeeded.
- In signed-out Chromium at 390 and 1440 pixels, the [live homepage](https://sugavanesh12.github.io/ripple/) showed **View real GitHub PR** in the initial viewport. Tab reached the link after **Full report**, which still points to the separate story sample. Click on mobile and Enter on desktop opened [PR #23](https://github.com/Sugavanesh12/ripple/pull/23). GitHub confirmed the one-line bug remained an open, unmerged draft.
- On both screen sizes, **See full evidence** in the [bot comment](https://github.com/Sugavanesh12/ripple/pull/23#issuecomment-8252576844) opened the [saved report](https://sugavanesh12.github.io/ripple/?report=reports/pr-23/report.json). All four routes were checked. Two changes were intended on step 2. Four possible side effects spanned steps 3 (£240 to £250) and 4 (£120 to £130). The actual changed line, four decoded step 4 images, keyboard slider movement and both totals in `POST /api/confirm` were verified. Neither page overflowed horizontally.
- All 34 files matched the deployed SHA-256 manifest for [run 52955275685](https://github.com/Sugavanesh12/ripple/actions/runs/52955275685), attempt 1. The snapshot compares `0be9d03` with `f6c3169`. After the merge, [Developer view](https://sugavanesh12.github.io/ripple/?view=developer) correctly withheld the current verdict and reported that the snapshot was behind main. The homepage link remains usable for the original demo under the 20-report retention policy. No new replay of PR #23 was requested.

### Checks from merged main

Local logs and signed-out screenshots are under the ignored directory `test-results/release/pr24-live/`. Angular worker concurrency was limited to two for capture, catalog, production builds and the benchmark.

| Command | Exit | Observed result |
| --- | --- | --- |
| `npm.cmd run lint` | 0 | Angular compilation, syntax and diff checks passed. |
| `npm.cmd test` | 0 | 55 Node and 4 Angular tests passed. |
| `python -B -m unittest discover -s packages/action/test` | 0 | 27 Action tests passed. |
| `node --test packages/action/test/analyze.test.mjs` | 0 | 7 analysis tests passed. |
| `$env:RIPPLE_REPORT_PORT='4227'; npm.cmd run test:report` | 0 | 80 desktop and mobile cases passed. |
| `npm.cmd run test:flows` | 0 | 10 booking flows passed. |
| `npm.cmd run test:capture` | 0 | 5 checks passed, including zero differences for identical builds and a step 4 regression with step 2 intent. |
| `npm.cmd run test:catalog` | 0 | Four scenarios passed in `case-tuSdgM`. Setup took 32.1 s. Identical (94.63 s) and intended-only (92.01 s) were clear. The shared price change (88.33 s) flagged the basket. The interrupted flow (98.57 s) preserved the subtotal and error checkpoints as incomplete. All four compiled. |
| `npm.cmd run build` | 0 | Production builds for booking and report UI completed. |
| `npm.cmd run benchmark` | 0 | `run-VCmaHl` completed all 19 cases in 559.85 seconds. The frozen baseline, expectation digest and every case outcome matched `run-ydNPiH`. |
| `git diff --check` | 0 | Only the evidence log changed in tracked files. |

All 188 tests and all four separate catalog scenarios passed. In the frozen booking benchmark, Ripple caught 12 of 15 planted bugs. B11 required a click outside the flow. B06 timed out waiting for the confirmation request and B12 timed out locating the traveller selector. Both were incomplete. All four safe controls stayed clear. B04 also recorded a step 4 request difference and B13 an extra visual difference. These measurements apply to the booking demo only.

### Submission readiness

Use the bare homepage as the live project URL. The older PR #16 label-change walkthrough is a different example. The 113-page PDF (2,755,588 bytes) adds the PR #23 and PR #24 checks while preserving the earlier pages and links. As requested, the top of page 1 shows the clickable [public evidence log](https://github.com/Sugavanesh12/ripple/blob/main/docs/EVIDENCE.md). The visible address and embedded destination matched. The PDF stays outside the repository. Its original chat and usage totals still cover the earlier archive. The public reviewer journey passed. The submission form required sign-in, so acceptance of new entries was not verified. No form was filled, no file was uploaded and no entry was submitted.

## 1 January 2027 | Explore navigation on the homepage

The user requested direct links and first-click navigation from a tagged URL on desktop and mobile. Work started on `codex/fix-explore-navigation` from `main` at `73a3559`. Model and reasoning effort are Unavailable.

A direct visit to `#explore` could reach the page before Angular rendered the section. The bare fragment link also resolved against the document base, dropping `?from=judge` and loading a new document. The homepage now scrolls and focuses the section after the first render for that fragment. The Explore link keeps the current path and query. A local production check showed that the browser did not always set `:target` on a direct visit. The active underline now follows `aria-current="location"`, which updates with the fragment.

Commands ran at the repository root with `RIPPLE_REPORT_PORT=4228` for Playwright. Logs and local screenshots are ignored under `test-results/release/explore-nav/`.

| Command | Exit | Observed result |
| --- | --- | --- |
| `npm.cmd run test:report -- --grep "Explore navigation"` | 1 before, 0 after | All four new cases reproduced an offscreen heading before the change and passed after the scroll and link correction. |
| `npm.cmd run lint` | 0 | Angular, syntax and whitespace checks passed. |
| `npm.cmd test` | 0 | 55 Node and 4 Angular tests passed. |
| `npm.cmd run test:report` | 0 | 84 Chromium cases passed across desktop (1440 × 1000) and mobile (375 × 812), including direct links, first click, keyboard focus, active state, Back and Forward. |
| `npm.cmd run build` | 0 | Booking and report UI production builds succeeded. |
| `node node_modules/@angular/cli/bin/ng.js build report-ui --base-href /ripple/ --output-path test-results/release/explore-nav/pages/ripple` | 0 | Built the report UI with the Pages base path for local testing. |
| `git diff --check` | 0 | No whitespace errors. |

A loopback-only Playwright check on the production build tested `/ripple/`, `/ripple/#explore`, `/ripple/?from=judge` and `/ripple/?from=judge#explore` at 1440 × 900 and 390 × 844. All eight checks reached the heading and showed the active underline without a second document request, horizontal overflow or page errors. Desktop used Enter and the emulated phone used touch. The query survived navigation. Pressing Tab after a direct visit reached the first evidence control.

These checks cover local Chromium, including mobile emulation. Hosted verification is pending deployment. The navigation change does not touch detection rules. The frozen booking benchmark was not repeated for this task.

## 1 January 2027 | PR #25 merge and live Explore verification

The user requested verification on merged main and the published site, with the separate demo PR left open. Model and reasoning effort are Unavailable.

### Merge and deployment

[PR #25](https://github.com/Sugavanesh12/ripple/pull/25) merged at 08:53:59 UTC. From the clean Ripple worktree root, `git switch main` and `git pull --ff-only origin main` exited 0. Local main advanced from `73a3559` to [`b563a2b`](https://github.com/Sugavanesh12/ripple/commit/b563a2bd1dcd31ffc716dd8f83e01d7bba68ab67). Both the merge and the PR head `facf607` passed `git merge-base --is-ancestor` against HEAD. `git diff --exit-code facf607 HEAD` exited 0. [Pages run 53115786113](https://github.com/Sugavanesh12/ripple/actions/runs/53115786113) built and deployed this revision successfully.

### Signed-out tests on GitHub Pages

Fresh Chromium contexts checked the live site with desktop keyboard input at 1440 × 900 and mobile touch emulation at 390 × 844. The heading appeared 84 pixels from the top on desktop and 62 pixels from the top on mobile. Each case loaded one document, showed the active underline and `aria-current="location"`, and had no horizontal overflow or page errors.

| Live entry | Desktop | Mobile | Observed behavior |
| --- | --- | --- | --- |
| [Direct Explore](https://sugavanesh12.github.io/ripple/#explore) | Passed | Passed | The heading was visible without clicking. Tab reached the API example. |
| [Tagged homepage](https://sugavanesh12.github.io/ripple/?from=judge) | Passed | Passed | The first Enter or tap reached Explore and preserved `?from=judge#explore`. Back restored the top and cleared the active state. Forward returned to Explore. |
| [Tagged direct link](https://sugavanesh12.github.io/ripple/?from=judge#explore) | Passed | Passed | Direct navigation kept both query and fragment. Tab reached the API example. |
| [Bare homepage](https://sugavanesh12.github.io/ripple/) | Passed | Passed | Activating Explore once reached the same heading. |

These eight checks complete the hosted verification pending in the preceding entry. Mobile coverage used Chromium emulation. [PR #23](https://github.com/Sugavanesh12/ripple/pull/23) remained open and unmerged at `f6c3169`. All 34 files in its [saved evidence](https://sugavanesh12.github.io/ripple/?report=reports/pr-23/report.json) matched the deployed SHA-256 manifest for run `52955275685`, attempt 1. That snapshot still compares `0be9d03` with `f6c3169`.

### Local checks on merged main

Commands ran at the repository root with Node 24.16.0, npm 12.0.2 and `NG_BUILD_MAX_WORKERS=2`. Logs, screenshots and the live check results are in the ignored folder `test-results/release/pr25-live/`.

| Command | Exit | Result |
| --- | --- | --- |
| `npm.cmd run lint` | 0 | Angular compilation, syntax and diff checks passed. |
| `npm.cmd test` | 0 | 55 Node and 4 Angular tests passed. |
| `python -B -m unittest discover -s packages/action/test` | 0 | 27 Action tests passed. |
| `node --test packages/action/test/analyze.test.mjs` | 0 | 7 analysis tests passed. |
| `$env:RIPPLE_REPORT_PORT='4228'; npm.cmd run test:report` | 0 | 84 desktop and mobile browser cases passed, including the four Explore regressions. |
| `npm.cmd run test:flows` | 0 | 10 booking flows passed. |
| `npm.cmd run test:capture` | 0 | 5 checks passed. The identical booking builds had zero differences. The shared charge triggered a step 4 finding. |
| `npm.cmd run build` | 0 | Booking and report UI production builds completed. |
| `npm.cmd run test:catalog` | 0 | All four cases passed in `case-ZvVhnB`. Setup took 27.42 s. Identical (89.55 s) and intended-only (84.48 s) were clear. Shared pricing (83.61 s) flagged the basket. The interrupted flow (90.71 s) retained both subtotal and error checkpoints with an incomplete verdict. All four compiled. |
| `git diff --check` | 0 | Only this evidence log changed. |

All 192 tests and four separate catalog scenarios passed. The navigation fix did not change detection rules, so the frozen benchmark was not repeated. The preceding benchmark results remain historical. No hackathon entry was submitted.

The updated local evidence pack for PR #25 has 114 pages (2,905,928 bytes). Page 1 links to the public log and includes the live mobile screenshot, all eight navigation checks and the merged test totals. The 113 earlier pages and their links were compared with the previous PDF and preserved. The PDF is outside the repository.
