import React from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Table, Download, BarChart2 } from "lucide-react";

interface DataPoint {
  time: number;
  param: number;
  velocity: number;
}

interface DataPanelProps {
  dataPoints: DataPoint[];
  simId: string;
}

export const DataPanel: React.FC<DataPanelProps> = ({ dataPoints, simId }) => {
  // Label helper depending on simulation
  const getParamLabel = () => {
    switch (simId) {
      case "co-hoc-1":
        return "Lực kéo (N)";
      case "co-hoc-2":
        return "Lực đẩy (N)";
      case "co-hoc-3":
        return "Trọng lượng vật (N)";
      case "ap-suat-1":
        return "Độ cao nước (cm)";
      case "nhiet-hoc-1":
        return "Nhiệt lượng (°C)";
      case "dien-hoc-1":
        return "Hiệu điện thế (V)";
      default:
        return "Biến số (N)";
    }
  };

  const getYAxisLabel = () => {
    switch (simId) {
      case "ap-suat-1":
        return "Áp suất Pa (x10)";
      case "dien-hoc-1":
        return "Tốc độ e";
      default:
        return "Vận tốc (m/s)";
    }
  };

  const getMetricColumnTitle = () => {
    switch (simId) {
      case "ap-suat-1":
        return "Áp suất đo được P (Pa)";
      case "co-hoc-3":
        return "Trọng lượng đối trọng cân bằng (N)";
      case "dien-hoc-1":
        return "Tốc độ di chuyển electron";
      default:
        return "Vận tốc tức thời v (m/s)";
    }
  };

  // CSV download function
  const handleExportCSV = () => {
    if (dataPoints.length === 0) return;
    
    const pLabel = getParamLabel().replace(/,/g, "");
    const yLabel = getMetricColumnTitle().replace(/,/g, "");
    
    let csvContent = `Thoi gian (s),${pLabel},${yLabel}\n`;
    dataPoints.forEach((pt) => {
      csvContent += `${pt.time.toFixed(1)},${pt.param.toFixed(1)},${pt.velocity.toFixed(2)}\n`;
    });

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `bao_cao_so_lieu_${simId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Take last 8 logged data points to show in scrollable sub-table nicely
  const displayRows = [...dataPoints].reverse().slice(0, 8);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="data-panel-root">
      {/* Realtime Graph Panel */}
      <div className="lg:col-span-7 bg-slate-900/40 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
        <div className="mb-4">
          <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-blue-500" />
            Đồ thị Vật lí học thời gian thực
          </h4>
          <p className="text-xs text-slate-400 mt-1">Biểu thị mối tương quan cơ bản giữa biến số đầu vào và đại lượng kết quả</p>
        </div>

        <div className="h-64 w-full text-xs">
          {dataPoints.length === 0 ? (
            <div className="w-full h-full border border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-500">
              Chưa có số liệu. Hãy bấm &quot;Bắt đầu&quot; thí nghiệm để vẽ đồ thị tự động!
            </div>
          ) : (
            <ResponsiveContainer width="99%" height="100%">
              <LineChart data={dataPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" tickFormatter={(val) => `${val.toFixed(1)}s`} />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#020617", borderColor: "#1e293b", borderRadius: "8px" }}
                  labelStyle={{ color: "#94a3b8" }}
                />
                <Legend wrapperStyle={{ paddingTop: "10px" }} />
                <Line
                  name={getParamLabel()}
                  type="monotone"
                  dataKey="param"
                  stroke="#fb923c"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  name={getYAxisLabel()}
                  type="monotone"
                  dataKey="velocity"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Data Table Panel */}
      <div className="lg:col-span-5 bg-slate-900/40 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
        <div>
          <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-3">
            <Table className="w-4 h-4 text-emerald-500" />
            Bảng ghi chép số liệu thực nghiệm
          </h4>
          
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/40">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Thời gian (s)</th>
                  <th className="px-4 py-3">{getParamLabel()}</th>
                  <th className="px-4 py-3 text-right">{getYAxisLabel()}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 text-slate-300">
                {displayRows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                      Bảng rỗng. Kích hoạt thí nghiệm để thu thập dữ liệu tự động.
                    </td>
                  </tr>
                ) : (
                  displayRows.map((pt, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/30 transition-colors">
                      <td className="px-4 py-2.5 font-mono">{pt.time.toFixed(2)}s</td>
                      <td className="px-4 py-2.5 font-semibold text-orange-400">{pt.param.toFixed(1)}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-blue-400">
                        {simId === "ap-suat-1" ? Math.round(pt.velocity * 100) : pt.velocity.toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {dataPoints.length > 0 && (
          <div className="pt-4 border-t border-slate-850 mt-4">
            <button
              onClick={handleExportCSV}
              id="export-csv-btn"
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-4 py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
            >
              <Download className="w-4 h-4 text-blue-400" />
              Tải hồ sơ số liệu thực nghiệm (.CSV)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
