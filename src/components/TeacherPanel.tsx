import React, { useState } from "react";
import { ALL_SIMULATIONS } from "../data";
import { Sliders, GraduationCap, Settings, ClipboardList, Info, ShieldCheck, Download } from "lucide-react";
import { TeacherConfig } from "../types";

interface TeacherPanelProps {
  config: TeacherConfig;
  onUpdateConfig: (newConfig: Partial<TeacherConfig>) => void;
  userScores: number;
}

export const TeacherPanel: React.FC<TeacherPanelProps> = ({ config, onUpdateConfig, userScores }) => {
  const [selectedSimId, setSelectedSimId] = useState("co-hoc-1");

  // Mock score database for student listings including active user phungluong
  const students = [
    { name: "Phùng Lương (Em)", doneCount: "9/12", score: `${userScores} XP`, status: "Đạt" },
    { name: "Nguyễn Văn An", doneCount: "6/12", score: "250 XP", status: "Đạt" },
    { name: "Trần Thị Bình", doneCount: "10/12", score: "450 XP", status: "Xuất sắc" },
    { name: "Lê Hoàng Nam", doneCount: "4/12", score: "120 XP", status: "Cần cố gắng" },
    { name: "Phạm Thảo Vy", doneCount: "12/12", score: "600 XP", status: "Xuất sắc" }
  ];

  return (
    <div className="space-y-6" id="teacher-panel-root">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden border border-slate-800">
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="bg-indigo-500/20 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full border border-indigo-400/20 uppercase">
            Phòng Học Thuật Số - Sổ Tay Giáo Viên
          </span>
          <h2 className="text-xl md:text-2xl font-black">Khóa Phổ biến & Thiết kế Giáo án Mô phỏng</h2>
          <p className="text-slate-300 text-xs leading-relaxed">
            Thầy cô có thể điều chỉnh trực tiếp các hằng số vật lí cốt lõi, bật/tắt Vector chỉ hướng hoặc vô hiệu hóa đồ thị đo để kiểm tra khả năng suy luận của học sinh.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Column Left: Simulation Config Editor */}
        <div className="lg:col-span-7 bg-slate-900/40 p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-400" />
              Thiết kế tùy biến hằng số thí nghiệm
            </h3>
            <p className="text-xs text-slate-400 mt-1">Sửa đổi các biến số khởi tạo ban đầu đưa xuống phòng Lab của học sinh</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">Chọn thí nghiệm muốn chỉnh sửa cấu trúc:</label>
              <select
                id="teacher-sim-select"
                value={selectedSimId}
                onChange={(e) => setSelectedSimId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
              >
                {ALL_SIMULATIONS.map((sim) => (
                  <option key={sim.id} value={sim.id}>
                    {sim.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">Mức độ thử thách:</label>
                <select
                  value={config.difficulty}
                  onChange={(e) => onUpdateConfig({ difficulty: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-lg text-xs text-slate-200 cursor-pointer text-ellipsis overflow-hidden"
                >
                  <option value="DỄ">Dễ (Hiện đầy đủ Vector & Đồ thị)</option>
                  <option value="TRUNG BÌNH">Trung bình (Giới hạn giải thích)</option>
                  <option value="KHÓ">Khó (Ẩn hướng dắt và trị số mẫu)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">Môi trường chất lưu ban đầu:</label>
                <select
                  value={config.defaultEnv}
                  onChange={(e) => onUpdateConfig({ defaultEnv: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-lg text-xs text-slate-200 cursor-pointer"
                >
                  <option value="air">Khí quyển tiêu chuẩn (p = 1 atm)</option>
                  <option value="water">Trong lòng nước sâu</option>
                  <option value="vacuum">Chân không vũ trụ hấp dẫn</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">Gia tốc trọng trường g (m/s²):</label>
                <input
                  type="number"
                  value={config.gravity}
                  step="0.1"
                  min="1"
                  max="25"
                  onChange={(e) => onUpdateConfig({ gravity: parseFloat(e.target.value) || 9.8 })}
                  className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-lg text-xs text-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">Giới hạn khối lượng max (kg):</label>
                <input
                  type="number"
                  value={config.maxMass}
                  min="50"
                  max="500"
                  onChange={(e) => onUpdateConfig({ maxMass: parseInt(e.target.value) || 200 })}
                  className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-lg text-xs text-slate-200"
                />
              </div>
            </div>

            <div className="space-y-3 bg-slate-950/40 p-4 rounded-xl border border-slate-850">
              <span className="block text-xs font-bold text-slate-300">Các tùy chọn hiển thị học sinh lý thuyết:</span>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={config.showVector}
                    onChange={(e) => onUpdateConfig({ showVector: e.target.checked })}
                    className="rounded border-slate-850 text-blue-600 focus:ring-blue-500 h-4 w-4 bg-slate-950"
                  />
                  Hiển thị Vector Lực & Hướng chuyển động
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={config.showGraph}
                    onChange={(e) => onUpdateConfig({ showGraph: e.target.checked })}
                    className="rounded border-slate-850 text-blue-600 focus:ring-blue-500 h-4 w-4 bg-slate-950"
                  />
                  Cho phép mở Đồ thị đo lường
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex gap-2.5">
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-xs flex items-center gap-2 w-full">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>
                  Đã lưu cấu hình khóa học thành công! Trạng thái tùy chỉnh này đã tự động áp dụng trực tiếp lên các phòng thực hành ảo của học sinh.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Column Right: Student Tracker Metrics */}
        <div className="lg:col-span-5 bg-slate-900/40 p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-400" />
              Sổ theo dõi kết quả lớp 8A
            </h3>
            <p className="text-xs text-slate-400 mt-1">Số liệu trực tuyến tự động tổng hợp quá trình làm bài thi của học sinh</p>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Mức độ hoàn hảo</span>
                <span className="text-xl font-black text-slate-200">81% Thăng tiến</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Nhóm sĩ số học</span>
                <span className="text-xl font-black text-slate-200">42 Thành viên</span>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-850 bg-slate-950/40">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 font-bold uppercase text-[9px] tracking-wider border-b border-slate-850">
                  <tr>
                    <th className="py-2.5 px-3">Tên học sinh</th>
                    <th className="py-2.5 px-3">Tiến độ</th>
                    <th className="py-2.5 px-3 text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 text-slate-300">
                  {students.map((stu, sIdx) => {
                    const isSelf = stu.name.includes("Phùng Lương");
                    return (
                      <tr key={sIdx} className={`hover:bg-slate-900/30 transition-colors ${isSelf ? "bg-blue-950/20 text-blue-300" : ""}`}>
                        <td className="py-2 px-3 font-semibold text-slate-200">{stu.name}</td>
                        <td className="py-2 px-3 font-mono text-[11px]">{stu.doneCount}</td>
                        <td className="py-2 px-3 text-right text-emerald-400 font-bold font-mono">{stu.score}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  alert("Hồ sơ tiến trình Excel và Sổ điểm chi tiết lớp 8A đang được tạo lập và tải tự động về thiết bị!");
                }}
                className="w-full bg-slate-800 hover:bg-slate-705 border border-slate-700 hover:border-slate-600 text-slate-200 font-bold py-3 px-4 rounded-xl text-xs text-center flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                Xuất Thống kê Giáo án số (.XLS)
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
