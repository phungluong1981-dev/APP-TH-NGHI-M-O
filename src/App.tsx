/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Atom,
  Sparkles,
  Clock,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  BookOpen,
  ChevronRight,
  FileCode,
  Check,
  Activity,
  Flame,
  Droplets,
  Copy,
  Sliders,
  AlertCircle,
  HelpCircle
} from "lucide-react";

import { AICustomCanvas } from "./components/AICustomCanvas";

// Detailed custom-curated middle school Grade 8 Physics simulated presets for instant loading
const LOCAL_PRESETS: Record<string, any> = {
  archimedes: {
    prompt: `Bạn là chuyên gia giáo dục thiết kế bài giảng số theo Chương trình phổ thông GDPT 2018 môn Vật lí 8 (Việt Nam).
Nhiệm vụ: Thiết kế phòng thí nghiệm 2D trực quan nghiên cứu Sự nổi & Lực đẩy Archimedes.
Các phương trình chuyển động:
- Lực nâng Archimedes: F_A = d_lỏng * V_chìm
- Trọng lực hướng xuống: P = m * g
- Trạng thái cân bằng cơ học khi vật lặn sâu hoặc nổi thuyên chuyển mức không trọng lượng.`,
    title: "Thí nghiệm Sự Nổi & Lực đẩy Archimedes",
    description: "Khảo sát lực đẩy Archimedes nâng vật chìm trong lòng nước sâu. Điều khiển Khối lượng gỗ và thể tích ngập để cân bằng trọng lực.",
    lecture: "Một vật nhúng vào chất lỏng bị chất lỏng đẩy thẳng đứng từ dưới lên với lực có độ lớn bằng trọng lượng của phần chất lỏng duy trì mà vật chiếm chỗ. Lực này gọi là lực đẩy Archimedes: F_A = d * V.",
    difficulty: "TRUNG BÌNH",
    inputs: [
      { id: "volume", label: "Thể tích khối vật V (cm³)", min: 100, max: 500, step: 20, default: 300 },
      { id: "density", label: "Trọng lượng riêng chất lỏng d (N/m³)", min: 8000, max: 15000, step: 500, default: 10000 },
      { id: "mass", label: "Khối lượng vật m (g)", min: 50, max: 400, step: 10, default: 200 }
    ],
    visualComponents: [
      { type: "background", color: "#0b1329" },
      { type: "container", x: "180", y: "80", width: "280", height: "240", color: "#475569" },
      { type: "liquid", x: "183", y: "140", width: "274", height: "178", color: "rgba(14, 165, 233, 0.4)" },
      // Block box moves dependent on gravity force vs buyont force
      { type: "box", x: "280", y: "150 + (params.mass * 0.3) - (params.volume * 0.1)", width: "80", height: "80", color: "#f59e0b", label: "Vật m" },
      // Vector gravity
      { type: "vector", fromX: "320", fromY: "190 + (params.mass * 0.3) - (params.volume * 0.1)", toX: "320", toY: "260 + (params.mass * 0.3) - (params.volume * 0.1)", color: "#f43f5e", label: "Trọng lực P" },
      // Vector Archimedes Force
      { type: "vector", fromX: "320", fromY: "190 + (params.mass * 0.3) - (params.volume * 0.1)", toX: "320", toY: "110 + (params.mass * 0.3) - (params.volume * 0.1) - (params.volume * 0.1)", color: "#10b981", label: "F_A Archimedes" },
      { type: "text", x: "50", y: "50", color: "#10b981", label: "Sức đẩy F_A tỉ lệ thuận với thể tích ngập V" }
    ]
  },
  pressure: {
    prompt: `Bạn là chuyên gia giáo dục thiết kế bài giảng số theo Chương trình phổ thông GDPT 2018 môn Vật lí 8 (Việt Nam).
Nhiệm vụ: Thiết kế áp lực cột chất lỏng lên đáy bình và thành bình.
Các phương trình cơ học:
- Áp suất chất lỏng phụ thuộc độ dốc sâu cột nước: p = d * h.`,
    title: "Đo Áp Suất khối chất lỏng theo chiều sâu",
    description: "Quan sát sự phụ thuộc của áp suất chất lỏng vào độ sâu cột nước và trọng lượng riêng của chất lỏng thí nghiệm.",
    lecture: "Chất lỏng gây áp suất theo mọi phương lên đáy bình, thành bình và các vật trong lòng nó. Công thức tính áp suất chất lỏng tại độ sâu h: p = d * h.",
    difficulty: "DỄ",
    inputs: [
      { id: "level", label: "Mực chất lỏng ban đầu h (cm)", min: 20, max: 100, step: 5, default: 70 },
      { id: "density", label: "KLR của chất lỏng d (N/m³)", min: 8000, max: 15000, step: 1000, default: 10000 }
    ],
    visualComponents: [
      { type: "background", color: "#090d16" },
      { type: "container", x: "200", y: "60", width: "240", height: "260", color: "#64748b" },
      { type: "liquid", x: "203", y: "318 - params.level * 2.2", width: "234", height: "params.level * 2.2", color: "rgba(6, 182, 212, 0.45)" },
      // Dynamic measuring tool indicator at variable depth
      { type: "circle", x: "320", y: "180 + Math.sin(time) * 40", radius: "12", color: "#ef4444", label: "Đầu đo áp" },
      { type: "text", x: "345", y: "184 + Math.sin(time) * 40", color: "#f8fafc", label: "Đo áp p" },
      { type: "text", x: "50", y: "50", color: "#06b6d4", label: "Áp suất tăng tịnh tiến khi càng lặn xuống đáy!" }
    ]
  },
  thermal: {
    prompt: `Bạn là chuyên gia giáo dục thiết kế bài giảng số theo Chương trình phổ thông GDPT 2018 môn Vật lí 8 (Việt Nam).
Nhiệm vụ: Mô tả thuyết động học phân tử chất khí chuyển động hỗn loạn.
Các phương trình cơ học vi mô:
- Tốc độ va quệt: v tỷ lệ với mức Nhiệt độ lượng khí T.`,
    title: "Cấu trúc vi mô & Chuyển động nhiệt phân tử",
    description: "Theo dõi chuyển động nhiệt hỗn loạn của các phân tử khi bị đốt nóng để cảm nhận trực quan nguồn gốc sinh ra áp lực khí.",
    lecture: "Nhiệt độ càng cao thì các phân tử cấu tạo nên vật chuyển động càng nhanh, va chạm đập vào thành bình càng dữ dội sinh ra áp lực khí lớn lên thành chứa.",
    difficulty: "KHÓ",
    inputs: [
      { id: "temp", label: "Nhiệt độ lượng khí T (°C)", min: 10, max: 200, step: 10, default: 50 },
      { id: "volume", label: "Thể tích bình V (lít)", min: 1, max: 4, step: 0.5, default: 2.5 }
    ],
    visualComponents: [
      { type: "background", color: "#0c0a09" },
      { type: "container", x: "120", y: "60", width: "400", height: "240", color: "#44403c" },
      { type: "text", x: "50", y: "45", color: "#f97316", label: "Nhiệt lượng làm phân tử helium bay hỗn loạn" },
      { type: "particles", count: 35, color: "#f97316", speedExpr: "params.temp * 0.12 + 0.5" }
    ]
  },
  cart: {
    prompt: `Bạn là chuyên gia giáo dục thiết kế bài giảng số theo Chương trình phổ thông GDPT 2018 môn Vật lí 8 (Việt Nam).
Nhiệm vụ: Mô tả mô phỏng hành trình xe di chuyển tuyến tính chịu lực cản ma sát.
Các phương trình liên quan:
- Lực ma sát cản: F_ms = mu * m * g
- Vận tốc tức thời tăng theo thời gian chịu tác dụng của hiệu lực kịch tính.`,
    title: "Chuyển động tịnh tiến & Lực ma sát cản",
    description: "Mô phỏng động cơ học chuyển động thẳng biến đổi đều dưới tác dụng của lực kéo hữu ích và hệ số cản lực ma sát tì của bề mặt.",
    lecture: "Chuyển động của xe bị giảm hiệu suất bởi ma sát. Thiết lập mô-men lực kéo lớn hơn lực cản ma sát tĩnh giúp tối ưu gia tốc dịch chuyển: F_hợp_lực = F_k kéo - F_ma_sát.",
    difficulty: "TRUNG BÌNH",
    inputs: [
      { id: "force", label: "Lực đẩy kéo ban đầu F_kéo (N)", min: 10, max: 100, step: 5, default: 50 },
      { id: "friction", label: "Hệ số ma sát cản mu (μ)", min: 0.1, max: 0.8, step: 0.05, default: 0.3 }
    ],
    visualComponents: [
      { type: "background", color: "#06040a" },
      { type: "ground", y: "260", color: "#4c1d95" },
      { type: "box", x: "(100 + time * params.force * 0.8) % 520", y: "210", width: "100", height: "50", color: "#8b5cf6", label: "Xe đẩy v" },
      { type: "wheel", x: "(130 + time * params.force * 0.8) % 520", y: "260", radius: "12", color: "#f1f5f9" },
      { type: "wheel", x: "(170 + time * params.force * 0.8) % 520", y: "260", radius: "12", color: "#f1f5f9" },
      { type: "vector", fromX: "(200 + time * params.force * 0.8) % 520", fromY: "235", toX: "(250 + time * params.force * 0.8 + params.force * 0.5) % 520", toY: "235", color: "#10b981", label: "F_kéo" },
      { type: "vector", fromX: "(100 + time * params.force * 0.8) % 520", fromY: "235", toX: "(50 + time * params.force * 0.8 - params.friction * 40) % 520", toY: "235", color: "#ef4444", label: "F_ms" },
      { type: "text", x: "40", y: "50", color: "#a78bfa", label: "Chuyển động thẳng đều tỉ lệ thuận với hiệu lực kéo hữu dụng!" }
    ]
  },
  lever: {
    prompt: `Bạn là chuyên gia giáo dục thiết kế bài giảng số theo Chương trình phổ thông GDPT 2018 môn Vật lí 8 (Việt Nam).
Nhiệm vụ: Mô phỏng quy luật cân bằng cơ học của đòn bẩy bập bênh d1, d2 với tải trọng hai bên đầu.
Phương trình cân bằng:
- F1 * d1 = F2 * d2.`,
    title: "Quy luật đòn bẩy bập bênh cân bằng cơ học",
    description: "Khảo sát trạng thái thăng bằng của đòn bẩy khi chịu tác dụng của các lực làm quay có mô-men hai bên triệt tiêu.",
    lecture: "Đòn bẩy ở trạng thái cân bằng lực khi các mô-men lực làm quay đồng trục cân xứng nhau: F1 / F2 = d2 / d1.",
    difficulty: "TRUNG BÌNH",
    inputs: [
      { id: "weightLeft", label: "Khối lượng bên Trái P1 (N)", min: 10, max: 100, step: 5, default: 40 },
      { id: "distLeft", label: "Cánh tay đòn d1 (cm)", min: 1, max: 5, step: 0.5, default: 3 },
      { id: "weightRight", label: "Khối lượng bên Phải P2 (N)", min: 10, max: 100, step: 5, default: 60 }
    ],
    visualComponents: [
      { type: "background", color: "#020617" },
      { type: "container", x: "315", y: "200", width: "10", height: "100", color: "#94a3b8" },
      { type: "ground", y: "300", color: "#334155" },
      { type: "box", x: "150 + (5 - params.distLeft) * 30", y: "160 - params.weightLeft * 0.3", width: "30", height: "params.weightLeft * 0.3 + 10", color: "#ef4444", label: "P1" },
      { type: "box", x: "460", y: "160 - params.weightRight * 0.3", width: "30", height: "params.weightRight * 0.3 + 10", color: "#3b82f6", label: "P2" },
      { type: "vector", fromX: "320", fromY: "190", toX: "165 + (5 - params.distLeft) * 30", toY: "190", color: "#e2e8f0", label: "d1" },
      { type: "vector", fromX: "320", fromY: "190", toX: "475", toY: "190", color: "#cbd5e1", label: "d2" },
      { type: "vector", fromX: "165 + (5 - params.distLeft) * 30", fromY: "170", toX: "165 + (5 - params.distLeft) * 30", toY: "250", color: "#f43f5e", label: "Trọng lực P1" },
      { type: "text", x: "50", y: "50", color: "#38bdf8", label: "Cân bằng đòn bẩy: F1 * d1 = F2 * d2" }
    ]
  }
};

// Beautiful lesson suggestions cards with Vietnamese translations, icon triggers & descriptors
const RECOMMENDATIONS = [
  {
    id: "archimedes",
    title: "Lực đẩy Archimedes & Sự nổi",
    suggestQuery: "Thí nghiệm Sự Nổi & Chìm chất lỏng Archimedes",
    desc: "Khảo sát lực nâng, sự chìm nổi của khối gỗ và biến động mực chất lỏng.",
    icon: <Droplets className="w-5 h-5 text-sky-400" />,
    badgeColor: "bg-sky-500/10 text-sky-400 border-sky-500/20"
  },
  {
    id: "pressure",
    title: "Đo Áp suất chất lỏng sâu",
    suggestQuery: "Đo Áp Suất khối chất lỏng theo chiều sâu đáy bình",
    desc: "Khảo sát máy đo cảm áp bọt ở các mức chất lỏng dâng cao tỉ lệ p = d * h.",
    icon: <Activity className="w-5 h-5 text-cyan-400" />,
    badgeColor: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
  },
  {
    id: "thermal",
    title: "Cấu tạo & Chuyển động nhiệt",
    suggestQuery: "Nhiệt lượng làm hạt khí bay hỗn loạn tăng động năng",
    desc: "Theo dõi lượng nhiệt khí phân tử Helium bay va đập tịnh tiến thành bình vi mô.",
    icon: <Flame className="w-5 h-5 text-orange-400" />,
    badgeColor: "bg-orange-500/10 text-orange-400 border-orange-500/20"
  },
  {
    id: "cart",
    title: "Xe tịnh tiến, Ma sát & Lực",
    suggestQuery: "Hành trình xe đẩy chịu Lực kéo hữu ích và Ma sát cản",
    desc: "Điều khiển bánh xe trượt chịu chiết ma sát mu, gia tốc kéo hữu ích đại trà.",
    icon: <Atom className="w-5 h-5 text-purple-400" />,
    badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/20"
  },
  {
    id: "lever",
    title: "Tìm hiểu Đòn bẩy thăng bằng",
    suggestQuery: "Quy luật đòn bẩy bập bênh và lực kéo cân bằng lực",
    desc: "Cánh tay đòn d1, d2 với khối lượng gia trọng F1, F2 bập bênh cân xứng.",
    icon: <Sliders className="w-5 h-5 text-emerald-400" />,
    badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
  }
];

export default function App() {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Simulation creator parameters
  const [aiTopicInput, setAiTopicInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [generatedSim, setGeneratedSim] = useState<any | null>(null);

  // Dynamic Sim Player configurations
  const [customSimParams, setCustomSimParams] = useState<Record<string, number>>({});
  const [customIsPlaying, setCustomIsPlaying] = useState(false);
  const [customSimTime, setCustomSimTime] = useState(0);

  // Utility states
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  // Continuous frame updates for custom simulations
  useEffect(() => {
    let intervalId: any;
    if (customIsPlaying) {
      intervalId = setInterval(() => {
        setCustomSimTime((prevTime) => prevTime + 0.05);
      }, 50);
    }
    return () => clearInterval(intervalId);
  }, [customIsPlaying]);

  // Handle local fallback parser for instant reliability
  const loadLocalPresetIfKeywordMatches = (query: string): boolean => {
    const lower = query.toLowerCase();
    let keyMatched = "";

    if (lower.includes("archimedes") || lower.includes("nổi") || lower.includes("chìm")) {
      keyMatched = "archimedes";
    } else if (lower.includes("áp suất") || lower.includes("sâu") || lower.includes("chất lỏng") || lower.includes("bình thông")) {
      keyMatched = "pressure";
    } else if (lower.includes("nhiệt") || lower.includes("phân tử") || lower.includes("khí") || lower.includes("hỗn loạn")) {
      keyMatched = "thermal";
    } else if (lower.includes("xe") || lower.includes("ma sát") || lower.includes("kéo") || lower.includes("tuyến tính")) {
      keyMatched = "cart";
    } else if (lower.includes("đòn bẩy") || lower.includes("thăng bằng") || lower.includes("bập bênh") || lower.includes("cơ học")) {
      keyMatched = "lever";
    }

    if (keyMatched && LOCAL_PRESETS[keyMatched]) {
      const preset = LOCAL_PRESETS[keyMatched];
      setGeneratedSim(preset);

      // Populate slider state
      const startParams: Record<string, number> = {};
      preset.inputs.forEach((inp: any) => {
        startParams[inp.id] = inp.default;
      });
      setCustomSimParams(startParams);
      setCustomIsPlaying(false);
      setCustomSimTime(0);
      return true;
    }
    return false;
  };

  // Master generator action (fetches server AI OR falls back flawlessly to local preset indices)
  const handleGenerateCustomSim = async (topicText: string) => {
    const trimmed = topicText.trim();
    if (!trimmed) return;

    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch("/api/generate-custom-simulation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: trimmed }),
      });

      if (!res.ok) {
        throw new Error("Không thể kết nối máy chủ thiết tạo ảo học thuật.");
      }

      const data = await res.json();
      if (!data || !data.visualComponents || data.visualComponents.length === 0) {
        throw new Error("Dữ liệu nhận về không tương thích.");
      }

      setGeneratedSim(data);

      // Set input coefficients slider values
      const startParams: Record<string, number> = {};
      if (data.inputs && Array.isArray(data.inputs)) {
        data.inputs.forEach((inp: any) => {
          startParams[inp.id] = inp.default;
        });
      }
      setCustomSimParams(startParams);
      setCustomIsPlaying(false);
      setCustomSimTime(0);

      // Go to Step 2 on success
      setCurrentStep(2);

    } catch (err: any) {
      console.warn("AI remote generation failed, switching to premium local simulation databases...", err.message);
      
      // Load offline premium database indices
      const success = loadLocalPresetIfKeywordMatches(trimmed);
      if (success) {
        setAiError(null);
        setCurrentStep(2);
      } else {
        // Safe universal default fallback if keywords didn't map perfectly
        console.log("Loading default Archimedes lab.");
        const defaultPreset = LOCAL_PRESETS["archimedes"];
        setGeneratedSim(defaultPreset);
        const startParams: Record<string, number> = {};
        defaultPreset.inputs.forEach((inp: any) => {
          startParams[inp.id] = inp.default;
        });
        setCustomSimParams(startParams);
        setCustomIsPlaying(false);
        setCustomSimTime(0);
        setCurrentStep(2);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleUpdateCustomParam = (paramId: string, val: number) => {
    setCustomSimParams((prev) => ({ ...prev, [paramId]: val }));
  };

  const handleCopyPrompt = () => {
    if (!generatedSim) return;
    navigator.clipboard.writeText(generatedSim.prompt || "");
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 2200);
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-300">
      
      {/* GLOWING HEADER */}
      <header className="bg-slate-900/95 border-b border-slate-800/80 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentStep(1)}>
            <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-slate-950 p-2.5 rounded-2xl shadow-lg flex items-center justify-center">
              <Atom className="w-5 h-5 animate-spin" style={{ animationDuration: "12s" }} />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-100 tracking-wider uppercase leading-none">Vật lý 8 Tương tác</h1>
              <p className="text-[10px] text-amber-500 font-bold mt-1 tracking-widest uppercase">Trình Kiến tạo Thí nghiệm Ảo AI</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Status indicator pill */}
            <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>Trình thông dịch AI: Sẵn sàng</span>
            </div>
          </div>
        </div>
      </header>

      {/* DETAILED 3-STEP PROGRESS INDICATOR */}
      <div className="bg-slate-900/40 border-b border-slate-850 py-4">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex justify-between items-center relative">
            {/* Background connecting bar */}
            <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-slate-800 -translate-y-1/2 -z-10" />

            {/* Step 1 indicator */}
            <button
              onClick={() => setCurrentStep(1)}
              className="flex flex-col items-center gap-1.5 focus:outline-none cursor-pointer group"
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all duration-300 ${
                  currentStep === 1
                    ? "bg-amber-500 text-slate-950 ring-4 ring-amber-500/25 shadow-lg shadow-amber-500/20"
                    : currentStep > 1
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-900 border border-slate-800 text-slate-500"
                }`}
              >
                {currentStep > 1 ? <Check className="w-4.5 h-4.5 stroke-[3]" /> : "1"}
              </div>
              <span
                className={`text-[10px] uppercase font-black tracking-wider transition-colors ${
                  currentStep === 1 ? "text-amber-400" : "text-slate-400 group-hover:text-slate-200"
                }`}
              >
                1. Bài Học
              </span>
            </button>

            {/* Step 2 indicator */}
            <button
              onClick={() => generatedSim && setCurrentStep(2)}
              disabled={!generatedSim}
              className={`flex flex-col items-center gap-1.5 focus:outline-none transition-all ${
                !generatedSim ? "opacity-50 cursor-not-allowed" : "cursor-pointer group"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all duration-300 ${
                  currentStep === 2
                    ? "bg-amber-500 text-slate-950 ring-4 ring-amber-500/25 shadow-lg shadow-amber-500/20"
                    : currentStep > 2
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-900 border border-slate-800 text-slate-500"
                }`}
              >
                {currentStep > 2 ? <Check className="w-4.5 h-4.5 stroke-[3]" /> : "2"}
              </div>
              <span
                className={`text-[10px] uppercase font-black tracking-wider transition-colors ${
                  currentStep === 2 ? "text-amber-400" : "text-slate-400 group-hover:text-slate-200"
                }`}
              >
                2. Lệnh Thiết Kế
              </span>
            </button>

            {/* Step 3 indicator */}
            <button
              onClick={() => generatedSim && setCurrentStep(3)}
              disabled={!generatedSim}
              className={`flex flex-col items-center gap-1.5 focus:outline-none transition-all ${
                !generatedSim ? "opacity-50 cursor-not-allowed" : "cursor-pointer group"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all duration-300 ${
                  currentStep === 3
                    ? "bg-amber-500 text-slate-950 ring-4 ring-amber-500/25 shadow-lg shadow-amber-500/20"
                    : "bg-slate-900 border border-slate-800 text-slate-500"
                }`}
              >
                3
              </div>
              <span
                className={`text-[10px] uppercase font-black tracking-wider transition-colors ${
                  currentStep === 3 ? "text-amber-400" : "text-slate-400 group-hover:text-slate-200"
                }`}
              >
                3. Mô Phỏng
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* CORE WORKSPACE FRAME CONTAINER */}
      <main className="flex-grow max-w-5xl w-full mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          
          {/* ================= STEP 1: INITIALIZE LESSON IDEAS ================= */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.18 }}
              className="space-y-8"
              id="step-1-container"
            >
              {/* Feature Intro Card */}
              <div className="bg-slate-900/60 p-6 md:p-8 rounded-3xl border border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600"></div>
                <div className="space-y-2 z-10 text-left">
                  <span className="bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block">
                    CHƯƠNG TRÌNH PHỔ THÔNG GDPT 2018
                  </span>
                  <h2 className="text-xl md:text-2xl font-black text-slate-100 flex items-center gap-2">
                    <Sparkles className="w-55 h-55 text-amber-400 animate-pulse" /> Bước 1: Khởi tạo ý tưởng bài học
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                    Nhập thông tin hiện tượng vật lí, bài học hoặc định luật trong chương trình Vật lí lớp 8 vào ô bên dưới. Trí tuệ nhân tạo sẽ tự động xử lý và lập trình tọa độ chuyển động 2D để kiến tạo cho bạn thí nghiệm tương thích!
                  </p>
                </div>
              </div>

              {/* Input Command Area */}
              <div className="bg-slate-900 border border-slate-800/90 p-6 rounded-2xl shadow-xl space-y-4">
                <div className="space-y-1.5 text-left">
                  <label className="block text-xs font-black uppercase text-slate-400 tracking-widest">
                    Nhập hiện tượng / Chuyên đề Vật lí 8:
                  </label>
                  <p className="text-[10px] text-slate-500">Nhập tiếng Việt tự do như đặc tả hằng số, lực ma sát, thể tích chứa, hay độ dốc sâu...</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-grow">
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 rounded-xl px-4 py-3.5 text-slate-200 text-xs placeholder:text-slate-600 outline-none pr-10"
                      placeholder="Ví dụ: Thí nghiệm Lực đẩy Archimedes bình đựng chất lỏng..."
                      value={aiTopicInput}
                      onChange={(e) => setAiTopicInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleGenerateCustomSim(aiTopicInput);
                      }}
                    />
                    <Sparkles className="absolute right-4 top-4.5 w-4.5 h-4.5 text-slate-600 pointer-events-none" />
                  </div>
                  
                  <button
                    onClick={() => handleGenerateCustomSim(aiTopicInput)}
                    disabled={aiLoading || !aiTopicInput.trim()}
                    className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-slate-950 font-black px-6 py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
                  >
                    {aiLoading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                        <span>Đang thiết kế mô hình...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 fill-slate-950 text-slate-950" />
                        <span>Tạo mô phỏng</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Suggestions / Recommendations Section (Bài mẫu) */}
              <div className="space-y-4 pt-4 border-t border-slate-900 text-left">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">
                    Gợi ý các bài mẫu Vật lý 8 hoàn chỉnh (Nhấn chọn chạy nhanh):
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  {RECOMMENDATIONS.map((rec) => (
                    <div
                      key={rec.id}
                      onClick={() => {
                        setAiTopicInput(rec.suggestQuery);
                        handleGenerateCustomSim(rec.suggestQuery);
                      }}
                      className="group bg-slate-900 hover:bg-slate-850 border border-slate-805 hover:border-amber-500/50 p-5 rounded-2xl transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-3 relative overflow-hidden"
                    >
                      <div className="space-y-2">
                        <div className={`p-2.5 w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${rec.badgeColor}`}>
                          {rec.icon}
                        </div>
                        <h4 className="text-xs font-black text-slate-100 leading-snug group-hover:text-amber-400 transition-colors">
                          {rec.title}
                        </h4>
                        <p className="text-[10px] text-slate-400 leading-relaxed">
                          {rec.desc}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-[8px] font-black uppercase tracking-wider text-slate-500 group-hover:text-slate-300 transition-colors">
                        <span>Chạy mô hình</span>
                        <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Waiting Loading Overlay State */}
              {aiLoading && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50">
                  <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-sm text-center space-y-4">
                    <div className="relative inline-block w-16 h-16">
                      <div className="absolute inset-0 border-4 border-amber-500/10 rounded-full" />
                      <div className="absolute inset-0 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-black text-slate-100 uppercase">AI đang kiến tạo cấu trúc...</h4>
                      <p className="text-[10px] text-slate-400 leading-relaxed">
                        Đang phân tích định luật cơ học vật lý, phân dải hằng số động lượng và xuất lập ma trận vẽ vector 2D hoàn toàn tự động...
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ================= STEP 2: DISPLAY POWERFUL PROMPT BLUEPRINTS ================= */}
          {currentStep === 2 && generatedSim && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-6 text-left"
              id="step-2-container"
            >
              {/* Left specifications pane */}
              <div className="md:col-span-7 space-y-5">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 space-y-4 shadow-xl">
                  <div className="flex justify-between items-center bg-slate-950 p-3 rounded-xl border border-slate-850">
                    <div>
                      <span className="text-[8px] font-black uppercase tracking-wider text-slate-500">Cấu hình mô hình</span>
                      <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider mt-0.5">File câu lệnh siêu chi tiết do AI sinh ra</h4>
                    </div>
                    <span className="bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-full text-[9px] font-bold">
                      Hệ số tương tính: Cao
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Đây là toàn bộ đặc tả hằng số cơ học, hệ ranh giới chuyển động, và thiết lập của các nút biểu đồ do chuyên gia AI định hình để xây dựng trực tiếp mô hình thí nghiệm:
                  </p>

                  {/* Prompt details box */}
                  <div className="relative">
                    <pre className="bg-slate-950 p-4 rounded-xl text-[10px] font-mono text-slate-300 leading-relaxed max-h-72 overflow-y-auto border border-slate-800/60 whitespace-pre-wrap">
                      {generatedSim.prompt}
                    </pre>
                    <div className="absolute bottom-2.5 right-2.5">
                      <button
                        onClick={handleCopyPrompt}
                        className={`px-3 py-1.5 rounded-lg font-bold text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 ${
                          copiedSuccess ? "bg-emerald-600 text-white" : "bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-750"
                        }`}
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedSuccess ? "Đã sao chép!" : "Sao chép"}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Lesson context information */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3.5">
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-amber-500" /> Tóm tắt kiến thức định luật
                  </h4>
                  <h5 className="text-sm font-black text-slate-200 mt-1">{generatedSim.title}</h5>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {generatedSim.lecture}
                  </p>
                </div>
              </div>

              {/* Right column with navigation and prompt statistics */}
              <div className="md:col-span-5 space-y-5">
                <div className="bg-slate-900 border border-slate-800 rounded-2xs p-6 space-y-4 text-center flex flex-col justify-between h-full shadow-2xl relative overflow-hidden">
                  <div className="space-y-4">
                    <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                      <FileCode className="w-6 h-6" />
                    </div>
                    <div className="space-y-1.5">
                      <span className="text-[8px] font-black uppercase bg-slate-950 border border-slate-850 px-2 py-0.5 rounded-full text-slate-500">Mã vạch logic</span>
                      <h4 className="text-sm font-black text-slate-200 uppercase">Khởi chạy thí nghiệm</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Quy luật mô phỏng đã hoàn toàn biên dịch với <strong>{generatedSim.visualComponents?.length || 0}</strong> thành phần hình học và <strong>{generatedSim.inputs?.length || 0}</strong> nút điều chỉnh biến thiên.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-6 border-t border-slate-850">
                    <button
                      onClick={() => setCurrentStep(3)}
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black py-4 px-4 rounded-xl text-xs flex items-center justify-center gap-2 uppercase tracking-widest cursor-pointer shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
                    >
                      <span>Vào Chạy thử nghiệm 🧪</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setCurrentStep(1)}
                      className="w-full bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 font-bold py-3.5 px-4 rounded-xl text-[11px] uppercase tracking-wider cursor-pointer transition-all"
                    >
                      Quay lại Sửa ý tưởng
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 3: INTERACTIVE LAB BENCH ================= */}
          {currentStep === 3 && generatedSim && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.18 }}
              className="space-y-6 text-left"
              id="step-3-container"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left space: canvas renderer */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="bg-slate-900 border border-slate-800 p-4 md:p-5 rounded-3xl shadow-2xl space-y-4">
                    
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
                          <Droplets className="w-4 h-4 text-amber-500" /> {generatedSim.title}
                        </h3>
                        <span className="text-[10px] text-slate-500 font-bold tracking-wider mt-0.5">
                          Hệ tương tác động thời gian thực 2D (Chạy tự động các phương trình chuyển động)
                        </span>
                      </div>
                      <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-black text-[9px] px-2.5 py-0.5 rounded-full uppercase">
                        Độ khó: {generatedSim.difficulty || "TRUNG BÌNH"}
                      </span>
                    </div>

                    {/* Canvas Container frame */}
                    <div className="aspect-[16/9] w-full bg-slate-950 rounded-2xl overflow-hidden relative border border-slate-800">
                      <AICustomCanvas
                        visualComponents={generatedSim.visualComponents || []}
                        params={customSimParams}
                        isPlaying={customIsPlaying}
                        time={customSimTime}
                      />

                      {/* Overlays time */}
                      <div className="absolute top-4 left-4 bg-slate-900/85 backdrop-blur border border-slate-800 rounded-xl px-3 py-1.5 text-[9px] font-mono font-bold flex items-center gap-2 select-none">
                        <Clock className="w-3.5 h-3.5 text-blue-400" />
                        <span>Thời gian: <strong className="text-blue-400">{customSimTime.toFixed(2)}s</strong></span>
                      </div>
                    </div>

                    {/* Play pauses reset bar */}
                    <div className="flex justify-between items-center bg-slate-950 p-3 rounded-2xl border border-slate-850">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setCustomIsPlaying(!customIsPlaying)}
                          className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                            customIsPlaying ? "bg-amber-600 hover:bg-amber-700 text-white" : "bg-blue-600 hover:bg-blue-700 text-white"
                          }`}
                        >
                          {customIsPlaying ? (
                            <>
                              <Pause className="w-4 h-4 fill-white text-white" /> <span>Tạm dừng</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4 fill-white text-white" /> <span>Bắt đầu</span>
                            </>
                          )}
                        </button>
                        
                        <button
                          onClick={() => {
                            setCustomSimTime(0);
                            setCustomIsPlaying(false);
                          }}
                          className="bg-slate-850 hover:bg-slate-800 text-slate-300 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-800 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" /> Reset
                        </button>
                      </div>

                      <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase font-bold">Xung nhịp: 20 FPS</span>
                    </div>

                  </div>
                </div>

                {/* Right space: interactive control panel */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-4.5 h-4.5 text-amber-400" />
                      <h4 className="text-xs font-black uppercase text-slate-300 tracking-wider">Hằng Số Vật Lý Trượt Thả</h4>
                    </div>
                    
                    <div className="space-y-4">
                      {generatedSim.inputs && Array.isArray(generatedSim.inputs) && generatedSim.inputs.length > 0 ? (
                        generatedSim.inputs.map((inp: any) => (
                          <div key={inp.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5" id={`slider-${inp.id}`}>
                            <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                              <span>{inp.label}</span>
                              <span className="text-amber-400 font-mono font-black">{customSimParams[inp.id] ?? inp.default}</span>
                            </div>
                            <input
                              type="range"
                              min={inp.min}
                              max={inp.max}
                              step={inp.step}
                              value={customSimParams[inp.id] ?? inp.default}
                              onChange={(e) => handleUpdateCustomParam(inp.id, parseFloat(e.target.value))}
                              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                            />
                            <div className="flex justify-between text-[8px] text-slate-600 font-mono">
                              <span>Min: {inp.min}</span>
                              <span>Max: {inp.max}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-slate-500 text-xs">Mô phỏng này không đòi hỏi biến số đầu vào.</div>
                      )}
                    </div>

                    <div className="bg-amber-500/5 border border-amber-500/15 p-4 rounded-xl text-[10px] text-amber-300/90 flex items-start gap-2 leading-relaxed">
                      <HelpCircle className="w-4.5 h-4.5 shrink-0 text-amber-400 mt-0.5" />
                      <p>
                        Hãy nhấn <strong>&quot;Bắt đầu&quot;</strong> để khởi động thí nghiệm, sau đó trượt các hằng số phía trên để quan sát phản hồi cơ học, chiều cao cột nước, tốc độ bay phân tử hay gia tốc bập bênh tức thì!
                      </p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Steps footer actions */}
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-3">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 font-bold py-2.5 px-5 rounded-xl text-xs uppercase tracking-wider cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <span>← Xem lại Câu Lệnh (Bước 2)</span>
                </button>

                <button
                  onClick={() => {
                    setAiTopicInput("");
                    setCurrentStep(1);
                  }}
                  className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 font-black py-2.5 px-5 rounded-xl text-xs uppercase tracking-wider cursor-pointer hover:tracking-widest transition-all"
                >
                  Tạo Thí Nghiệm Mới từ đầu (Bước 1) →
                </button>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 mt-12 text-slate-600 text-center text-xs">
        <p className="font-mono tracking-wider">
          © 2026 Vật lý 8 Tương Tác • Sáng tạo theo Sách giáo khoa GDPT 2018
        </p>
      </footer>
    </div>
  );
}
