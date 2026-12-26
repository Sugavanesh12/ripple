import replay from '../public/replay/report.json';
import {safeAsset} from '../../../packages/contracts/src/report-summary.ts';

// This story is tied to the bundled planted bug, never to a selected PR or an imported report.
const [change] = replay.trace.changedFiles;
const steps = ['Trip', 'Travellers', 'Extras', 'Review'].map((name, index) => {
  const route = '/booking/step-' + (index + 1);
  const finding = replay.findings.find(f => f.route === route && f.signal === 'visual');
  const observation = (side: 'base' | 'head') => replay.captures[side].checkpoints
    .find(point => point.route === route && point.id === finding?.checkpoint)?.observation;
  const base = observation('base');
  const head = observation('head');
  if (!finding || !base || !head || !safeAsset(finding.previews.before) || !safeAsset(finding.previews.after)) {
    throw Error('Missing booking story evidence for ' + route);
  }
  return {
    name, route, number: index + 1, possible: finding.classification === 'possible-side-effect',
    detail: finding.detail, label: head.label,
    before: 'replay/' + finding.previews.before, after: 'replay/' + finding.previews.after,
    beforeValue: base.value, afterValue: head.value
  };
});

export const bookingStory = {
  file: change.path.slice(change.path.lastIndexOf('/') + 1),
  patch: change.patch.text.split('\n').slice(1),
  steps
};
