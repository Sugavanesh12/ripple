import {visualEvidenceIds} from '../../../packages/contracts/src/report-summary.ts';
import {hostedReport, sha256, type ReportSource} from './load-report';

const repository = 'sugavanesh12/ripple';
const api = 'https://api.github.com/repos/' + repository;
const positive = (value: number) => Number.isSafeInteger(value) && value > 0;
const sha = /^[a-f0-9]{40}$/;
const digest = /^[a-f0-9]{64}$/;

interface Pull {
  number: number;
  state: string;
  body: string | null;
  head: {sha: string; ref: string; repo: {full_name: string} | null};
  base: {sha: string; ref: string; repo: {full_name: string}};
}
interface Run {
  id: number;
  run_number: number;
  run_attempt: number;
  head_sha: string;
  head_branch: string;
  head_repository: {full_name: string} | null;
  pull_requests: {number: number}[];
  status: string;
  conclusion: string | null;
}
interface Published {
  pr: number;
  run: number;
  attempt?: number;
  head?: string;
  base?: string;
  bodyDigest?: string;
  files: Record<string, string>;
}
export interface EvidenceStatus {
  message: string;
  refresh?: {pr: number; url: string};
}
export type CurrentEvidence = EvidenceStatus | {source: ReportSource; pr: number; ids: Map<string, number>};

function qualifies(pr: Pull) {
  return pr.state === 'open' && pr.base.ref === 'main'
    && pr.base.repo.full_name.toLowerCase() === repository && pr.head.repo?.full_name.toLowerCase() === repository;
}

async function fresh(url: string | URL) {
  return fetch(url, {cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000)});
}
async function github<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fresh(api + path);
  } catch {
    throw Error('GitHub could not be reached to verify current PR evidence.');
  }
  if (!response.ok) throw Error('GitHub could not verify current PR evidence (HTTP ' + response.status + ').');
  return response.json();
}

async function newestQualifyingPr() {
  let pr: Pull | undefined;
  for (let page = 1; page <= 5; page++) {
    const pulls = await github<Pull[]>('/pulls?state=open&base=main&sort=created&direction=desc&per_page=100&page=' + page);
    if (!Array.isArray(pulls)) throw Error('GitHub returned an invalid pull request list.');
    pr = pulls.find(qualifies);
    if (pr || pulls.length < 100) break;
    if (page === 5) throw Error('The current pull request could not be verified within the search limit.');
  }
  if (pr && (!positive(pr.number) || !sha.test(pr.base.sha) || !sha.test(pr.head.sha) || typeof pr.head.ref !== 'string'
    || (pr.body !== null && typeof pr.body !== 'string'))) throw Error('GitHub returned invalid pull request details.');
  return pr;
}

async function latestReplay(pr: Pull) {
  const query = new URLSearchParams({event:'pull_request', head_sha:pr.head.sha, branch:pr.head.ref, per_page:'100'});
  const runs = await github<{total_count: number; workflow_runs: Run[]}>('/actions/workflows/ripple.yml/runs?' + query);
  if (!Array.isArray(runs.workflow_runs) || runs.total_count !== runs.workflow_runs.length
    || runs.workflow_runs.length > 100) {
    throw Error('The latest Ripple run could not be verified.');
  }
  const matches = runs.workflow_runs.filter(run => run.head_sha === pr.head.sha && run.head_branch === pr.head.ref
    && run.head_repository?.full_name.toLowerCase() === repository
    && (!run.pull_requests.length || run.pull_requests.some(p => p.number === pr.number)))
    .sort((a, b) => b.run_number - a.run_number);
  if (matches.some(run => !positive(run.run_number)) || (matches.length > 1 && matches[0].run_number === matches[1].run_number)) {
    throw Error('The latest Ripple run could not be verified.');
  }
  return matches[0];
}

function provenReplay(run: Run, pr: number) {
  return positive(run.id) && positive(run.run_attempt) && run.pull_requests.some(p => p.number === pr);
}

export async function currentEvidence(base: string): Promise<CurrentEvidence> {
  const pr = await newestQualifyingPr();
  if (!pr) return {message: 'No qualifying open pull requests.'};
  const number = pr.number;
  const latest = await latestReplay(pr);
  if (!latest || latest.status !== 'completed') return {message: 'Waiting for Ripple to finish checking PR #' + number + '.'};
  if (!provenReplay(latest, number)) {
    throw Error('GitHub could not confirm the latest Ripple run belongs to PR #' + number + '.');
  }
  if (latest.conclusion !== 'success') return {message: 'The latest Ripple run for PR #' + number + ' did not succeed.'};

  const response = await fresh(new URL('reports/index.json', base));
  const refresh = {pr: number, url: 'https://github.com/' + repository + '/pull/' + number};
  const waiting = {message: 'Waiting for current evidence for PR #' + number + ' to be published.', refresh};
  if (response.status === 404) return waiting;
  if (!response.ok) throw Error('The published evidence index could not be opened.');
  const index: Published[] = await response.json();
  if (!Array.isArray(index) || index.length > 20 || index.some(entry => !entry || !positive(entry.pr))
    || new Set(index.map(entry => entry.pr)).size !== index.length) throw Error('The published evidence index is invalid.');
  const entry = index.find(item => item.pr === number);
  const bodyDigest = await sha256(new TextEncoder().encode(pr.body ?? ''));
  if (!entry || entry.run !== latest.id || entry.attempt !== latest.run_attempt || entry.head !== pr.head.sha
    || entry.bodyDigest !== bodyDigest) return waiting;
  if (entry.base !== pr.base.sha) return waiting;
  if (!entry.files || !digest.test(entry.files['report.json'])) throw Error('The published report checksum is missing.');
  const source = await hostedReport(new URL('reports/pr-' + number + '/report.json', base), entry.files);
  let accepted = false;
  try {
    if (source.report.trace.head !== pr.head.sha) throw Error('The published evidence belongs to a different revision.');
    const ids = await visualEvidenceIds(source.report, source.read);
    const [current, newest] = await Promise.all([
      github<Pull>('/pulls/' + number),
      newestQualifyingPr(),
    ]);
    if (newest?.number !== number) {
      return {message: 'The newest qualifying PR changed while the report was opening. Reload to check current evidence.'};
    }
    if ([current, newest].some(pull => pull.number !== number || !qualifies(pull) || pull.head.sha !== pr.head.sha
      || pull.head.ref !== pr.head.ref || pull.body !== pr.body)) {
      return {message: 'PR #' + number + ' changed while the report was opening. Reload to check current evidence.'};
    }
    if (current.base.sha !== pr.base.sha || newest.base.sha !== pr.base.sha) {
      return {message: 'The base changed while the report was opening. ' + waiting.message, refresh};
    }
    // The run detail can reflect a retry before the workflow listing does.
    const [branch, replay, detail] = await Promise.all([
      github<{commit:{sha:string}}>('/branches/main'),
      latestReplay(pr),
      github<Run>('/actions/runs/' + latest.id),
    ]);
    if (branch.commit?.sha !== entry.base) {
      return {message: 'The report is behind main. Update the PR branch to run a fresh check.', refresh};
    }
    if ([replay, detail].some(run => !run || !provenReplay(run, number) || run.id !== latest.id
      || run.run_number !== latest.run_number || run.run_attempt !== latest.run_attempt
      || run.head_sha !== pr.head.sha || run.head_branch !== pr.head.ref
      || run.head_repository?.full_name.toLowerCase() !== repository
      || run.status !== 'completed' || run.conclusion !== 'success')) {
      return {message: 'The latest Ripple check changed while the report was opening. Reload to check current evidence.'};
    }
    accepted = true;
    return {source, pr: number, ids};
  } finally {
    if (!accepted) source.close();
  }
}
