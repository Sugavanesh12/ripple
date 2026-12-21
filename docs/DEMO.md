# Ripple demonstration

## Show the problem

Open the [labelled sample](http://127.0.0.1:4221/?report=replay/report.json) after starting the local report server. Identify it as a saved planted-bug run. Explain that a shared fare edit changed screens outside the author's intended steps. Show the verdict, open step 4 and compare the total and screenshot slider. Show the request evidence and one trace path. An intended change still needs a person to decide whether it is correct.

## Show the second app

Run `npm run test:catalog` in advance. In the resulting directory under `test-results/catalog/` locate the report with a review verdict and the one with an incomplete verdict. Open each extracted run folder from the Overview. Show how a shared price change reaches the basket despite catalog-only intent. In the interrupted run, show the available subtotal screenshot and the missing checkout action. Explain why interrupted coverage cannot support an all-clear verdict.

## Show the limits

Open the root page and describe the actual state it shows. Explain that GitHub checks are snapshots, an edit is a manual refresh trigger and a retained direct link can show an older run. Show the booking benchmark's misses and incomplete cases. The two-screen catalog exercise cannot establish a general catch rate.

## Release evidence

Local captures in `test-results/release/` include `local-sample-desktop.png`, `local-sample-mobile.png` and `local-sample.webm` (26.12 seconds). These files show the labelled local sample. Before release, verify an authorized hosted deployment with current PR evidence, a changed run or base, and recovery. Record the run and attempt, PR link, observed state, and public demo link only after verification. Hosted dynamic verification and submission are pending.
