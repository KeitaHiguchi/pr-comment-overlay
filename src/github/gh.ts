
import { execFile } from 'child_process';
import { log, workspaceCwd } from '../util/logger';
import { parsePrInput, type PrRef } from './parse';
import type { Item } from '../state/store';

function runGh(args: string[], cwd?: string): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    log(`$ gh ${args.join(' ')}`);
    execFile('gh', args, { maxBuffer: 20 * 1024 * 1024, cwd }, (error, stdout, stderr) => {
      if (stderr) log(stderr.trim());
      if (error) {
        reject(error);
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

function extractJsonLike(text: string): string {
  const t = text.trim();
  if (t.startsWith('{') || t.startsWith('[')) return t;
  const firstObj = text.indexOf('{');
  const firstArr = text.indexOf('[');
  let start = -1;
  if (firstObj >= 0 && firstArr >= 0) start = Math.min(firstObj, firstArr);
  else start = Math.max(firstObj, firstArr);
  if (start < 0) return t;
  const lastObj = text.lastIndexOf('}');
  const lastArr = text.lastIndexOf(']');
  const end = Math.max(lastObj, lastArr);
  if (end <= start) return text.slice(start).trim();
  return text.slice(start, end + 1).trim();
}

async function getRepoFromWorkspace(): Promise<{ owner: string; repo: string; cwd: string }> {
  const cwd = workspaceCwd();
  if (!cwd) throw new Error('No workspace folder is open.');

  const { stdout } = await runGh(['repo', 'view', '--json', 'nameWithOwner'], cwd);
  const data = JSON.parse(extractJsonLike(stdout));
  const nwo: string = data.nameWithOwner;
  const [owner, repo] = nwo.split('/');
  return { owner, repo, cwd };
}

const QUERY = `
query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      url
      comments(first: 100) {
        nodes { body url createdAt author { login } }
      }
      reviews(first: 100) {
        nodes { body url state submittedAt author { login } }
      }
      reviewThreads(first: 100) {
        nodes {
          isResolved
          path
          line
          originalLine
          diffSide
          comments(first: 50) {
            nodes { body url createdAt author { login } }
          }
        }
      }
    }
  }
}
`;

export async function loadAllItems(prInput: string): Promise<{ prKey: string; items: Item[] }> {
  const ref: PrRef = parsePrInput(prInput);
  let owner: string, repo: string, number: number, cwd: string | undefined;

  if (ref.kind === 'url') {
    ({ owner, repo, number } = ref);
    cwd = workspaceCwd(); // optional
  } else {
    const r = await getRepoFromWorkspace();
    owner = r.owner; repo = r.repo; number = ref.number; cwd = r.cwd;
  }

  // IMPORTANT: pass raw query as argument (no JSON.stringify), to avoid quoting issues.
  const args = [
    'api', 'graphql',
    '-f', `query=${QUERY}`,
    '-f', `owner=${owner}`,
    '-f', `name=${repo}`,
    '-F', `number=${number}`
  ];

  const { stdout } = await runGh(args, cwd);
  const data = JSON.parse(extractJsonLike(stdout));

  const pr = data?.data?.repository?.pullRequest;
  if (!pr) throw new Error('PR not found or insufficient permissions.');

  const items: Item[] = [];

  for (const c of (pr.comments?.nodes ?? [])) {
    items.push({
      kind: 'conversation',
      body: c.body ?? '',
      author: c.author?.login,
      url: c.url,
      createdAt: c.createdAt
    });
  }

  for (const r of (pr.reviews?.nodes ?? [])) {
    const body = (r.body ?? '').trim();
    if (!body) continue;
    items.push({
      kind: 'review',
      body,
      author: r.author?.login,
      url: r.url,
      createdAt: r.submittedAt,
      state: r.state
    });
  }

  for (const t of (pr.reviewThreads?.nodes ?? [])) {
    const path = t.path;
    const side = (t.diffSide === 'LEFT' || t.diffSide === 'RIGHT') ? t.diffSide : 'UNKNOWN';
    const line = (t.line ?? t.originalLine ?? null);
    const isResolved = !!t.isResolved;

    for (const c of (t.comments?.nodes ?? [])) {
      items.push({
        kind: 'inline',
        path,
        line,
        side,
        isResolved,
        body: c.body ?? '',
        author: c.author?.login,
        url: c.url,
        createdAt: c.createdAt
      });
    }
  }

  const prKey = `${owner}/${repo}#${number}`;
  return { prKey, items };
}
