
export type PrRef =
  | { kind: 'url'; owner: string; repo: string; number: number; key: string }
  | { kind: 'number'; number: number; key: string };

export function parsePrInput(input: string): PrRef {
  const s = input.trim();
  const m = s.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/i);
  if (m) {
    const owner = m[1];
    const repo = m[2];
    const number = Number(m[3]);
    return { kind: 'url', owner, repo, number, key: `${owner}/${repo}#${number}` };
  }
  const n = Number(s);
  if (!Number.isFinite(n) || n <= 0) throw new Error('Invalid PR input. Use PR number or PR URL.');
  return { kind: 'number', number: n, key: `#${n}` };
}
