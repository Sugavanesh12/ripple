# Ripple demonstration

## Show the problem

Start the report server as described in the [quick start](../README.md#quick-start), then open the [booking story](http://127.0.0.1:4221/). Select **Trace the £10 change**, expand the shared file and choose **Review**. Show the £120 booking total becoming £130 even though no bike was booked.

Choose **Full report** to open the [labelled sample](http://127.0.0.1:4221/?report=replay/report.json). Identify it as a saved planted-bug run. Explain that a shared fare edit changed screens outside the author's intended steps. Show the verdict, open step 4 and compare the total and screenshot slider. Show the request evidence and one trace path. An intended change still needs a person to decide whether it is correct.

## Show the second app

Run `npm run test:catalog` in advance. In the resulting directory under `test-results/catalog/` locate the report with a review verdict and the one with an incomplete verdict. Open each extracted run folder from the Overview. Show how a shared price change reaches the basket despite catalog-only intent. In the interrupted run, show the available subtotal screenshot and the missing checkout action. Explain why interrupted coverage cannot support an all-clear verdict.

## Show the limits

Open [Developer view](http://127.0.0.1:4221/?view=developer) and describe the actual state it shows. Explain that GitHub checks are snapshots, an edit is a manual refresh trigger and a retained direct link can show an older run. Show the booking benchmark's misses and incomplete cases. The two-screen catalog exercise cannot establish a general catch rate.

## Release evidence

Local captures in `test-results/release/` include `local-sample-desktop.png`, `local-sample-mobile.png` and `local-sample.webm` (26.12 seconds). These files show the labelled local sample. On 21 December 2026, the [live Overview](https://sugavanesh12.github.io/ripple/?view=developer) moved from waiting for [PR #13](https://github.com/Sugavanesh12/ripple/pull/13) to verified at load for [run 50843088293](https://github.com/Sugavanesh12/ripple/actions/runs/50843088293), attempt 1. Show the [direct report](https://sugavanesh12.github.io/ripple/?report=reports/pr-13/report.json) if the developer view has moved on. The direct link does not claim freshness. One route was checked and both changes were intended. This report includes a direct route path but no changed-line text. For a later example with a changed line, see [PR #16](https://github.com/Sugavanesh12/ripple/pull/16) and its [saved report](https://sugavanesh12.github.io/ripple/?report=reports/pr-16/report.json) while retained. Submission remains pending.
