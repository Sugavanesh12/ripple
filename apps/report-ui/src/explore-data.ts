import {captures, trace} from '../public/shared-state/report.json';

// This saved run is separate from the visual replay and from any imported PR.
const method = 'POST';
const path = '/api/confirm';
function confirmationTotal(side: 'base' | 'head'): number {
  const checkpoint = captures[side].checkpoints.find(point =>
    point.route === '/booking/step-4' && point.id === 'booking-confirmed');
  const request = checkpoint?.requests.find(entry =>
    entry.method === method && entry.pathAndQuery === path);
  const total: unknown = request?.body && JSON.parse(request.body)?.total;
  if (typeof total !== 'number' || !Number.isFinite(total)) {
    throw Error('Missing confirmation total in the saved ' + side + ' capture');
  }
  return total;
}

const [change] = trace.changedFiles;
export const confirmation = {
  method, path, before: confirmationTotal('base'), after: confirmationTotal('head'),
  file: change.path.slice(change.path.lastIndexOf('/') + 1)
};

// Curated benchmark excerpts from the 30 December 2026 run. Counts are per checkpoint.
// B10, step 3, extra-selected. See benchmark/patches/B10.patch.
export const bikeError = {
  message: 'Bike reservation validation failed', before: 0, after: 1
};

// B13, step 4, review-total. The added markup comes from benchmark/patches/B13.patch.
export const unnamedButton = {
  rule: 'button-name', before: 0, after: 1, code: '<button type="button"></button>'
};
