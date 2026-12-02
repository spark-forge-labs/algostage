import type { AlgorithmPattern, Difficulty } from './types.ts';
import { BUNDLED_FISHERCODER_TUPLES } from '../data/fishercoderAllProblems.ts';

export type FisherCoderCategory = 'Algorithms' | 'Database' | 'JavaScript' | 'Shell';

export interface FisherCoderEntry {
  number: number;
  title: string;
  difficulty: Difficulty;
  category: FisherCoderCategory;
  tags: string[];
  inferredPattern: AlgorithmPattern;
  leetcodeUrl: string;
  githubSolutionUrl: string;
  rawSolutionUrl: string;
}

export interface CatalogQueryOptions {
  q?: string;
  difficulty?: Difficulty | 'all';
  pattern?: AlgorithmPattern | 'all';
  category?: FisherCoderCategory | 'all';
  page?: number;
  limit?: number;
}

export interface CatalogQueryResult {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  items: FisherCoderEntry[];
}

export interface FisherCoderMarkdownSource {
  url: string;
  category: FisherCoderCategory;
}

export const FISHERCODER_MARKDOWN_SOURCES: FisherCoderMarkdownSource[] = [
  {
    url: 'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/paginated_contents/algorithms/1st_thousand/README.md',
    category: 'Algorithms',
  },
  {
    url: 'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/paginated_contents/algorithms/2nd_thousand/README.md',
    category: 'Algorithms',
  },
  {
    url: 'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/paginated_contents/algorithms/3rd_thousand/README.md',
    category: 'Algorithms',
  },
  {
    url: 'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/paginated_contents/algorithms/4th_thousand/README.md',
    category: 'Algorithms',
  },
  {
    url: 'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/paginated_contents/algorithms/5th_thousand/README.md',
    category: 'Algorithms',
  },
  {
    url: 'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/paginated_contents/database/README.md',
    category: 'Database',
  },
  {
    url: 'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/paginated_contents/javascript/README.md',
    category: 'JavaScript',
  },
  {
    url: 'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/paginated_contents/shell/README.md',
    category: 'Shell',
  },
];

export const FISHERCODER_MARKDOWN_URLS = FISHERCODER_MARKDOWN_SOURCES.map(
  (s) => s.url
);

export function inferPatternFromTags(
  tags: string[],
  title: string
): AlgorithmPattern {
  const haystack = `${tags.join(' ')} ${title}`.toLowerCase();
  if (
    /\btree\b|\bbinary tree\b|\bbst\b|\bbfs\b|\bdfs\b|\bgraph\b|\btrie\b|\btraversal\b/.test(
      haystack
    )
  ) {
    return 'tree_traversal';
  }
  if (
    haystack.includes('linked list') ||
    haystack.includes('linkedlist') ||
    haystack.includes('listnode')
  ) {
    return 'linked_list';
  }
  if (haystack.includes('binary search') || /\bmedian of two sorted\b/.test(haystack)) {
    return 'binary_search';
  }
  if (
    haystack.includes('dynamic programming') ||
    /\bdp\b|\bmemoization\b|\bknapsack\b|\bstairs\b|\brobber\b|\bregular expression\b/.test(
      haystack
    )
  ) {
    return 'dynamic_programming';
  }
  if (/\bstack\b|\bparenthes|\bbracket|\bqueue\b/.test(haystack)) {
    return 'stack';
  }
  if (
    haystack.includes('sliding window') ||
    haystack.includes('substring') ||
    haystack.includes('subarray')
  ) {
    return 'sliding_window';
  }
  if (
    haystack.includes('two pointers') ||
    haystack.includes('palindrome') ||
    haystack.includes('palindromic') ||
    haystack.includes('container') ||
    haystack.includes('3sum') ||
    haystack.includes('water')
  ) {
    return 'two_pointers';
  }
  return 'hash_map';
}

export function toRawGithubUrl(blobUrl: string): string {
  return blobUrl
    .replace('https://github.com/', 'https://raw.githubusercontent.com/')
    .replace('/blob/', '/');
}

function normalizeDifficulty(raw: string): Difficulty {
  const lower = raw.trim().toLowerCase();
  if (lower.startsWith('e')) return 'Easy';
  if (lower.startsWith('h')) return 'Hard';
  return 'Medium';
}

/**
 * Parses paginated markdown tables from fishercoder1534/Leetcode into structured entries.
 * Handles both trailing-pipe and non-trailing-pipe markdown rows cleanly.
 */
export function parseFisherCoderMarkdown(
  markdown: string,
  category: FisherCoderCategory = 'Algorithms'
): FisherCoderEntry[] {
  const entries: FisherCoderEntry[] = [];
  const lines = markdown.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith('|')) continue;

    // Strip leading pipe and optional trailing pipe so last column is never dropped
    const stripped = line.replace(/^\|/, '').replace(/\|$/, '');
    const cells = stripped.split('|').map((c) => c.trim());

    if (cells.length < 4) continue;

    const cleanNum = cells[0].replace(/\*/g, '').trim();
    const numMatch = cleanNum.match(/^(\d+)$/);
    if (!numMatch) continue;
    const number = Number(numMatch[1]);

    const titleMatch = cells[1].match(/\[([^\]]+)\]\(([^)]+)\)/);
    if (!titleMatch) continue;
    const title = titleMatch[1].trim();
    const leetcodeUrl = titleMatch[2].trim();

    const solMatch = cells[2].match(/\[[^\]]*\]\(([^)]+)\)/);
    const githubSolutionUrl = solMatch
      ? solMatch[1].trim()
      : 'https://github.com/fishercoder1534/Leetcode';
    const rawSolutionUrl = solMatch ? toRawGithubUrl(githubSolutionUrl) : '';

    // Find difficulty cell (usually index 4 after Video column, or index 3 if omitted)
    let diffIndex = 4;
    if (cells[3] && /^(easy|medium|hard)$/i.test(cells[3])) {
      diffIndex = 3;
    } else if (cells[4] && /^(easy|medium|hard)$/i.test(cells[4])) {
      diffIndex = 4;
    } else {
      const foundIdx = cells.findIndex(
        (c, i) => i >= 2 && /^(easy|medium|hard)$/i.test(c)
      );
      if (foundIdx !== -1) diffIndex = foundIdx;
    }

    const difficulty = normalizeDifficulty(cells[diffIndex] ?? 'Medium');
    const rawTags = cells[diffIndex + 1] ?? '';
    const tags = rawTags
      .split(/[,/]/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0 && t.length < 36);

    entries.push({
      number,
      title,
      difficulty,
      category,
      tags,
      inferredPattern: inferPatternFromTags(tags, title),
      leetcodeUrl,
      githubSolutionUrl,
      rawSolutionUrl,
    });
  }

  return entries;
}

export function queryFisherCoderCatalog(
  catalog: readonly FisherCoderEntry[],
  opts: CatalogQueryOptions = {}
): CatalogQueryResult {
  const q = (opts.q ?? '').trim().toLowerCase();
  const difficulty = opts.difficulty ?? 'all';
  const pattern = opts.pattern ?? 'all';
  const category = opts.category ?? 'all';
  const limit = Math.max(1, Math.min(3000, opts.limit ?? 24));

  const filtered = catalog.filter((item) => {
    if (difficulty !== 'all' && item.difficulty !== difficulty) return false;
    if (pattern !== 'all' && item.inferredPattern !== pattern) return false;
    if (category !== 'all' && item.category !== category) return false;
    if (!q) return true;
    const cleanQ = q.replace(/^#/, '');
    return (
      String(item.number).includes(cleanQ) ||
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(opts.page ?? 1, totalPages));
  const start = (page - 1) * limit;

  return {
    total,
    page,
    limit,
    totalPages,
    items: filtered.slice(start, start + limit),
  };
}

export function computeCategoryCounts(
  catalog: readonly FisherCoderEntry[]
): Record<FisherCoderCategory, number> {
  const counts: Record<FisherCoderCategory, number> = {
    Algorithms: 0,
    Database: 0,
    JavaScript: 0,
    Shell: 0,
  };
  for (const item of catalog) {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
  }
  return counts;
}

const REPO_BLOB_PREFIX =
  'https://github.com/fishercoder1534/Leetcode/blob/master/';
const REPO_RAW_PREFIX =
  'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/';

function decodeCategory(code: string): FisherCoderCategory {
  if (code === 'D') return 'Database';
  if (code === 'J') return 'JavaScript';
  if (code === 'S') return 'Shell';
  return 'Algorithms';
}

function decodeDifficulty(code: string): Difficulty {
  if (code === 'E') return 'Easy';
  if (code === 'H') return 'Hard';
  return 'Medium';
}

// Map real titles & difficulties from primary README entries so extra JS/tree files never show placeholder titles
const KNOWN_PROBLEM_META = new Map<
  number,
  { title: string; difficulty: Difficulty; slug: string }
>();
for (const [num, title, diffCode, , , , slug] of BUNDLED_FISHERCODER_TUPLES) {
  if (!/^LeetCode Problem #\d+$/.test(title) && !KNOWN_PROBLEM_META.has(num)) {
    KNOWN_PROBLEM_META.set(num, {
      title,
      difficulty: decodeDifficulty(diffCode),
      slug,
    });
  }
}

/**
 * Complete bundled index of all 2,070 problems from github.com/fishercoder1534/Leetcode.
 * Guarantees 100% problem visibility even offline or if GitHub rate-limits outbound requests.
 */
export const FULL_FISHERCODER_CATALOG: FisherCoderEntry[] =
  BUNDLED_FISHERCODER_TUPLES.map(
    ([number, rawTitle, diffCode, catCode, tagsRaw, relPath, rawSlug]) => {
      const category = decodeCategory(catCode);
      const isPlaceholder = /^LeetCode Problem #\d+$/.test(rawTitle);
      const known = isPlaceholder ? KNOWN_PROBLEM_META.get(number) : undefined;
      const title = known ? known.title : rawTitle;
      const difficulty = known ? known.difficulty : decodeDifficulty(diffCode);
      const slug = rawSlug || known?.slug || '';

      const tags = tagsRaw
        ? tagsRaw
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [];
      const githubSolutionUrl = relPath
        ? `${REPO_BLOB_PREFIX}${relPath}`
        : 'https://github.com/fishercoder1534/Leetcode';
      const rawSolutionUrl = relPath ? `${REPO_RAW_PREFIX}${relPath}` : '';
      const leetcodeUrl = slug
        ? `https://leetcode.com/problems/${slug}/`
        : 'https://leetcode.com/problemset/';

      return {
        number,
        title,
        difficulty,
        category,
        tags,
        inferredPattern: inferPatternFromTags(tags, title),
        leetcodeUrl,
        githubSolutionUrl,
        rawSolutionUrl,
      };
    }
  );

/**
 * Alias kept for backward compatibility — now contains the full 2,070-problem bundled catalog.
 */
export const FALLBACK_FISHERCODER_CATALOG: FisherCoderEntry[] =
  FULL_FISHERCODER_CATALOG;
