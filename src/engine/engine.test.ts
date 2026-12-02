import test from 'node:test';
import assert from 'node:assert/strict';
import { AlgorithmProblem, ExecutionStep } from './types';
import {
  sanitizeSpokenNarration,
  validateAndHydrateProblem,
} from './skillSpec';
import { generateStandaloneHtml } from './htmlExporter';
import {
  FALLBACK_FISHERCODER_CATALOG,
  FULL_FISHERCODER_CATALOG,
  computeCategoryCounts,
  inferPatternFromTags,
  parseFisherCoderMarkdown,
  queryFisherCoderCatalog,
  toRawGithubUrl,
} from './fishercoderCatalog';
import { createRateLimiter } from './rateLimit';
import {
  callWithModelFallback,
  parseGeminiApiError,
} from './geminiResilience';
import { CANONICAL_PROBLEMS } from '../data/problems';

test('ExecutionStep freezes instance and nested collections', () => {
  const step = new ExecutionStep({
    id: 1,
    phase: 'INIT',
    activeLine: 2,
    laymanNote: 'Initialize map',
    spokenNarration: 'We start with an empty map',
    flowDetail: 'seen = {}',
    visualState: {},
    variables: { seen: '{}' },
    activeEdges: [],
  });

  assert.equal(Object.isFrozen(step), true);
  assert.equal(Object.isFrozen(step.variables), true);
  assert.equal(Object.isFrozen(step.activeEdges), true);
});

test('AlgorithmProblem clamps step indices and detects variable changes', () => {
  const twoSum = CANONICAL_PROBLEMS[0];
  assert.equal(twoSum.number, 1);
  assert.equal(twoSum.getStep(-5).id, 1);
  assert.equal(twoSum.getStep(999).id, twoSum.totalSteps);

  const step0Changes = twoSum.getVariableChanges(0);
  assert.equal(step0Changes.every((c) => c.changed === false), true);

  const step1Changes = twoSum.getVariableChanges(1);
  const changedNames = step1Changes.filter((c) => c.changed).map((c) => c.name);
  assert.ok(changedNames.includes('i'));
  assert.ok(changedNames.includes('num'));
  assert.ok(changedNames.includes('need'));
});

test('All 8 canonical problems cover all 8 algorithmic patterns with valid activeLine bounds', () => {
  assert.equal(CANONICAL_PROBLEMS.length, 8);
  const patterns = new Set(CANONICAL_PROBLEMS.map((p) => p.pattern));
  assert.equal(patterns.size, 8);

  for (const prob of CANONICAL_PROBLEMS) {
    assert.ok(prob.totalSteps >= 5, `${prob.title} should have at least 5 steps`);
    for (const step of prob.steps) {
      assert.ok(
        step.activeLine >= 1 && step.activeLine <= prob.codeLines.length,
        `${prob.title} step ${step.id} activeLine ${step.activeLine} out of range 1..${prob.codeLines.length}`
      );
      assert.ok(step.laymanNote.length > 5);
      assert.ok(step.spokenNarration.length > 5);
    }
    assert.equal(
      prob.steps[prob.totalSteps - 1].isSuccess,
      true,
      `${prob.title} final step must mark isSuccess`
    );
  }
});

test('sanitizeSpokenNarration replaces raw code operators for natural TTS', () => {
  const cleaned = sanitizeSpokenNarration('Check if a == b and map != {} and x <= 5');
  assert.equal(cleaned.includes('=='), false);
  assert.equal(cleaned.includes('!='), false);
  assert.equal(cleaned.includes('{}'), false);
  assert.equal(cleaned.includes('<='), false);
  assert.ok(cleaned.includes('equals'));
  assert.ok(cleaned.includes('empty notebook'));
});

test('validateAndHydrateProblem rejects invalid payloads and clamps out-of-range lines', () => {
  assert.throws(() => validateAndHydrateProblem(null), /JSON object/);
  assert.throws(() => validateAndHydrateProblem({ title: 'No steps' }), /codeLines|code lines/);

  const hydrated = validateAndHydrateProblem({
    number: 121,
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    pattern: 'sliding_window',
    codeLines: ['def max_profit(prices):', '    return 0'],
    steps: [
      {
        id: 1,
        phase: 'INIT',
        activeLine: 99,
        laymanNote: 'Start scan',
        spokenNarration: 'Check if a == b',
        flowDetail: 'init',
        visualState: {},
        variables: { profit: '0' },
      },
      {
        id: 2,
        phase: 'SCAN',
        activeLine: -4,
        laymanNote: 'Scan prices',
        spokenNarration: 'Scanning prices',
        flowDetail: 'scan',
        visualState: {},
        variables: { profit: '0' },
      },
      {
        id: 3,
        phase: 'RETURN',
        activeLine: 2,
        isSuccess: true,
        laymanNote: 'Done',
        spokenNarration: 'Done',
        flowDetail: 'return 0',
        visualState: {},
        variables: { profit: '0' },
      },
    ],
  });

  assert.equal(hydrated.getStep(0).activeLine, 2);
  assert.equal(hydrated.getStep(1).activeLine, 1);
  assert.equal(hydrated.getStep(0).spokenNarration.includes('=='), false);
});

test('generateStandaloneHtml produces a complete artifact', () => {
  const html = generateStandaloneHtml(CANONICAL_PROBLEMS[0]);
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('class ExecutionStep'));
  assert.ok(html.includes('class AlgorithmProblem'));
  assert.ok(html.includes('class DiagramNode'));
  assert.ok(html.includes('class DataFlowOverlay'));
  assert.ok(html.includes('class CodeTraceView'));
  assert.ok(html.includes('class VoiceNarrator'));
  assert.ok(html.includes('class PlaybackController'));
  assert.ok(html.includes('Two Sum'));
});

test('parseFisherCoderMarkdown parses GitHub table rows and infers patterns cleanly', () => {
  const sampleMarkdown = `
| # | Title | Solution | Video | Difficulty | Tags |
|---|-------|----------|-------|------------|------|
| 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | [Java](https://github.com/fishercoder1534/Leetcode/blob/master/src/main/java/com/fishercoder/solutions/firstthousand/_1.java) | | Easy | Array, Hash Table |
| 102 | [Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/) | [Java](https://github.com/fishercoder1534/Leetcode/blob/master/src/main/java/com/fishercoder/solutions/firstthousand/_102.java) | | Medium | Tree, Breadth-First Search |
| 206 | [Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/) | [Java](https://github.com/fishercoder1534/Leetcode/blob/master/src/main/java/com/fishercoder/solutions/firstthousand/_206.java) | | Easy | Linked List
`;

  const parsed = parseFisherCoderMarkdown(sampleMarkdown, 'Algorithms');
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].number, 1);
  assert.equal(parsed[0].title, 'Two Sum');
  assert.equal(parsed[0].difficulty, 'Easy');
  assert.equal(parsed[0].category, 'Algorithms');
  assert.equal(parsed[0].inferredPattern, 'hash_map');
  assert.equal(
    parsed[0].rawSolutionUrl,
    'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/src/main/java/com/fishercoder/solutions/firstthousand/_1.java'
  );
  assert.equal(parsed[1].inferredPattern, 'tree_traversal');
  assert.equal(parsed[2].inferredPattern, 'linked_list');
  assert.deepEqual(parsed[2].tags, ['Linked List']);

  const jsRows = parseFisherCoderMarkdown(
    `| 2703 | [Return Length of Arguments Passed](https://leetcode.com/problems/return-length-of-arguments-passed/) | [Java](https://github.com/fishercoder1534/Leetcode/blob/master/javascript/_2703.js) | | Easy | Javascript`,
    'JavaScript'
  );
  assert.equal(jsRows.length, 1);
  assert.equal(jsRows[0].category, 'JavaScript');
  assert.equal(jsRows[0].difficulty, 'Easy');
  assert.deepEqual(jsRows[0].tags, ['Javascript']);

  assert.equal(inferPatternFromTags(['Dynamic Programming'], 'House Robber'), 'dynamic_programming');
  assert.equal(inferPatternFromTags(['Binary Search'], 'Search Insert Position'), 'binary_search');
  assert.equal(
    inferPatternFromTags([], 'Longest Substring Without Repeating Characters'),
    'sliding_window'
  );
  assert.equal(inferPatternFromTags([], 'Longest Palindromic Substring'), 'sliding_window');
  assert.equal(inferPatternFromTags(['BST'], 'Validate BST'), 'tree_traversal');
  assert.equal(
    toRawGithubUrl('https://github.com/fishercoder1534/Leetcode/blob/master/foo.java'),
    'https://raw.githubusercontent.com/fishercoder1534/Leetcode/master/foo.java'
  );
});

test('queryFisherCoderCatalog filters by query, difficulty, pattern, category, and paginates', () => {
  const all = queryFisherCoderCatalog(FALLBACK_FISHERCODER_CATALOG, { page: 1, limit: 5 });
  assert.equal(all.items.length, 5);
  assert.ok(all.total >= 15);
  assert.ok(all.totalPages >= 3);

  const easyTrees = queryFisherCoderCatalog(FALLBACK_FISHERCODER_CATALOG, {
    difficulty: 'Medium',
    pattern: 'tree_traversal',
    category: 'Algorithms',
  });
  assert.ok(easyTrees.items.length >= 1);
  assert.ok(
    easyTrees.items.every(
      (e) =>
        e.difficulty === 'Medium' &&
        e.inferredPattern === 'tree_traversal' &&
        e.category === 'Algorithms'
    )
  );

  const byNum = queryFisherCoderCatalog(FALLBACK_FISHERCODER_CATALOG, { q: '#121' });
  assert.ok(byNum.items.some((e) => e.number === 121));

  // Verify complete bundled index covers all 2,000+ fishercoder1534/Leetcode entries across all 4 categories
  assert.ok(
    FULL_FISHERCODER_CATALOG.length >= 2000,
    `Expected >= 2000 bundled problems, got ${FULL_FISHERCODER_CATALOG.length}`
  );
  const counts = computeCategoryCounts(FULL_FISHERCODER_CATALOG);
  assert.ok(counts.Algorithms > 1900, `Expected >1900 Algorithms, got ${counts.Algorithms}`);
  assert.ok(counts.Database > 100, `Expected >100 Database, got ${counts.Database}`);
  assert.ok(counts.JavaScript >= 4, `Expected >=4 JavaScript, got ${counts.JavaScript}`);
  assert.ok(counts.Shell >= 4, `Expected >=4 Shell, got ${counts.Shell}`);

  const highNum = queryFisherCoderCatalog(FULL_FISHERCODER_CATALOG, { q: '#3198' });
  assert.ok(highNum.items.some((e) => e.number === 3198));
  const latestNum = queryFisherCoderCatalog(FULL_FISHERCODER_CATALOG, { q: '#4126' });
  assert.ok(latestNum.items.some((e) => e.number === 4126));
});

test('parseGeminiApiError extracts clean 503 UNAVAILABLE guidance and callWithModelFallback fails over', async () => {
  const raw503 = new Error(
    '{"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}}'
  );
  const parsed = parseGeminiApiError(raw503);
  assert.equal(parsed.status, 503);
  assert.equal(parsed.code, 'UNAVAILABLE');
  assert.equal(parsed.isTransient, true);
  assert.equal(parsed.message.includes('{"error"'), false);

  const calls: string[] = [];
  const { result, modelUsed } = await callWithModelFallback(
    ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
    async (model) => {
      calls.push(model);
      if (model === 'gemini-4-hydrogen') {
        throw raw503;
      }
      return 'ok-from-fallback';
    },
    { attemptsPerModel: 2, baseDelayMs: 1, sleep: async () => {} }
  );

  assert.equal(result, 'ok-from-fallback');
  assert.equal(modelUsed, 'gemini-3.1-flash-lite');
  assert.deepEqual(calls, [
    'gemini-4-hydrogen',
    'gemini-4-hydrogen',
    'gemini-3.1-flash-lite',
  ]);
});

test('generateStandaloneHtml escapes model-generated values before inserting them as HTML', () => {
  const base = CANONICAL_PROBLEMS[0].toJSON();
  const evil = '<img src=x onerror=alert(1)>';
  const problem = validateAndHydrateProblem({
    ...base,
    title: `Two Sum ${evil}`,
    steps: base.steps.map((s) => ({ ...s, flowDetail: evil })),
  });
  const html = generateStandaloneHtml(problem);
  // Static header is escaped at build time.
  assert.equal(html.includes(`Two Sum ${evil}</h1>`), false);
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  // Runtime renderer routes dynamic values through esc().
  assert.ok(html.includes('esc(s.flowDetail)'));
  assert.ok(html.includes('esc(item.value)'));
  assert.ok(html.includes('safeColor(edge.color)'));
  // Serialized data cannot close the script tag.
  assert.equal(/<\/script>[\s\S]*<\/script>[\s\S]*<\/script>/.test(html.split('const PROBLEM_DATA')[1] ?? ''), false);
});

test('createRateLimiter allows up to max per window, then blocks until reset', () => {
  let t = 0;
  const check = createRateLimiter({ windowMs: 1000, max: 2 }, () => t);
  assert.equal(check('a').allowed, true);
  assert.equal(check('a').allowed, true);
  const blocked = check('a');
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSec, 1);
  assert.equal(check('b').allowed, true, 'keys are independent');
  t = 1000;
  assert.equal(check('a').allowed, true, 'window resets');
});
