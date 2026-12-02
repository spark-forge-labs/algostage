import { FULL_FISHERCODER_CATALOG, type FisherCoderEntry } from '../engine/fishercoderCatalog';
import { PRACTICE_PROBLEMS } from './practice';
import { LANGUAGE_SOLUTIONS } from './solutions';
import type { PracticeProblem } from './types';

/** One searchable LeetCode problem, with our curated content attached when we have it. */
export interface LookupEntry {
  number: number;
  title: string;
  difficulty: FisherCoderEntry['difficulty'];
  slug: string;
  leetcodeUrl: string;
  tags: string[];
  catalog?: FisherCoderEntry;
  curated?: PracticeProblem;
}

const slugOf = (url: string) => url.replace(/\/+$/, '').split('/').pop() ?? '';

function build(): { byNumber: Map<number, LookupEntry>; list: LookupEntry[] } {
  const byNumber = new Map<number, LookupEntry>();
  const catOrder: Record<string, number> = { Algorithms: 0, Database: 1, Shell: 2, JavaScript: 3 };

  // Prefer the Algorithms entry when a number appears in several categories.
  const sorted = [...FULL_FISHERCODER_CATALOG].sort(
    (a, b) => a.number - b.number || (catOrder[a.category] ?? 9) - (catOrder[b.category] ?? 9)
  );
  const bySlug = new Map<string, number>();
  for (const e of sorted) {
    if (byNumber.has(e.number)) continue;
    const slug = slugOf(e.leetcodeUrl);
    byNumber.set(e.number, {
      number: e.number,
      title: e.title,
      difficulty: e.difficulty,
      slug,
      leetcodeUrl: e.leetcodeUrl,
      tags: e.tags,
      catalog: e,
    });
    if (slug) bySlug.set(slug, e.number);
  }

  for (const p of PRACTICE_PROBLEMS) {
    const num =
      LANGUAGE_SOLUTIONS[p.id]?.leetcodeNumber ?? (p.leetcodeUrl ? bySlug.get(slugOf(p.leetcodeUrl)) : undefined);
    if (!num) continue;
    const existing = byNumber.get(num);
    byNumber.set(num, {
      number: num,
      title: p.title, // curated titles use the current LeetCode name
      difficulty: p.difficulty,
      slug: existing?.slug || slugOf(p.leetcodeUrl ?? ''),
      leetcodeUrl: p.leetcodeUrl ?? existing?.leetcodeUrl ?? '',
      tags: existing?.tags ?? [],
      catalog: existing?.catalog,
      curated: p,
    });
  }

  const list = Array.from(byNumber.values()).sort((a, b) => a.number - b.number);
  return { byNumber, list };
}

let cache: ReturnType<typeof build> | null = null;
const index = () => (cache ??= build());

export function lookupByNumber(n: number): LookupEntry | undefined {
  return index().byNumber.get(n);
}

export function leetcodeNumberFor(practiceId: string): number | undefined {
  const e = index().list.find((x) => x.curated?.id === practiceId);
  return e?.number;
}

export function curatedEntries(): LookupEntry[] {
  return index().list.filter((e) => e.curated);
}

/** Number match first, then curated title matches, then the rest. */
export function searchLookup(query: string, limit = 10): LookupEntry[] {
  const q = query.trim().toLowerCase().replace(/^#/, '');
  if (!q) return [];
  const { list, byNumber } = index();
  const out: LookupEntry[] = [];
  const seen = new Set<number>();
  const push = (e: LookupEntry | undefined) => {
    if (e && !seen.has(e.number) && out.length < limit) {
      seen.add(e.number);
      out.push(e);
    }
  };
  if (/^\d+$/.test(q)) {
    push(byNumber.get(Number(q)));
    for (const e of list) if (String(e.number).startsWith(q)) push(e);
    return out;
  }
  const words = q.split(/\s+/);
  const matches = (e: LookupEntry) => {
    const t = e.title.toLowerCase();
    return words.every((w) => t.includes(w) || e.slug.includes(w));
  };
  for (const e of list) if (e.curated && matches(e)) push(e);
  for (const e of list) if (matches(e)) push(e);
  return out;
}
