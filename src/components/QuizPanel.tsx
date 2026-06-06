import React, { useState } from "react";
import { QUIZZES } from "../data";
import { Trophy, ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, HelpCircle } from "lucide-react";

interface QuizPanelProps {
  onQuizComplete: (xpEarned: number) => void;
  completedQuizzesCount: number;
}

export const QuizPanel: React.FC<QuizPanelProps> = ({ onQuizComplete, completedQuizzesCount }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [xpEarnedThisTurn, setXpEarnedThisTurn] = useState(0);

  const quiz = QUIZZES[currentIdx];

  const handleSelectAnswer = (optIdx: number) => {
    if (isFinished) return;
    setAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }));
  };

  const calculateResults = () => {
    let xp = 0;
    QUIZZES.forEach((q, idx) => {
      if (answers[idx] === q.correct) {
        xp += 50;
      }
    });
    setXpEarnedThisTurn(xp);
    setIsFinished(true);
    onQuizComplete(xp);
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setAnswers({});
    setIsFinished(false);
    setXpEarnedThisTurn(0);
  };

  const isCurrentAnswered = answers[currentIdx] !== undefined;

  return (
    <div className="max-w-3xl mx-auto space-y-6" id="quiz-panel-root">
      {/* Quiz Title Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            Bài tập Trắc nghiệm Luyện tập
          </h3>
          <p className="text-xs text-slate-400 mt-1">Ôn lại kiến thức và tích luỹ điểm thưởng XP để xếp hạng cao trong học tập</p>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/25 px-4 py-2 rounded-xl text-xs font-semibold text-amber-400 flex items-center gap-1.5 shrink-0 self-start md:self-auto">
          🎁 Đạt +50 XP điểm giỏi mỗi câu trả lời đúng!
        </div>
      </div>

      {isFinished ? (
        /* Results View */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-6 animate-fadeIn" id="quiz-results-card">
          <div className="inline-flex bg-amber-500/10 p-5 rounded-full border-2 border-amber-500/30 text-amber-500">
            <Trophy className="w-16 h-16 animate-bounce" />
          </div>
          
          <div className="space-y-2">
            <h4 className="text-xl font-black text-slate-100">BẢNG VÀNG HOÀN THÀNH BÀI THI</h4>
            <p className="text-xs text-slate-400">Em đã xuất sắc hoàn thành bộ đề sát hạch Vật lý lớp 8!</p>
          </div>

          <div className="grid grid-cols-2 max-w-sm mx-auto gap-4 py-2">
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Điểm số đạt được</span>
              <span className="text-2xl font-black text-emerald-400">+{xpEarnedThisTurn} XP</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Tỷ lệ chính xác</span>
              <span className="text-2xl font-black text-blue-400">
                {Math.round((xpEarnedThisTurn / (QUIZZES.length * 50)) * 100)}%
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Kết quả của em đã được ghi nhận cục bộ và đồng bộ lên bảng điểm của góc Giáo viên! 
            Hãy thực hành các thí nghiệm khác để thuần thục nhé.
          </p>

          <button
            onClick={handleReset}
            id="quiz-retry-btn"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-xs shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Làm lại Đề thi khác
          </button>
        </div>
      ) : (
        /* Question Answering View */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6" id="quiz-wizard-card">
          {/* Progress bar */}
          <div className="space-y-2">
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                id="quiz-progress-indicator"
                className="bg-blue-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / QUIZZES.length) * 100}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 uppercase font-black tracking-wider">
              <span id="quiz-counter-text">Câu hỏi {currentIdx + 1} trên {QUIZZES.length}</span>
              <span id="quiz-topic-text" className="bg-slate-800 px-2 py-0.5 rounded text-blue-400">Chủ đề: {quiz.topic.toUpperCase()}</span>
            </div>
          </div>

          {/* Question text */}
          <div className="space-y-4">
            <h4 className="text-base font-bold text-slate-100 flex items-start gap-2 leading-relaxed" id="quiz-question-inner">
              <HelpCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <span>{quiz.question}</span>
            </h4>

            {/* Answer Options Grid */}
            <div className="grid grid-cols-1 gap-3" id="quiz-options-list">
              {quiz.options.map((opt, oIdx) => {
                const isSelected = answers[currentIdx] === oIdx;
                return (
                  <button
                    key={oIdx}
                    id={`quiz-opt-btn-${oIdx}`}
                    onClick={() => handleSelectAnswer(oIdx)}
                    className={`text-left p-4 border rounded-xl font-medium text-xs transition-all flex justify-between items-center cursor-pointer ${
                      isSelected
                        ? "border-blue-500 bg-blue-500/10 text-blue-100"
                        : "border-slate-800 hover:border-slate-700 bg-slate-950/40 text-slate-300 hover:bg-slate-900/60"
                    }`}
                  >
                    <span>{opt}</span>
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                      isSelected ? "border-blue-400 text-blue-400 bg-blue-950" : "border-slate-600"
                    }`}>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controls Footer */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-800" id="quiz-controls-bar">
            <button
              id="quiz-prev-btn"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((c) => c - 1)}
              className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Trước
            </button>

            {currentIdx < QUIZZES.length - 1 ? (
              <button
                id="quiz-next-btn"
                disabled={!isCurrentAnswered}
                onClick={() => setCurrentIdx((c) => c + 1)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1 cursor-pointer"
              >
                Tiếp tục
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                id="quiz-finish-btn"
                disabled={!isCurrentAnswered}
                onClick={calculateResults}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1 cursor-pointer"
              >
                Nộp bài thi
                <Trophy className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
