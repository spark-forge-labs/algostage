import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../content/types';
import { QUIZ_PASS_RATIO } from '../lib/progress';

interface QuizProps {
  questions: QuizQuestion[];
  onFinish: (correct: number, total: number) => void;
  bestScore?: { correct: number; total: number };
}

export function Quiz({ questions, onFinish, bestScore }: QuizProps) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = answers.every((a) => a !== null);
  const correct = answers.filter((a, i) => a === questions[i].answer).length;
  const needed = Math.ceil(questions.length * QUIZ_PASS_RATIO);

  return (
    <div className="space-y-4">
      {bestScore && !submitted && (
        <p className="text-xs text-slate-500">
          Your best so far: {bestScore.correct}/{bestScore.total}. Pass mark is {needed}/{questions.length}.
        </p>
      )}
      {questions.map((q, qi) => {
        const chosen = answers[qi];
        return (
          <fieldset key={qi} className="rounded-lg border border-slate-200 p-4">
            <legend className="px-1 text-sm font-semibold text-slate-900">
              {qi + 1}. {q.question}
            </legend>
            <div className="mt-2 space-y-1.5">
              {q.options.map((opt, oi) => {
                const isChosen = chosen === oi;
                const isRight = oi === q.answer;
                let tone = 'border-slate-200 hover:bg-slate-50';
                if (submitted && isRight) tone = 'border-emerald-300 bg-emerald-50';
                else if (submitted && isChosen && !isRight) tone = 'border-rose-300 bg-rose-50';
                else if (isChosen) tone = 'border-blue-400 bg-blue-50';
                return (
                  <label key={oi} className={`flex items-start gap-2.5 rounded-md border px-3 py-2 text-sm cursor-pointer ${tone}`}>
                    <input
                      type="radio"
                      name={`q-${qi}`}
                      className="mt-0.5 accent-blue-600"
                      checked={isChosen}
                      disabled={submitted}
                      onChange={() => setAnswers((prev) => prev.map((a, i) => (i === qi ? oi : a)))}
                    />
                    <span className="text-slate-800">{opt}</span>
                  </label>
                );
              })}
            </div>
            {submitted && (
              <p className={`mt-2 text-xs flex gap-1.5 ${chosen === q.answer ? 'text-emerald-800' : 'text-rose-800'}`}>
                {chosen === q.answer ? <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" /> : <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
                <span>{q.explanation}</span>
              </p>
            )}
          </fieldset>
        );
      })}

      {!submitted ? (
        <button
          type="button"
          disabled={!allAnswered}
          onClick={() => {
            setSubmitted(true);
            onFinish(correct, questions.length);
          }}
          className="h-9 px-4 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {allAnswered ? 'Check answers' : `Answer all ${questions.length} questions`}
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <span className={`text-sm font-semibold ${correct >= needed ? 'text-emerald-700' : 'text-rose-700'}`}>
            {correct}/{questions.length} correct · {correct >= needed ? 'Passed' : `Need ${needed} to pass`}
          </span>
          <button
            type="button"
            onClick={() => {
              setAnswers(questions.map(() => null));
              setSubmitted(false);
            }}
            className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Try again
          </button>
        </div>
      )}
    </div>
  );
}
