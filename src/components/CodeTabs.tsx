import { useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { EditorView } from '@codemirror/view';
import { Check, Copy } from 'lucide-react';

export type Lang = 'python' | 'cpp' | 'java';
const LABEL: Record<Lang, string> = { python: 'Python', cpp: 'C++', java: 'Java' };
const LANG_KEY = 'algostage_code_lang';

function initialLang(): Lang {
  try {
    const v = window.localStorage.getItem(LANG_KEY);
    if (v === 'python' || v === 'cpp' || v === 'java') return v;
  } catch {
    // storage unavailable
  }
  return 'python';
}

/** Read-only, syntax-highlighted code in three languages; remembers the reader's language. */
export function CodeTabs({ code, note }: { code: Partial<Record<Lang, string>>; note?: string }) {
  const available = (['python', 'cpp', 'java'] as Lang[]).filter((l) => code[l]);
  const [lang, setLang] = useState<Lang>(() => {
    const pref = initialLang();
    return available.includes(pref) ? pref : available[0] ?? 'python';
  });
  const [copied, setCopied] = useState(false);
  const extensions = useMemo(
    () => [lang === 'cpp' ? cpp() : lang === 'java' ? java() : python(), EditorView.lineWrapping],
    [lang]
  );

  if (available.length === 0) return null;
  const text = code[lang] ?? '';

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-2 border-b border-slate-200 bg-slate-50">
        <div role="tablist" aria-label="Language" className="flex">
          {available.map((l) => (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={lang === l}
              onClick={() => {
                setLang(l);
                try {
                  window.localStorage.setItem(LANG_KEY, l);
                } catch {
                  // ignore
                }
              }}
              className={`px-3 py-2.5 text-xs font-semibold border-b-2 -mb-px ${
                lang === l ? 'border-blue-600 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {LABEL[l]}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(text).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
          className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-xs font-semibold text-slate-600 hover:bg-slate-200/60"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <CodeMirror
        value={text}
        editable={false}
        readOnly
        extensions={extensions}
        basicSetup={{ foldGutter: false, highlightActiveLine: false, highlightActiveLineGutter: false }}
        className="text-[12.5px] max-h-[520px] overflow-auto"
      />
      {note && <div className="px-3 py-2 border-t border-slate-200 text-[11px] text-slate-500">{note}</div>}
    </div>
  );
}
