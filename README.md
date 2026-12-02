# AlgoStage

**Watch the algorithm run. Then write it yourself.**

AlgoStage is a free DSA learning site with three ways in:

- **DSA Sheet.** 82 problems in 12 topics (arrays → graphs → DP → bits), with progress, ticks and revision stars.
- **LeetCode lookup.** Type any problem number to get the best approach, time and space complexity, a visual step-through, and LeetCode-ready code in **C++, Python and Java**.
- **Roadmaps.** DSA, AI/ML and web dev, with concepts, curated free resources, quizzes and projects.

Every sheet problem has:

| | |
|---|---|
| Best approach | Original explanation, plus hints that unlock one at a time |
| Complexity | Time and space, with the reasoning |
| Visual solution | The solution actually running, recorded line by line: arrays with moving pointers, hash maps filling up, grids, linked lists, trees and the recursion depth. Learners can also visualize their *own* code. |
| Code | C++, Python and Java in LeetCode submission format. Every solution is compiled and run against the problem's tests (246 solutions in all). |
| Practice | An in-browser Python editor with sample and hidden tests, exact failing input, time limits, and design-class problems (Min Stack, Trie, Median Finder) |

Problems outside the sheet get an AI explanation in the same layout, clearly labelled as unverified. The 8 hand-built narrated animations (Two Sum, Valid Parentheses, …) are still available under Walkthroughs.

No sign-up and nothing to install: code runs in the learner's browser (Pyodide/WebAssembly), so practice costs nothing to serve.

Problem statements, hints and explanations are written for AlgoStage. "Open on LeetCode" links point to the original problems. We don't copy paid or premium content.

## Run locally

Requires Node 20+ and Python 3.10+ (Python only for the content verifier).

```bash
npm install
cp .env.example .env      # add GEMINI_API_KEY to enable AI walkthroughs and AI voice (optional)
npm run dev               # http://localhost:3000
```

Without a Gemini key everything still works except AI-generated walkthroughs; narration falls back to the browser's built-in voice.

```bash
npm test                  # unit tests (engine, exporter escaping, rate limiter, catalog)
npm run verify:practice   # runs every reference solution and starter stub against its tests
npm run lint              # typecheck
npm run build && npm start  # production build + server
```

## How it's built

- **Frontend:** React 19, Vite, Tailwind CSS 4, CodeMirror 6. Uses a hash router, so links are shareable with no server config.
- **Practice runner:** Pyodide in a Web Worker (`src/practice/`). Each run gets a fresh namespace and a 6-second limit; infinite loops are stopped by terminating the worker. The same Python harness drives the offline verifier (`scripts/verify-practice.ts`), so the site and CI judge code identically.
- **Content:** typed data in `src/content/`: practice problems, multi-language solutions, the sheet (`sheet.ts`) and roadmaps. Add a problem by adding an entry, then run `npm run verify:practice`.
- **Visual solutions:** `sys.settrace` inside Pyodide records each executed line with a JSON snapshot of the locals (`_algostage_trace` in `src/practice/harness.ts`), and `src/components/TraceVisualizer.tsx` renders it.
- **Progress:** stored in the browser (`src/lib/progress.ts`), behind one module so it can move to accounts later.
- **Server:** Express (`server.ts`) serves the app and four endpoints: catalog search, AI LeetCode explanations, Gemini walkthrough generation, Gemini TTS. The two paid endpoints are rate-limited per IP, with a global daily cap (`SYNTH_DAILY_CAP`, default 300).

## Project layout

```
server.ts                  Express server + API
src/App.tsx                Routes: / · /sheet · /leetcode/:n · /practice/:id · /roadmaps · /learn · /catalog
src/pages/                 One file per page
src/components/            Visualizer stage, code trace, playback bar, quiz, shared UI
src/content/               Practice problems, roadmaps, content types
src/practice/              Pyodide worker, runner, Python test harness
src/engine/                Walkthrough model, validation, voice, exporter, rate limiter
src/data/                  Hand-built walkthroughs + catalog snapshot
scripts/verify-practice.ts Content verifier
```

## Credits

AlgoStage started as a prototype visualizer by an NITW alum and was taken over and rebuilt into a learning platform. The catalog index comes from the open-source [fishercoder1534/Leetcode](https://github.com/fishercoder1534/Leetcode) repository.
