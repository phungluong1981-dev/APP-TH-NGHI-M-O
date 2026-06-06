import React from "react";
import { Simulation } from "../types";
import { Lightbulb, Info, CheckCircle2, XCircle } from "lucide-react";

interface PredictionPanelProps {
  simulation: Simulation;
  selectedAnswerId: string | null;
  hasAnswered: boolean;
  onAnswer: (answerId: string, isCorrect: boolean) => void;
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({
  simulation,
  selectedAnswerId,
  hasAnswered,
  onAnswer,
}) => {
  return (
    <div className="space-y-6" id="prediction-panel-root">
      {/* Informative advice banner */}
      <div className="bg-amber-500/10 border border-amber-500/20 text-amber-200 p-4 rounded-xl flex items-start gap-3">
        <Lightbulb className="text-amber-500 w-5 h-5 mt-0.5 shrink-0 animate-bounce" />
        <div>
          <h4 className="font-bold text-sm text-amber-400">Học Bằng Khám Phá: Khối Gợi Ý & Câu hỏi Dự Đoán</h4>
          <p className="text-xs mt-1 text-amber-200/80 leading-relaxed">
            Trước khi bắt đầu kích hoạt van đo hay thả chốt trượt, hãy vận dụng phán đoán của mình. Đưa ra phán đoán trước khi nhìn số liệu giúp não bộ ghi nhớ kiến thức Vật lí sâu sắc hơn gấp 3 lần!
          </p>
        </div>
      </div>

      <div className="border border-slate-800 p-6 rounded-2xl bg-slate-900/40">
        <h4 className="font-bold text-slate-100 text-base mb-4 leading-relaxed" id="prediction-question-text">
          {simulation.predictQuestion}
        </h4>
        
        <div id="predict-options-list" className="space-y-3">
          {simulation.predictAnswers.map((ans) => {
            const isSelected = selectedAnswerId === ans.id;
            let btnClass = "border-slate-800 bg-slate-950/40 text-slate-300 hover:border-blue-500/50 hover:bg-slate-900/60";
            
            if (hasAnswered) {
              if (ans.correct) {
                btnClass = "border-emerald-500 bg-emerald-500/10 text-emerald-300";
              } else if (isSelected) {
                btnClass = "border-rose-500 bg-rose-500/10 text-rose-300";
              } else {
                btnClass = "border-slate-800 opacity-50 bg-slate-950/20 text-slate-500 cursor-not-allowed";
              }
            } else if (isSelected) {
              btnClass = "border-blue-500 bg-blue-500/10 text-blue-200";
            }

            return (
              <button
                key={ans.id}
                id={`predict-opt-${ans.id}`}
                disabled={hasAnswered}
                onClick={() => onAnswer(ans.id, ans.correct)}
                className={`w-full text-left p-4 border rounded-xl transition-all text-xs font-semibold flex justify-between items-center ${btnClass}`}
              >
                <span>{ans.text}</span>
                <span className="shrink-0 ml-3">
                  {hasAnswered && ans.correct ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : hasAnswered && isSelected && !ans.correct ? (
                    <XCircle className="w-5 h-5 text-rose-500" />
                  ) : (
                    <div className={`w-4 h-4 rounded-full border ${isSelected ? "border-blue-400" : "border-slate-600"}`} />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div
            id="prediction-feedback-container"
            className={`mt-6 p-4 rounded-xl text-xs font-medium flex items-start gap-2.5 animate-fadeIn ${
              simulation.predictAnswers.find((a) => a.id === selectedAnswerId)?.correct
                ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300"
                : "bg-rose-500/10 border border-rose-500/20 text-rose-300"
            }`}
          >
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              {simulation.predictAnswers.find((a) => a.id === selectedAnswerId)?.correct ? (
                <>
                  <span className="font-bold">Chính xác! (+10 XP)</span> Dự án lập luận khoa học rất xuất sắc. 
                  Hãy bước qua thẻ <strong>&quot;Thực Hành Thí Nghiệm&quot;</strong> để kéo thả biến số và kiểm chứng bằng đồ thị trực quan nhé!
                </>
              ) : (
                <>
                  <span className="font-bold">Chưa đúng hoàn toàn.</span> Đừng lo, đây mới là phán đoán ban đầu. 
                  Hãy chuyển qua tab <strong>&quot;Thực Hành Thí Nghiệm&quot;</strong> để tự tay kéo cần gạt, thả xe chạy và tìm hiểu lực cản thực tế nhé!
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
