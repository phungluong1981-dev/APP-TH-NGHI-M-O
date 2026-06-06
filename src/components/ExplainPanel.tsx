import React, { useState, useRef, useEffect } from "react";
import { Simulation, ChatMessage } from "../types";
import { GraduationCap, Bot, User, Send, Sparkles, Loader2 } from "lucide-react";

interface ExplainPanelProps {
  simulation: Simulation;
}

export const ExplainPanel: React.FC<ExplainPanelProps> = ({ simulation }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Suggested questions based on active simulation
  const getSuggestions = () => {
    switch (simulation.id) {
      case "co-hoc-1":
        return [
          "Vì sao lực ma sát chống lại chuyển động của xe?",
          "Điều gì xảy ra nếu hệ số ma sát bằng 0?",
          "Lực kéo động cơ tối thiểu để xe chuyển động?"
        ];
      case "co-hoc-2":
        return [
          "Tại sao người nhẹ hơn lại lùi nhanh hơn?",
          "Ý nghĩa Định luật III Newton trong thực tế?",
          "Lực đẩy và phản lực có triệt tiêu nhau không?"
        ];
      case "co-hoc-3":
        return [
          "Tại sao đòn bẩy giúp ta lợi về lực?",
          "Lợi về lực thì bị thiệt về cái gì?",
          "Tính mômen lực như thế nào?"
        ];
      case "ap-suat-1":
        return [
          "Bình thông nhau hoạt động như thế nào?",
          "Tại sao áp suất tăng theo độ sâu?",
          "Công thức tính áp suất chất lỏng?"
        ];
      case "nhiet-hoc-1":
        return [
          "Tại sao tăng nhiệt độ thì khí nở ra?",
          "Mối quan hệ giữa nhiệt hữu hình và động năng?",
          "Áp suất khí quyển là gì?"
        ];
      case "dien-hoc-1":
        return [
          "Sự khác biệt giữa mạch nối tiếp và song song?",
          "Dòng điện trong kim loại là gì?",
          "Tại sao đứt bóng trong mạch nối tiếp làm tắt cả mạch?"
        ];
      default:
        return [
          "Bản chất vật lý của hiện tượng này?",
          "Ứng dụng thực tế đời sống là gì?"
        ];
    }
  };

  useEffect(() => {
    // Reset conversation on simulation change and add welcome message
    setMessages([
      {
        role: "model",
        text: `Chào em! Thầy là Trợ Giảng AI chuyên ngành Vật lí 8. Thầy có thể giải đáp mọi thắc mắc về thí nghiệm **"${simulation.title}"** mà em vừa thực hành. Hãy gõ câu hỏi hoặc bấm vào các gợi ý bên dưới để cùng tìm câu trả lời nhé!`
      }
    ]);
  }, [simulation]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendChat = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: "user", text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          activeSimTitle: simulation.title,
          currentTopic: simulation.topic,
        }),
      });

      if (!response.ok) {
        throw new Error("API_FAIL");
      }

      const data = await response.json();
      setMessages((prev) => [...prev, { role: "model", text: data.text }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: "Xin lỗi em! Đã xảy ra lỗi khi kết nối với máy chủ AI. Thầy khuyên em kiểm tra lại internet của máy hoặc thử bấm chạy lại mô phỏng xem sao nhé."
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="explain-panel-root">
      {/* Teacher Lecture Section */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950/20 to-slate-900 border border-indigo-500/20 p-6 rounded-2xl">
        <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
          <GraduationCap className="text-blue-400 w-5 h-5" />
          Nội dung Học liệu & Tóm tắt Giáo án
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed mt-3 whitespace-pre-line" id="teacher-lecture-text">
          {simulation.lecture}
        </p>
      </div>

      {/* AI Assistant Chat Section */}
      <div className="bg-slate-900/60 text-slate-100 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden flex flex-col h-[400px]">
        {/* Chat header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600/20 border border-blue-500/30 text-blue-400 p-2 rounded-xl">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-blue-400 flex items-center gap-1.5">
                Trợ Giảng Thông Thái AI
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </h4>
              <p className="text-[10px] text-slate-400">Giải thích định luật, công thức bằng ngôn từ siêu dễ nhớ lớp 8</p>
            </div>
          </div>
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
        </div>

        {/* Messaging logs scroll area */}
        <div 
          ref={scrollRef}
          id="chat-messages-scroll"
          className="flex-grow overflow-y-auto my-4 pr-2 space-y-3.5 scroll-smooth max-h-[220px]"
        >
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-3 max-w-[85%] ${m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              <div className={`p-2 rounded-xl shrink-0 h-8 w-8 flex items-center justify-center border ${
                m.role === "user" 
                  ? "bg-slate-800 border-slate-700 text-slate-300"
                  : "bg-blue-950/40 border-blue-900/60 text-blue-400"
              }`}>
                {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              
              <div className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                m.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-none"
                  : "bg-slate-950/60 border border-slate-800 text-slate-200 rounded-tl-none"
              }`}>
                {m.text}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 max-w-[80%] mr-auto">
              <div className="bg-blue-950/40 border border-blue-900/60 text-blue-400 p-2 rounded-xl shrink-0 h-8 w-8 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-2xl rounded-tl-none text-xs text-slate-400 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                Thầy trợ giảng đang bấm máy tính và suy nghĩ câu trả lời...
              </div>
            </div>
          )}
        </div>

        {/* Suggestion Chips */}
        <div className="shrink-0 pb-3" id="suggestion-chips-container">
          <p className="text-[10px] text-slate-500 mb-1.5 font-semibold">Chủ đề gợi ý em nên hỏi:</p>
          <div className="flex flex-wrap gap-2">
            {getSuggestions().map((sug, idx) => (
              <button
                key={idx}
                disabled={isLoading}
                onClick={() => handleSendChat(sug)}
                className="bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-[10px] text-slate-300 px-2.5 py-1 rounded-full transition-all cursor-pointer"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        {/* Form controls input bar */}
        <form
          id="chat-input-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSendChat(inputText);
          }}
          className="flex gap-2 shrink-0 pt-2 border-t border-slate-850"
        >
          <input
            type="text"
            id="chat-user-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isLoading}
            placeholder="Nhập bất kỳ câu hỏi vật lý nào ở đây (vd: Tại sao lực ma sát xuất hiện...)"
            className="flex-grow bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            type="submit"
            id="chat-send-btn"
            disabled={isLoading || !inputText.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold p-2.5 rounded-xl text-xs flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
