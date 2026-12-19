import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, Check, RotateCcw } from 'lucide-react';
import { VivaProgress, VivaQuestion } from '../types/experimentTypes';

interface VivaSectionProps {
  questions: VivaQuestion[];
  progress: VivaProgress;
  onUpdateProgress: (next: VivaProgress) => void;
}

export const VivaSection: React.FC<VivaSectionProps> = ({
  questions,
  progress,
  onUpdateProgress,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const q = questions[currentIndex];
  const isAnswered = progress.answeredIds.includes(q.id);
  const isCorrect = progress.correctIds.includes(q.id);

  const markSelfAssessment = (gotIt: boolean) => {
    const answeredIds = Array.from(new Set([...progress.answeredIds, q.id]));
    const correctIds = gotIt
      ? Array.from(new Set([...progress.correctIds, q.id]))
      : progress.correctIds.filter((id) => id !== q.id);
    onUpdateProgress({ answeredIds, correctIds });
  };

  const resetScore = () => {
    onUpdateProgress({ answeredIds: [], correctIds: [] });
    setShowAnswer(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Viva Voce Examination Prep</h3>
          <p className="text-xs text-slate-600 mt-0.5">
            15 curated questions covering basic concepts, calculations, instruments, and errors.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-slate-500">Self-Assessment Score</div>
            <div className="text-sm font-mono tabular-nums font-semibold text-slate-900">
              {progress.correctIds.length} / {questions.length} mastered
            </div>
          </div>
          <button
            type="button"
            onClick={resetScore}
            className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 rounded text-xs text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Score</span>
          </button>
        </div>
      </div>

      {/* Question Index Selector */}
      <div className="flex flex-wrap gap-1.5">
        {questions.map((item, idx) => {
          const active = idx === currentIndex;
          const itemCorrect = progress.correctIds.includes(item.id);
          const itemReviewed = progress.answeredIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setCurrentIndex(idx);
                setShowAnswer(false);
              }}
              className={`w-8 h-8 rounded text-xs font-mono tabular-nums font-medium border transition-colors ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : itemCorrect
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : itemReviewed
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Active Question Card */}
      <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/60 space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Question {currentIndex + 1} of {questions.length} · Category: <strong className="text-slate-800">{q.category}</strong>
          </span>
          {isAnswered && (
            <span className={isCorrect ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
              {isCorrect ? '● Marked Understood' : '▲ Flagged for Review'}
            </span>
          )}
        </div>

        <h4 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">{q.question}</h4>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setShowAnswer((prev) => !prev)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            {showAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showAnswer ? 'Hide Answer' : 'Show Answer'}</span>
          </button>

          {showAnswer && (
            <>
              <button
                type="button"
                onClick={() => markSelfAssessment(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>I Answered Correctly</span>
              </button>
              <button
                type="button"
                onClick={() => markSelfAssessment(false)}
                className="px-3 py-2 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
              >
                Needs Review
              </button>
            </>
          )}
        </div>

        {showAnswer && (
          <div className="mt-3 p-4 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-semibold text-teal-700 mb-1">Model Answer</div>
            <p className="text-sm text-slate-800 leading-relaxed">{q.answer}</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => {
            if (currentIndex > 0) {
              setCurrentIndex(currentIndex - 1);
              setShowAnswer(false);
            }
          }}
          disabled={currentIndex === 0}
          className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-medium text-slate-700 rounded-md whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous Question</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (currentIndex < questions.length - 1) {
              setCurrentIndex(currentIndex + 1);
              setShowAnswer(false);
            }
          }}
          disabled={currentIndex === questions.length - 1}
          className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-medium text-slate-700 rounded-md whitespace-nowrap"
        >
          <span>Next Question</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
