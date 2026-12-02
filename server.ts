import express from 'express';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { validateAndHydrateProblem } from './src/engine/skillSpec.ts';
import {
  FALLBACK_FISHERCODER_CATALOG,
  FISHERCODER_MARKDOWN_SOURCES,
  parseFisherCoderMarkdown,
  queryFisherCoderCatalog,
} from './src/engine/fishercoderCatalog.ts';
import type {
  FisherCoderCategory,
  FisherCoderEntry,
} from './src/engine/fishercoderCatalog.ts';
import type { AlgorithmPattern, Difficulty } from './src/engine/types.ts';
import {
  callWithModelFallback,
  parseGeminiApiError,
} from './src/engine/geminiResilience.ts';
import { createRateLimiter } from './src/engine/rateLimit.ts';

dotenv.config();

// Per-IP limits on the paid Gemini endpoints, plus a global daily ceiling so a
// crowd (or a script) can't drain the quota during a live demo.
const synthesizePerIp = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 6 });
const ttsPerIp = createRateLimiter({ windowMs: 60 * 1000, max: 40 });
const synthesizeGlobal = createRateLimiter({
  windowMs: 24 * 60 * 60 * 1000,
  max: Number(process.env.SYNTH_DAILY_CAP || 300),
});

function limitOrReject(
  limiter: ReturnType<typeof createRateLimiter>,
  key: string,
  res: express.Response,
  message: string
): boolean {
  const verdict = limiter(key);
  if (verdict.allowed) return true;
  res.setHeader('Retry-After', String(verdict.retryAfterSec));
  res.status(429).json({ error: message, code: 'RATE_LIMITED', retryable: true });
  return false;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SYSTEM_INSTRUCTION = `You are the Universal LeetCode Problem Solver & Dual-Frame Visual Explainer Agent.
Execute the 4-Phase Skill strictly:
Phase 1 (Decomposition): Classify the user's LeetCode problem into one of the 8 patterns: hash_map, stack, sliding_window, two_pointers, binary_search, linked_list, tree_traversal, or dynamic_programming. Choose a concise 4 to 6 element pedagogical example input that demonstrates both miss/advance branches and the final hit/return branch. Write clean, idiomatic Python (6 to 14 lines).
Phase 2 (Layman Metaphor): Invent or apply a concrete everyday physical metaphor (e.g. Coat Check Notebook, Cafeteria Tray Dispenser, Expanding Camera Lens, Left & Right Scouts, Dictionary Page Guessing, Coupled Train Cars, Explorer Team with Walkie-Talkie Queue, Stepping Stones).
Phase 3 (Atomic ExecutionStep[] Trace): Dry-run your exact Python code on the chosen input and output 6 to 11 immutable ExecutionStep objects.
CRITICAL RULES:
- activeLine MUST be a valid 1-based line number matching codeLines.
- spokenNarration MUST be natural conversational English with ZERO raw code symbols (write "equals" not "==", "empty notebook" not "{}", "is in" not "in").
- For every step, populate visualState cleanly:
  - For array/sequence/stack/sliding_window/two_pointers/binary_search/linked_list/dp: populate visualState.items with ids "item-0", "item-1", ... and states from: default, active, highlight, matched, eliminated, visited, window.
  - For tree_traversal: populate visualState.treeNodes with ids like "tree-1", x in 15..85, y in 18..85, optional leftId/rightId, and states: default, active, queued, visited.
  - Always include visualState.workbench (id: "workbench") and visualState.secondary (id: "secondary") so activeEdges can connect "item-N" (or "tree-N") <-> "workbench" <-> "secondary".
  - activeEdges must use from/to values matching existing ids ("item-0", "workbench", "secondary", etc.) and hex colors like "#2563EB", "#0D9488", "#D97706", "#DC2626", "#059669".
  - Put key-value tracked variables as an array of { name, value } pairs in step.variableList so the Live Variable Inspector updates every step.
  - Mark isSuccess: true ONLY on the final RETURN step.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    number: { type: Type.INTEGER, description: 'LeetCode problem number' },
    title: { type: Type.STRING, description: 'Problem title' },
    difficulty: { type: Type.STRING, description: 'Easy, Medium, or Hard' },
    pattern: {
      type: Type.STRING,
      description:
        'One of: hash_map, stack, sliding_window, two_pointers, binary_search, linked_list, tree_traversal, dynamic_programming',
    },
    timeComplexity: { type: Type.STRING },
    spaceComplexity: { type: Type.STRING },
    inputSummary: { type: Type.STRING },
    goalSummary: { type: Type.STRING },
    analogyTitle: { type: Type.STRING },
    analogyText: { type: Type.STRING },
    codeLines: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          phase: { type: Type.STRING },
          activeLine: { type: Type.INTEGER },
          isSuccess: { type: Type.BOOLEAN },
          laymanNote: { type: Type.STRING },
          spokenNarration: { type: Type.STRING },
          flowDetail: { type: Type.STRING },
          variableList: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                value: { type: Type.STRING },
              },
              required: ['name', 'value'],
            },
          },
          activeEdges: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                from: { type: Type.STRING },
                to: { type: Type.STRING },
                fromPort: { type: Type.STRING },
                toPort: { type: Type.STRING },
                color: { type: Type.STRING },
                label: { type: Type.STRING },
              },
              required: ['from', 'to', 'color', 'label'],
            },
          },
          visualState: {
            type: Type.OBJECT,
            properties: {
              stageLabel: { type: Type.STRING },
              outputBanner: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    index: { type: Type.INTEGER },
                    value: { type: Type.STRING },
                    label: { type: Type.STRING },
                    barHeight: { type: Type.NUMBER },
                    state: { type: Type.STRING },
                  },
                  required: ['id', 'index', 'value', 'state'],
                },
              },
              pointers: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    targetIndex: { type: Type.INTEGER },
                    color: { type: Type.STRING },
                  },
                  required: ['name', 'targetIndex', 'color'],
                },
              },
              workbench: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  expression: { type: Type.STRING },
                  result: { type: Type.STRING },
                  verdict: { type: Type.STRING },
                  status: { type: Type.STRING },
                },
                required: ['id', 'title', 'expression', 'result', 'status'],
              },
              secondary: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  subtitle: { type: Type.STRING },
                  kind: { type: Type.STRING },
                  entries: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        key: { type: Type.STRING },
                        value: { type: Type.STRING },
                        state: { type: Type.STRING },
                      },
                      required: ['key', 'value'],
                    },
                  },
                },
                required: ['id', 'title', 'kind', 'entries'],
              },
              windowRange: {
                type: Type.OBJECT,
                properties: {
                  left: { type: Type.INTEGER },
                  right: { type: Type.INTEGER },
                  label: { type: Type.STRING },
                  bestLabel: { type: Type.STRING },
                },
                required: ['left', 'right'],
              },
              treeNodes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    value: { type: Type.STRING },
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER },
                    leftId: { type: Type.STRING },
                    rightId: { type: Type.STRING },
                    state: { type: Type.STRING },
                  },
                  required: ['id', 'value', 'x', 'y', 'state'],
                },
              },
            },
          },
        },
        required: [
          'id',
          'phase',
          'activeLine',
          'laymanNote',
          'spokenNarration',
          'flowDetail',
          'variableList',
          'visualState',
        ],
      },
    },
  },
  required: [
    'number',
    'title',
    'difficulty',
    'pattern',
    'timeComplexity',
    'spaceComplexity',
    'inputSummary',
    'goalSummary',
    'analogyTitle',
    'analogyText',
    'codeLines',
    'steps',
  ],
};

const EXPLAIN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    pattern: { type: Type.STRING },
    approach: { type: Type.STRING },
    keySteps: { type: Type.ARRAY, items: { type: Type.STRING } },
    timeComplexity: { type: Type.STRING },
    spaceComplexity: { type: Type.STRING },
    python: { type: Type.STRING },
    cpp: { type: Type.STRING },
    java: { type: Type.STRING },
    pitfalls: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['summary', 'pattern', 'approach', 'keySteps', 'timeComplexity', 'spaceComplexity', 'python', 'cpp', 'java', 'pitfalls'],
};
const explainCache = new Map<number, Record<string, unknown>>();
const explainPerIp = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 10 });

const VALID_VOICES = new Set(['Kore', 'Puck', 'Zephyr', 'Charon', 'Fenrir']);
const ttsCache = new Map<string, string>();

let fisherCoderCatalogCache: {
  entries: FisherCoderEntry[];
  fetchedAt: number;
  source: 'github' | 'fallback';
} | null = null;

async function loadFisherCoderCatalog(): Promise<{
  entries: FisherCoderEntry[];
  source: 'github' | 'fallback';
}> {
  const now = Date.now();
  if (
    fisherCoderCatalogCache &&
    fisherCoderCatalogCache.source === 'github' &&
    now - fisherCoderCatalogCache.fetchedAt < 30 * 60 * 1000
  ) {
    return {
      entries: fisherCoderCatalogCache.entries,
      source: fisherCoderCatalogCache.source,
    };
  }

  try {
    const responses = await Promise.all(
      FISHERCODER_MARKDOWN_SOURCES.map(async (src) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 10000);
        try {
          const res = await fetch(src.url, {
            signal: controller.signal,
            headers: { 'User-Agent': 'algostage-catalog-indexer' },
          });
          if (!res.ok) return { category: src.category, md: '' };
          return { category: src.category, md: await res.text() };
        } catch {
          return { category: src.category, md: '' };
        } finally {
          clearTimeout(timer);
        }
      })
    );

    const byKey = new Map<string, FisherCoderEntry>();
    for (const entry of FALLBACK_FISHERCODER_CATALOG) {
      byKey.set(`${entry.category}:${entry.number}`, entry);
    }
    let liveParsedCount = 0;
    for (const { category, md } of responses) {
      if (!md) continue;
      for (const entry of parseFisherCoderMarkdown(md, category)) {
        liveParsedCount += 1;
        byKey.set(`${entry.category}:${entry.number}`, entry);
      }
    }

    const sorted = Array.from(byKey.values()).sort((a, b) => a.number - b.number);
    if (liveParsedCount > 50) {
      fisherCoderCatalogCache = {
        entries: sorted,
        fetchedAt: now,
        source: 'github',
      };
      return { entries: sorted, source: 'github' };
    }
  } catch {
    // Fall back without poisoning long-term cache
  }

  return { entries: FALLBACK_FISHERCODER_CATALOG, source: 'fallback' };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add a valid key in Settings > Secrets to run live agent synthesis or studio neural voice.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function fetchFisherCoderReferenceSource(rawUrl: string): Promise<string> {
  if (
    !rawUrl ||
    !rawUrl.startsWith(
      'https://raw.githubusercontent.com/fishercoder1534/Leetcode/'
    )
  ) {
    return '';
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(rawUrl, { signal: controller.signal });
    if (!res.ok) return '';
    const text = await res.text();
    return text.slice(0, 2200);
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  // Behind Cloud Run's proxy: use X-Forwarded-For for client IPs.
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Full fishercoder1534/Leetcode catalog search & pagination (Algorithms + Database + JS + Shell)
  app.get('/api/fishercoder/catalog', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const difficulty =
      typeof req.query.difficulty === 'string'
        ? (req.query.difficulty as Difficulty | 'all')
        : 'all';
    const pattern =
      typeof req.query.pattern === 'string'
        ? (req.query.pattern as AlgorithmPattern | 'all')
        : 'all';
    const category =
      typeof req.query.category === 'string'
        ? (req.query.category as FisherCoderCategory | 'all')
        : 'all';
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 24);

    const { entries, source } = await loadFisherCoderCatalog();
    const result = queryFisherCoderCatalog(entries, {
      q,
      difficulty,
      pattern,
      category,
      page: Number.isFinite(page) ? page : 1,
      limit: Number.isFinite(limit) ? limit : 24,
    });

    const categoryCounts: Record<FisherCoderCategory, number> = {
      Algorithms: 0,
      Database: 0,
      JavaScript: 0,
      Shell: 0,
    };
    for (const item of entries) {
      categoryCounts[item.category] = (categoryCounts[item.category] ?? 0) + 1;
    }

    res.json({
      ...result,
      repoTotal: entries.length,
      categoryCounts,
      source,
      repoUrl: 'https://github.com/fishercoder1534/Leetcode',
    });
  });

  // Studio Neural Voice Narration via Gemini 3.8 Flash Lite TTS
  app.post('/api/tts', async (req, res) => {
    const text =
      typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 650) : '';
    const requestedVoice =
      typeof req.body?.voiceName === 'string' ? req.body.voiceName : 'Kore';
    const voiceName = VALID_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';

    if (!text) {
      res.status(400).json({ error: 'Text is required for speech generation.' });
      return;
    }
    if (
      !limitOrReject(ttsPerIp, req.ip ?? 'unknown', res, 'Too many voice requests. Falling back to browser voice.')
    ) {
      return;
    }

    const cacheKey = `${voiceName}::${text}`;
    const cachedBase64 = ttsCache.get(cacheKey);
    if (cachedBase64) {
      res.json({ audioBase64: cachedBase64, mimeType: 'audio/wav', cached: true });
      return;
    }

    try {
      const ai = getGeminiClient();
      const { result: response } = await callWithModelFallback(
        ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'],
        (model) =>
          ai.models.generateContent({
            model,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text,
                    speechMetadata: {
                      style:
                        'Warm, articulate, encouraging computer science tutor explaining clearly at an approachable pace',
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          }),
        { attemptsPerModel: 2, baseDelayMs: 650 }
      );

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'TTS model returned no audio data.' });
        return;
      }

      if (ttsCache.size > 160) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (err: unknown) {
      const parsed = parseGeminiApiError(err);
      res.status(parsed.status).json({
        error: parsed.message,
        code: parsed.code,
        retryable: parsed.isTransient,
      });
    }
  });

  // 4-Phase Universal LeetCode Visualization Agent (grounded in fishercoder1534/Leetcode when available)
  app.post('/api/agent/synthesize', async (req, res) => {
    const problemQuery =
      typeof req.body?.problemQuery === 'string' ? req.body.problemQuery.trim() : '';
    const customInput =
      typeof req.body?.customInput === 'string' ? req.body.customInput.trim() : '';
    const rawSolutionUrl =
      typeof req.body?.rawSolutionUrl === 'string'
        ? req.body.rawSolutionUrl.trim()
        : '';

    if (!problemQuery) {
      res
        .status(400)
        .json({ error: 'Please enter a LeetCode problem name, number, or description.' });
      return;
    }
    if (problemQuery.length > 300 || customInput.length > 300) {
      res.status(400).json({ error: 'Please keep the problem and custom input under 300 characters each.' });
      return;
    }
    if (
      !limitOrReject(
        synthesizePerIp,
        req.ip ?? 'unknown',
        res,
        'You have generated several walkthroughs in a short time. Please wait a few minutes and try again.'
      ) ||
      !limitOrReject(
        synthesizeGlobal,
        'global',
        res,
        'AI walkthrough generation has hit its daily limit. The hand-checked walkthroughs and practice problems are still available.'
      )
    ) {
      return;
    }

    try {
      const ai = getGeminiClient();
      const referenceJava = await fetchFisherCoderReferenceSource(rawSolutionUrl);
      const refSnippet = referenceJava
        ? `\nReference solution from fishercoder1534/Leetcode (translate the optimal algorithmic idea into concise traceable Python):\n\`\`\`java\n${referenceJava}\n\`\`\``
        : '';

      const prompt = customInput
        ? `Apply the Universal LeetCode Solver & Dual-Frame Visual Explainer Skill to: "${problemQuery}". Use this specific example input for the dry-run trace: "${customInput}".${refSnippet}`
        : `Apply the Universal LeetCode Solver & Dual-Frame Visual Explainer Skill to: "${problemQuery}". Choose a crisp 4 to 6 element example input that clearly shows both intermediate progression and the winning step.${refSnippet}`;

      const { result: response, modelUsed } = await callWithModelFallback(
        ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
        (model) =>
          ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              responseMimeType: 'application/json',
              responseSchema: RESPONSE_SCHEMA,
              ...(model === 'gemini-4-hydrogen'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          }),
        { attemptsPerModel: 2, baseDelayMs: 900 }
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res
          .status(502)
          .json({ error: 'The agent returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const rawSteps = Array.isArray(parsed.steps) ? parsed.steps : [];
      const normalizedSteps = rawSteps.map((step: Record<string, unknown>) => {
        const variableList = Array.isArray(step.variableList) ? step.variableList : [];
        const variables: Record<string, string> = {};
        for (const item of variableList) {
          if (item && typeof item === 'object' && 'name' in item && 'value' in item) {
            variables[String((item as { name: string }).name)] = String(
              (item as { value: string }).value
            );
          }
        }
        return {
          ...step,
          variables,
        };
      });

      const hydrated = validateAndHydrateProblem({
        ...parsed,
        id: `lc-gen-${Date.now()}`,
        isGenerated: true,
        steps: normalizedSteps,
      });

      res.json({ problem: hydrated.toJSON(), modelUsed });
    } catch (err: unknown) {
      const parsed = parseGeminiApiError(err);
      res.status(parsed.status).json({
        error: parsed.message,
        code: parsed.code,
        retryable: parsed.isTransient,
      });
    }
  });

  // AI explanation for LeetCode problems outside the hand-verified set:
  // best approach, complexity, and LeetCode-format code in Python, C++ and Java.
  app.post('/api/leetcode/explain', async (req, res) => {
    const number = Number(req.body?.number);
    if (!Number.isInteger(number) || number < 1 || number > 5000) {
      res.status(400).json({ error: 'Please provide a valid LeetCode problem number.' });
      return;
    }
    const { entries } = await loadFisherCoderCatalog();
    const entry =
      entries.find((e) => e.number === number && e.category === 'Algorithms') ??
      entries.find((e) => e.number === number);
    if (!entry) {
      res.status(404).json({ error: `LeetCode #${number} isn't in our catalog.` });
      return;
    }

    const cached = explainCache.get(number);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }
    if (
      !limitOrReject(explainPerIp, req.ip ?? 'unknown', res, 'You have requested several AI explanations in a short time. Please wait a few minutes.') ||
      !limitOrReject(synthesizeGlobal, 'global', res, 'AI explanations have hit their daily limit. The verified sheet problems are still fully available.')
    ) {
      return;
    }

    try {
      const ai = getGeminiClient();
      const referenceJava = await fetchFisherCoderReferenceSource(entry.rawSolutionUrl);
      const prompt = `Explain LeetCode problem #${entry.number}: "${entry.title}" (${entry.difficulty}) for a student preparing for coding interviews.
Return the optimal approach.
- summary: one sentence describing what the problem asks, in your own words.
- pattern: the main technique (e.g. "Sliding window", "Monotonic stack", "Union Find").
- approach: 4-7 sentences explaining the idea plainly, including why it is correct and why naive approaches are slower.
- keySteps: 3-6 short imperative steps of the algorithm.
- timeComplexity / spaceComplexity: Big-O with a short justification each (e.g. "O(n) — each index is pushed and popped at most once").
- python, cpp, java: complete solutions in LeetCode's exact submission format (class Solution with LeetCode's method name and signature; C++17 with specific headers; Java 11). Code only, no markdown fences.
- pitfalls: 2-4 common mistakes or edge cases.${
        referenceJava
          ? `\nA reference Java solution from the open-source fishercoder1534/Leetcode repository (use it to confirm the signature and approach, but write your own clean code):\n\`\`\`java\n${referenceJava}\n\`\`\``
          : ''
      }`;

      const { result: response, modelUsed } = await callWithModelFallback(
        ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
        (model) =>
          ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: EXPLAIN_SCHEMA,
              ...(model === 'gemini-4-hydrogen' ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
            },
          }),
        { attemptsPerModel: 2, baseDelayMs: 900 }
      );
      const raw = (response.text ?? '').trim();
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const str = (v: unknown) => (typeof v === 'string' ? v : '');
      const strList = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 8) : []);
      const payload = {
        number: entry.number,
        title: entry.title,
        difficulty: entry.difficulty,
        summary: str(parsed.summary),
        pattern: str(parsed.pattern),
        approach: str(parsed.approach),
        keySteps: strList(parsed.keySteps),
        timeComplexity: str(parsed.timeComplexity),
        spaceComplexity: str(parsed.spaceComplexity),
        code: { python: str(parsed.python), cpp: str(parsed.cpp), java: str(parsed.java) },
        pitfalls: strList(parsed.pitfalls),
        modelUsed,
        generatedAt: Date.now(),
      };
      if (!payload.approach || !payload.code.python) {
        res.status(502).json({ error: 'The AI returned an incomplete explanation. Please try again.' });
        return;
      }
      if (explainCache.size > 500) {
        const first = explainCache.keys().next().value;
        if (first !== undefined) explainCache.delete(first);
      }
      explainCache.set(number, payload);
      res.json(payload);
    } catch (err: unknown) {
      const parsed = parseGeminiApiError(err);
      res.status(parsed.status).json({ error: parsed.message, code: parsed.code, retryable: parsed.isTransient });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`AlgoStage server listening on http://localhost:${port}`);
  });
}

startServer();
