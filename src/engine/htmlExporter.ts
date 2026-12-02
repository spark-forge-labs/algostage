import { AlgorithmProblem } from './types';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * PHASE 4: Single-File Self-Contained OOP HTML Synthesizer
 * Compiles any AlgorithmProblem into a standalone runnable .html artifact
 * implementing the exact 5-Layer OOP Architecture Blueprint.
 */
export function generateStandaloneHtml(problem: AlgorithmProblem): string {
  const serialized = JSON.stringify(problem.toJSON()).replace(/<\//g, '<\\/');
  const safeTitle = escapeHtml(`LeetCode ${problem.number}: ${problem.title}`);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — Dual-Frame Visual Explainer</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background: #f8fafc; color: #0f172a; }
    h1, h2, h3 { font-family: 'Bricolage Grotesque', system-ui, sans-serif; }
    .font-mono { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }
    .dot-grid { background-color: #ffffff; background-image: radial-gradient(#cbd5e1 1px, transparent 1px); background-size: 20px 20px; }
  </style>
</head>
<body class="min-h-screen flex flex-col">
  <header class="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-bold text-slate-900">#${problem.number}. ${escapeHtml(problem.title)}</h1>
      <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(problem.difficulty)} · ${escapeHtml(problem.timeComplexity)} Time · ${escapeHtml(problem.spaceComplexity)} Space · ${escapeHtml(problem.inputSummary)}</p>
    </div>
    <p class="text-sm text-slate-600 max-w-md">${escapeHtml(problem.analogyTitle)}: ${escapeHtml(problem.analogyText)}</p>
  </header>

  <main class="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
    <section class="lg:col-span-6 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
      <div class="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
        <h2 class="text-base font-semibold text-slate-900">Layman Visual Diagram</h2>
        <span id="phase-label" class="font-mono text-xs font-semibold text-blue-700">INIT</span>
      </div>
      <div id="diagram-stage" class="relative flex-1 min-h-[380px] p-5 dot-grid flex flex-col justify-between gap-6">
        <svg id="flow-svg" class="pointer-events-none absolute inset-0 w-full h-full z-20"><g id="flow-edges"></g></svg>
        <div id="node-array" class="relative z-10 bg-white/95 border border-slate-200 rounded-lg p-4"></div>
        <div class="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div id="node-workbench" class="bg-white/95 border border-slate-200 rounded-lg p-4"></div>
          <div id="node-secondary" class="bg-white/95 border border-slate-200 rounded-lg p-4"></div>
        </div>
      </div>
      <div class="px-5 py-4 bg-slate-50 border-t border-slate-200">
        <p id="layman-caption" class="text-sm text-slate-800 leading-relaxed"></p>
      </div>
    </section>

    <section class="lg:col-span-6 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
      <div class="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
        <h2 class="text-base font-semibold text-slate-900">Python Execution &amp; Data Flow</h2>
        <span id="step-counter" class="font-mono text-xs text-slate-500">Step 1</span>
      </div>
      <div id="code-block" class="bg-slate-900 text-slate-200 font-mono text-xs p-4 overflow-x-auto leading-6"></div>
      <div class="p-4 border-t border-slate-200">
        <h3 class="text-xs font-semibold text-slate-500 mb-2">Live Variable Inspector</h3>
        <div id="var-inspector" class="grid grid-cols-2 sm:grid-cols-3 gap-2"></div>
      </div>
      <div class="p-4 border-t border-slate-200 flex-1 bg-slate-50 overflow-y-auto max-h-48">
        <h3 class="text-xs font-semibold text-slate-500 mb-2">Execution Data Flow Log</h3>
        <ol id="trace-log" class="space-y-1.5 font-mono text-xs"></ol>
      </div>
    </section>
  </main>

  <footer class="bg-white border-t border-slate-200 px-6 py-4">
    <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-2">
        <button id="btn-reset" class="px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50">Reset</button>
        <button id="btn-prev" class="px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50">Back</button>
        <button id="btn-play" class="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700">Play</button>
        <button id="btn-next" class="px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50">Next</button>
      </div>
      <input id="scrubber" type="range" min="0" max="0" value="0" class="flex-1 min-w-[180px] accent-blue-600" />
      <div class="flex items-center gap-2">
        <button id="btn-mute" class="px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50">Voice On</button>
      </div>
    </div>
  </footer>

  <script>
    const PROBLEM_DATA = ${serialized};

    // Every model-generated string is escaped before it touches innerHTML.
    const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const safeColor = (c) => (/^#[0-9a-fA-F]{3,8}$/.test(String(c || '')) ? c : '#2563EB');

    // LAYER 1: Immutable Step Value Object & Problem Aggregate
    class ExecutionStep {
      constructor(init) {
        Object.assign(this, init);
        Object.freeze(this);
      }
    }

    class AlgorithmProblem {
      constructor(data) {
        Object.assign(this, data);
        this.steps = data.steps.map(s => new ExecutionStep(s));
      }
      get totalSteps() { return this.steps.length; }
      getStep(i) { return this.steps[Math.max(0, Math.min(i, this.steps.length - 1))]; }
    }

    // LAYER 2: Polymorphic Diagram Nodes & SVG DataFlowOverlay
    class DiagramNode {
      constructor(elementId, stageId) {
        this.el = document.getElementById(elementId);
        this.stageEl = document.getElementById(stageId);
      }
      getAnchorPoint(port = 'center') {
        const s = this.stageEl.getBoundingClientRect();
        const r = this.el.getBoundingClientRect();
        const cx = r.left - s.left + r.width / 2;
        const cy = r.top - s.top + r.height / 2;
        if (port === 'top') return { x: cx, y: r.top - s.top };
        if (port === 'bottom') return { x: cx, y: r.bottom - s.top };
        if (port === 'left') return { x: r.left - s.left, y: cy };
        if (port === 'right') return { x: r.right - s.left, y: cy };
        return { x: cx, y: cy };
      }
    }

    class DataFlowOverlay {
      constructor(svgId, groupId, registry) {
        this.svg = document.getElementById(svgId);
        this.group = document.getElementById(groupId);
        this.registry = registry;
      }
      render(step) {
        this.group.innerHTML = '';
        (step.activeEdges || []).forEach((edge, idx) => {
          const fromNode = this.registry[edge.from] || this.registry['array'];
          const toNode = this.registry[edge.to] || this.registry['secondary'];
          if (!fromNode || !toNode) return;
          const p1 = fromNode.getAnchorPoint(edge.fromPort || 'bottom');
          const p2 = toNode.getAnchorPoint(edge.toPort || 'top');
          const mx = (p1.x + p2.x) / 2;
          const my = (p1.y + p2.y) / 2 - 28;
          const d = 'M ' + p1.x + ' ' + p1.y + ' Q ' + mx + ' ' + my + ' ' + p2.x + ' ' + p2.y;
          const pathId = 'flow-path-' + idx;
          const color = safeColor(edge.color);
          this.group.insertAdjacentHTML('beforeend',
            '<path id="' + pathId + '" d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-dasharray="6 4" opacity="0.85" />' +
            '<circle r="4.5" fill="' + color + '"><animateMotion dur="1.4s" repeatCount="indefinite"><mpath href="#' + pathId + '"/></animateMotion></circle>'
          );
        });
      }
    }

    // LAYER 3: Synchronized Code & Memory Inspector
    class CodeTraceView {
      constructor(problem) {
        this.problem = problem;
        this.codeEl = document.getElementById('code-block');
        this.varEl = document.getElementById('var-inspector');
        this.logEl = document.getElementById('trace-log');
        this.counterEl = document.getElementById('step-counter');
      }
      render(step, index) {
        this.counterEl.textContent = 'Step ' + (index + 1) + ' / ' + this.problem.totalSteps;
        this.codeEl.innerHTML = this.problem.codeLines.map((line, idx) => {
          const active = (idx + 1) === step.activeLine;
          return '<div class="px-2 py-0.5 rounded ' + (active ? 'bg-blue-600/30 text-white font-semibold' : 'text-slate-300') + '">' +
            '<span class="inline-block w-6 text-slate-500 select-none">' + (idx + 1) + '</span>' +
            esc(line) + '</div>';
        }).join('');
        const prev = index > 0 ? this.problem.getStep(index - 1) : null;
        this.varEl.innerHTML = Object.entries(step.variables || {}).map(([k, v]) => {
          const changed = prev && prev.variables[k] !== v;
          return '<div class="p-2 rounded-lg border ' + (changed ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-slate-50') + '">' +
            '<div class="text-[11px] font-mono text-slate-500">' + esc(k) + '</div>' +
            '<div class="text-xs font-mono font-semibold text-slate-900 truncate">' + esc(v) + '</div></div>';
        }).join('');
        this.logEl.innerHTML = this.problem.steps.slice(0, index + 1).map((s, i) =>
          '<li class="px-2 py-1 rounded ' + (i === index ? 'bg-blue-50 text-blue-900 font-semibold' : 'text-slate-600') + '">#' + s.id + ' [' + esc(s.phase) + '] ' + esc(s.flowDetail) + '</li>'
        ).join('');
      }
    }

    // LAYER 4: Natural Web Speech API Voice Narrator
    class VoiceNarrator {
      constructor() { this.muted = false; }
      speak(text, { onEnd } = {}) {
        this.stop();
        if (this.muted || !('speechSynthesis' in window)) return;
        const u = new SpeechSynthesisUtterance(text);
        u.onend = () => onEnd && onEnd();
        window.speechSynthesis.speak(u);
      }
      stop() { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }
    }

    // LAYER 5: Playback & Timeline Orchestrator
    class PlaybackController {
      constructor(problem) {
        this.problem = problem;
        this.index = 0;
        this.playing = false;
        this.timer = null;
        this.narrator = new VoiceNarrator();
        this.codeView = new CodeTraceView(problem);
        this.nodes = {
          array: new DiagramNode('node-array', 'diagram-stage'),
          workbench: new DiagramNode('node-workbench', 'diagram-stage'),
          secondary: new DiagramNode('node-secondary', 'diagram-stage'),
        };
        this.overlay = new DataFlowOverlay('flow-svg', 'flow-edges', this.nodes);
        this.scrubber = document.getElementById('scrubber');
        this.scrubber.max = String(problem.totalSteps - 1);
        this.bindEvents();
        this.render();
      }
      bindEvents() {
        document.getElementById('btn-prev').onclick = () => this.goTo(this.index - 1);
        document.getElementById('btn-next').onclick = () => this.goTo(this.index + 1);
        document.getElementById('btn-reset').onclick = () => { this.pause(); this.goTo(0); };
        document.getElementById('btn-play').onclick = () => this.playing ? this.pause() : this.play();
        document.getElementById('btn-mute').onclick = (e) => {
          this.narrator.muted = !this.narrator.muted;
          if (this.narrator.muted) this.narrator.stop();
          e.target.textContent = this.narrator.muted ? 'Voice Off' : 'Voice On';
        };
        this.scrubber.oninput = (e) => { this.pause(); this.goTo(Number(e.target.value)); };
        window.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') this.goTo(this.index + 1);
          if (e.key === 'ArrowLeft') this.goTo(this.index - 1);
          if (e.key === ' ') { e.preventDefault(); this.playing ? this.pause() : this.play(); }
        });
      }
      render() {
        const step = this.problem.getStep(this.index);
        this.scrubber.value = String(this.index);
        document.getElementById('phase-label').textContent = step.phase;
        document.getElementById('layman-caption').textContent = step.laymanNote;
        const vs = step.visualState || {};
        document.getElementById('node-array').innerHTML =
          '<div class="text-xs font-semibold text-slate-500 mb-2">' + esc(vs.stageLabel || 'Input Sequence') + '</div>' +
          '<div class="flex flex-wrap gap-2">' +
          (vs.items || vs.treeNodes || []).map((item) =>
            '<div class="px-3 py-2 rounded-lg border font-mono text-sm ' +
            (item.state === 'matched' ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold' :
             item.state === 'active' ? 'bg-blue-50 border-blue-500 text-blue-900 font-bold' :
             item.state === 'eliminated' ? 'bg-slate-100 border-slate-200 text-slate-400 line-through' :
             'bg-slate-50 border-slate-200 text-slate-800') + '">' + esc(item.value) + '</div>'
          ).join('') + '</div>';
        const wb = vs.workbench;
        document.getElementById('node-workbench').innerHTML = wb
          ? '<div class="text-xs font-semibold text-slate-500 mb-1">' + esc(wb.title) + '</div><div class="font-mono text-sm font-semibold text-slate-900">' + esc(wb.expression) + '</div><div class="text-xs text-slate-600 mt-1">' + esc(wb.result) + '</div>'
          : '<div class="text-xs text-slate-500">Active Operation</div>';
        const sec = vs.secondary;
        document.getElementById('node-secondary').innerHTML = sec
          ? '<div class="text-xs font-semibold text-slate-500 mb-2">' + esc(sec.title) + '</div><div class="space-y-1 font-mono text-xs">' +
            ((sec.entries || []).length ? sec.entries.map(e => '<div class="flex justify-between px-2 py-1 rounded bg-slate-50 border border-slate-200"><span>' + esc(e.key) + '</span><strong>' + esc(e.value) + '</strong></div>').join('') : '<div class="text-slate-400">Empty</div>') + '</div>'
          : '';
        this.codeView.render(step, this.index);
        requestAnimationFrame(() => this.overlay.render(step));
      }
      goTo(nextIndex) {
        this.index = Math.max(0, Math.min(nextIndex, this.problem.totalSteps - 1));
        this.render();
      }
      play() {
        this.playing = true;
        document.getElementById('btn-play').textContent = 'Pause';
        this.scheduleNext();
      }
      pause() {
        this.playing = false;
        clearTimeout(this.timer);
        this.narrator.stop();
        document.getElementById('btn-play').textContent = 'Play';
      }
      scheduleNext() {
        if (!this.playing) return;
        const step = this.problem.getStep(this.index);
        const advance = () => {
          if (!this.playing) return;
          if (this.index < this.problem.totalSteps - 1) {
            this.index++;
            this.render();
            this.scheduleNext();
          } else {
            this.pause();
          }
        };
        if (!this.narrator.muted && 'speechSynthesis' in window) {
          this.narrator.speak(step.spokenNarration, { onEnd: () => { this.timer = setTimeout(advance, 500); } });
        } else {
          this.timer = setTimeout(advance, 2200);
        }
      }
    }

    new PlaybackController(new AlgorithmProblem(PROBLEM_DATA));
  </script>
</body>
</html>`;
}
