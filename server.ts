import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 3000;

// Parse incoming JSON body
app.use(express.json());

// Lazy-loaded Gemini AI client to prevent startup crashes if key is missing
let aiInstance: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    // Standard validation
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "" || apiKey === "undefined") {
      throw new Error("GEMINI_API_KEY_MISSING");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// API endpoint for AI assistant tutor chats
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, activeSimTitle, currentTopic } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Tham số messages không hợp lệ." });
    }

    // Build historical turn contents for Gemini SDK (using modern format)
    // We can map messages to list of text string contents or object formats
    const userQueryMessage = messages[messages.length - 1];
    const userQuery = userQueryMessage ? userQueryMessage.text : "";

    const systemInstruction = `
Bạn là Trợ Giảng Vật lí 8, giải thích các định luật cơ học, áp suất, nhiệt học, điện học cho học sinh trung học cơ sở bằng tiếng Việt sinh động, tinh tế, truyền cảm hứng và siêu dễ hiểu.
Hãy đưa ra câu trả lời ngắn gọn (không quá 200 từ), sử dụng các ví dụ trực quan hoặc hình ảnh so sánh ngộ nghĩnh trong đời thực liên quan tới chủ đề của học sinh thắc mắc.
Không dùng thuật ngữ hàn lâm đại học khó hiểu. Chỉ tập trung vào cấp độ phù hợp cho học sinh lớp 8.
Học sinh đang thực hành phòng thí nghiệm chuyên đề: "${currentTopic || "Vật lý học"}" và thí nghiệm cụ thể là: "${activeSimTitle || "Chưa chọn"}".
Hãy thân thiện, khuyến khích học sinh khám phá và đặt câu hỏi!
`;

    try {
      const ai = getAIClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userQuery,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "Tôi chưa tìm được câu trả lời phù hợp, hãy thử mô phỏng lại hoặc đổi câu hỏi xem sao nhé!";
      return res.json({ text: replyText });

    } catch (apiError: any) {
      // Friendly tutor fallback explanation when the API key is not configured or fails
      console.warn("AI tutor fallback activated:", apiError.message);
      
      let fallbackText = "";
      const lowerQuery = userQuery.toLowerCase();

      if (lowerQuery.includes("đột") || lowerQuery.includes("ma sát")) {
        fallbackText = "Chào em! Lực ma sát xuất hiện khi hai bề mặt tiếp xúc cản trở chuyển động của nhau. Mặt càng gồ ghề (như đường đất) thì ma sát càng lớn, xe khó đi. Còn mặt trơn như băng thì ma sát cực nhỏ, xe lướt đi vù vù như xe trượt tuyết vậy!";
      } else if (lowerQuery.includes("đòn bẩy")) {
        fallbackText = "Chào em! Đòn bẩy giúp chúng ta 'bẩy' cả thế giới dễ dàng hơn. Khi điểm tựa đặt sát vật nặng, em chỉ cần dùng một lực rất nhẹ ở đầu bên kia là có thể dễ dàng nâng bổng hòn đá khổng lồ lên rồi!";
      } else if (lowerQuery.includes("áp suất") || lowerQuery.includes("bình thông")) {
        fallbackText = "Ồ câu hỏi hay lắm! Trong bình thông nhau, nước sẽ tự chảy qua lại cho đến khi mực nước ở các nhánh cao bằng hệt nhau. Điều này giải thích tại sao nước ở vòi trong nhà em tự chảy ra được khi bồn nước được đặt ở trên sân thượng đấy!";
      } else if (lowerQuery.includes("nắng") || lowerQuery.includes("nở") || lowerQuery.includes("khí")) {
        fallbackText = "Nhiệt độ chính là máy gia tốc cho các phân tử khí! Khi bị nóng lên, các nguyên tử khí chuyển động điên cuồng như những chú ong vỡ tổ, chúng va đập mạnh mẽ vào thành bình tạo ra một sức ép lùa quả bóng căng lên hoặc đẩy pittông lên!";
      } else if (lowerQuery.includes("điện") || lowerQuery.includes("nối tiếp") || lowerQuery.includes("song song")) {
        fallbackText = "Chào em! Hãy ví dòng điện như một dòng nước chảy. Khi mắc nối tiếp, nước buộc phải chảy qua hết bóng này đến bóng khác, nếu một bóng bị đứt dòng nước sẽ tịt luôn. Còn mắc song song thì tạo ra hai nhánh nước riêng biệt, rẽ lối đi riêng thoải mái!";
      } else {
        fallbackText = `Chào em! Thí nghiệm "${activeSimTitle}" chứa đựng rất nhiều điều kì thú của Vật lí 8. Khi em bấm chạy mô phỏng, hãy chú ý chiều của các vector lực và sự gia tăng của vận tốc nhé! Đó chính là chìa khóa để tìm ra bản chất vật lí đấy!`;
        if (apiError.message === "GEMINI_API_KEY_MISSING") {
          fallbackText += "\n\n*(Mẹo: Để trải nghiệm Trợ Giảng AI thông thái phản hồi trực tiếp câu hỏi của em, hãy vào menu Settings > Secrets để nhập Google Gemini API Key nhé)*";
        }
      }

      return res.json({ text: fallbackText });
    }
  } catch (err: any) {
    console.error("Express route internal error:", err);
    res.status(500).json({ error: "Lỗi kết nối nội bộ đến máy chủ." });
  }
});

// Endpoint to generate customized GDPT 2018 virtual simulations
app.post("/api/generate-custom-simulation", async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic || typeof topic !== "string") {
      return res.status(400).json({ error: "Mời nhập thông tin chuyên đề vật lí cần tạo." });
    }

    const cleanedTopic = topic.trim();

    const systemPrompt = `
Bạn là chuyên gia giáo dục thiết kế bài giảng số theo Chương trình phổ thông GDPT 2018 môn Vật lí 8 (Việt Nam).
Người dùng muốn tạo một thí nghiệm ảo tương tác 2D cho chuyên đề lý thuyết: "${cleanedTopic}".

Nhiệm vụ của bạn:
1. Hãy nghĩ ra một câu lệnh siêu chi tiết (super prompt) bằng tiếng Việt mô tả cách thiết kế, bố cục, các hằng số lực, và phương trình chuyển động của thí nghiệm ảo này để học sinh hiểu sâu sắc bản chất hiện tượng.
2. Trả về cấu trúc cấu hình thí nghiệm số hoàn chỉnh ở định dạng JSON để hệ thống tự tạo giao diện điều hướng và hệ thống vẽ tự động trên canvas (kích thước 640px x 360px).

Yêu cầu quy tắc của các thành phần trong Hệ thống vẽ tự động:
- Bạn phải thiết kế từ 1 đến 3 thanh trượt điều chỉnh hằng số lý thuyết ở mảng "inputs". Mỗi input có: 'id' (chữ thường ko dấu, ví dụ: force, level, density, mass, volume), 'label' (nhãn tiếng việt), 'min', 'max', 'step', 'default'.
- Bạn quy định các nét vẽ 2D trong mảng "visualComponents" để vẽ lên canvas (640x360). Mỗi visualComponent có 'type' là:
  + "background": vẽ nền đêm hoặc trời. Có 'color'.
  + "ground": vẽ mặt đất. Có 'y' và 'color'.
  + "container": vẽ bình chứa hở hoặc kín. Có 'x', 'y', 'width', 'height', 'color'.
  + "liquid": vẽ mực nước/chất lỏng dâng lên hạ xuống. Có 'x', 'y', 'width', 'height' (ví dụ height có thể biểu diễn qua tham số slider, như: 'params.level * 2' hoặc '100 + params.volume * 0.5'), 'color'.
  + "box": vẽ khối hộp chữ nhật (như pit-tông, xe xích, khối gỗ chìm). Có 'x', 'y' (có thể chuyển động theo thời gian 'time', ví dụ: '100 + params.force * time * 1.5'), 'width', 'height', 'color', 'label'.
  + "circle": vẽ quả bóng, bọt khí, hay nguyên tử chuyển động. Có 'x', 'y', 'radius', 'color', 'label'.
  + "wheel": bánh xe xoay tròn. Có 'x', 'y', 'radius', 'color' và quay tự động theo 'time'.
  + "vector": vẽ mũi tên chỉ hướng lực hoặc vận tốc. Có 'fromX', 'fromY', 'toX', 'toY', 'color', 'label'.
  + "text": ghi điểm nhãn, số hoặc kết quả tính toán động. Có 'x', 'y', 'color', 'label' (nhãn chữ hiển thị).
  + "particles": vẽ mảng nhiều hạt tròn chuyển động hỗn loạn. Có 'count' (số hạt, ví dụ: 20), 'color', 'speedExpr' (biểu thức tốc độ, ví dụ: 'params.temp * 0.1').

Lưu ý quan trọng: Các giá trị số đo tọa độ X (0 -> 640), Y (0 -> 360) hoặc kích thước trong 'visualComponents' có thể truyền dưới dạng CHUỖI BIỂU THỨC chứ không chỉ là số tĩnh cố định để tạo chuyển động động cơ học!
Trong biểu thức đó, bạn có thể tự do sử dụng các toán tử +, -, *, / cùng biến thời gian 'time' (giây chạy liên tục) và tham số 'params.TênThamSốCủaBạn' (giá trị hiện tại của slider do học sinh trượt).
Ví dụ:
- Để xe di chuyển: x: "80 + params.force * time * 2"
- Để bọt khí nổi lên: y: "290 - (time * 30) % 240", x: "320 + Math.sin(time + 1) * 20"
- Để mức nước dâng: height: "params.level * 2.5", y: "280 - params.level * 2.5"
- Để vẽ vector lực kéo: fromX: "params.force * 0.5", toX: "100 + params.force"
- Hãy sinh ra mã Hex màu sáng sặc sỡ trên nền tối để tối ưu hóa thẩm mỹ cao cấp.

Trả về kiểu MIME kiểu JSON tuân thủ schema quy ước chính xác.
`;

    try {
      const ai = getAIClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Hãy tạo thí nghiệm ảo chi tiết cho chủ đề sau: ${cleanedTopic}`,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.8,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              prompt: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              lecture: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              inputs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING },
                    min: { type: Type.NUMBER },
                    max: { type: Type.NUMBER },
                    step: { type: Type.NUMBER },
                    default: { type: Type.NUMBER }
                  },
                  required: ["id", "label", "min", "max", "step", "default"]
                }
              },
              visualComponents: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    x: { type: Type.STRING },
                    y: { type: Type.STRING },
                    width: { type: Type.STRING },
                    height: { type: Type.STRING },
                    radius: { type: Type.STRING },
                    color: { type: Type.STRING },
                    label: { type: Type.STRING },
                    fromX: { type: Type.STRING },
                    fromY: { type: Type.STRING },
                    toX: { type: Type.STRING },
                    toY: { type: Type.STRING },
                    count: { type: Type.NUMBER },
                    speedExpr: { type: Type.STRING }
                  },
                  required: ["type"]
                }
              }
            },
            required: ["prompt", "title", "description", "lecture", "difficulty", "inputs", "visualComponents"]
          }
        }
      });

      const resultJSON = JSON.parse(response.text || "{}");
      return res.json(resultJSON);

    } catch (apiErr: any) {
      console.warn("AI Custom Simulation Generator fallbacked to preset generator:", apiErr.message);
      
      // Smart Fallback presets based on matching query
      const lowerTopic = cleanedTopic.toLowerCase();
      let fallbackData: any;

      if (lowerTopic.includes("archimedes") || lowerTopic.includes("nổi") || lowerTopic.includes("chìm")) {
        fallbackData = {
          prompt: "Lệnh siêu cấp: Tạo bình đựng nước chất lỏng sâu, thả một khối hộp gỗ có thể thay đổi Khối lượng riêng và Thể tích khối chìm để quan sát định luật lực đẩy Archimedes F_A = d_lỏng * V_chìm và trạng thái nổi cân bằng lực P = F_A.",
          title: "Thí nghiệm Sự Nổi & Lực đẩy Archimedes (AI Tạo)",
          description: "Khảo sát lực đẩy Archimedes nâng vật chìm trong lòng nước sâu. Điều khiển Khối lượng gỗ và thể tích ngập để cân bằng trọng lực.",
          lecture: "Một vật nhúng vào chất lỏng bị chất lỏng đẩy thẳng đứng từ dưới lên với lực có độ lớn bằng trọng lượng của phần chất lỏng mà vật chiếm chỗ. Lực này gọi là lực đẩy Archimedes.",
          difficulty: "TRUNG BÌNH",
          inputs: [
            { id: "volume", label: "Thể tích khối vật V (cm³)", min: 100, max: 500, step: 20, default: 300 },
            { id: "density", label: "KLR của chất lỏng d (N/m³)", min: 8000, max: 15000, step: 500, default: 10000 },
            { id: "mass", label: "Khối lượng vật m (g)", min: 50, max: 400, step: 10, default: 200 }
          ],
          visualComponents: [
            { type: "background", color: "#0b1329" },
            { type: "container", x: "180", y: "80", width: "280", height: "240", color: "#475569" },
            { type: "liquid", x: "183", y: "140", width: "274", height: "178", color: "rgba(14, 165, 233, 0.4)" },
            // Block box moves dependent on gravity force vs buyont force
            { type: "box", x: "280", y: "150 + (params.mass * 0.3) - (params.volume * 0.1)", width: "80", height: "80", color: "#f59e0b", label: "Vật thể m" },
            // Vector gravity
            { type: "vector", fromX: "320", fromY: "190 + (params.mass * 0.3) - (params.volume * 0.1)", toX: "320", toY: "260 + (params.mass * 0.3) - (params.volume * 0.1)", color: "#f43f5e", label: "Trọng lực P" },
            // Vector Archimedes Force
            { type: "vector", fromX: "320", fromY: "190 + (params.mass * 0.3) - (params.volume * 0.1)", toX: "320", toY: "110 + (params.mass * 0.3) - (params.volume * 0.1) - (params.volume * 0.1)", color: "#10b981", label: "F_A Archimedes" },
            { type: "text", x: "50", y: "50", color: "#10b981", label: "Sức đẩy F_A tỉ lệ thuận với thể tích ngập V" }
          ]
        };
      } else if (lowerTopic.includes("áp suất") || lowerTopic.includes("chất lỏng") || lowerTopic.includes("bình thông")) {
        fallbackData = {
          prompt: "Lệnh siêu cấp: Tạo thí nghiệm khảo sát áp suất chất lỏng theo công thức p = d * h. Người dùng thay đổi mức hằng số mực chất lỏng và kéo độ sâu đầu dò cảm biến để đo áp năng.",
          title: "Khảo sát áp suất chất lỏng hành trình sâu (AI Tạo)",
          description: "Quan sát sự phụ thuộc của áp suất chất lỏng vào độ sâu cột nước và khối lượng riêng của chất lỏng thí nghiệm.",
          lecture: "Chất lỏng gây áp suất theo mọi phương lên đáy bình, thành bình và các vật trong lòng nó. Công thức tính áp suất chất lỏng: p = d * h.",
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
            { type: "circle", x: "320", y: "180 + Math.sin(time) * 40", radius: "10", color: "#ef4444", label: "Đầu đo áp" },
            { type: "text", x: "340", y: "184 + Math.sin(time) * 40", color: "#f8fafc", label: "p = d * h" },
            { type: "text", x: "50", y: "50", color: "#06b6d4", label: "Áp suất tăng tịnh tiến tịnh tiễn khi càng lặn xuống đáy!" }
          ]
        };
      } else if (lowerTopic.includes("nhiệt") || lowerTopic.includes("nắng") || lowerTopic.includes("khí") || lowerTopic.includes("nở vi mô")) {
        fallbackData = {
          prompt: "Lệnh siêu cấp: Tạo mô phỏng vi mô bình kín chứa 35 phân tử khí Heli đang chuyển động hỗn loạn đập vào thành bình tạo ra áp lực khí. Thanh trượt điều chỉnh nhiệt độ làm tăng động năng hạt.",
          title: "Thuyết động học hạt và áp suất khí vi mô (AI Tạo)",
          description: "Theo dõi chuyển động nhiệt hỗn loạn của các phân tử khi bị đốt nóng để cảm nhận trực quan nguồn gốc sinh ra áp lực khí.",
          lecture: "Nhiệt độ càng cao thì các phân tử cấu tạo nên vật chuyển động càng nhanh và va chạm đập vào thành bình càng dữ dội sinh ra áp lực lớn.",
          difficulty: "KHÓ",
          inputs: [
            { id: "temp", label: "Nhiệt độ lượng khí T (°C)", min: 10, max: 200, step: 10, default: 50 },
            { id: "volume", label: "Thể tích bình V (lít)", min: 1, max: 4, step: 0.5, default: 2.5 }
          ],
          visualComponents: [
            { type: "background", color: "#0c0a09" },
            // container box boundaries
            { type: "container", x: "120", y: "60", width: "400", height: "240", color: "#44403c" },
            // dynamic glowing text of temperature
            { type: "text", x: "50", y: "45", color: "#f97316", label: "Nhiệt lượng làm hạt bức tốc chuyển động" },
            { type: "particles", count: 35, color: "#f97316", speedExpr: "params.temp * 0.12 + 0.5" }
          ]
        };
      } else {
        // Universal majestic default
        fallbackData = {
          prompt: `Lệnh siêu cấp: Tạo mô phỏng lực đẩy và vận tốc xe brent trên hành trình di chuyển tuyến tính chịu ảnh hưởng trực tiếp của Lực ma sát và lực đẩy liên tục f = m/s theo đúng chuẩn GDPT 2018 Vật lí 8. Thống trị lực đẩy: ${cleanedTopic}.`,
          title: `Thực Nghiệm ảo ${cleanedTopic} (AI Tạo)`,
          description: "Sáng tạo thực nghiệm vật lí đa chiều tương tác. Xe dịch chuyển tức thời và chịu hệ số cản lực ma sát theo công thức F = m * a.",
          lecture: "Mô phỏng động cơ học chuyển động thẳng biến đổi đều dưới tác dụng của lực kéo hữu ích và lực cản cản trở của bề mặt.",
          difficulty: "TRUNG BÌNH",
          inputs: [
            { id: "force", label: "Lực đẩy kéo ban đầu F_kéo (N)", min: 10, max: 100, step: 5, default: 50 },
            { id: "friction", label: "Hệ số ma sát cản mu (μ)", min: 0.1, max: 0.8, step: 0.05, default: 0.3 }
          ],
          visualComponents: [
            { type: "background", color: "#06040a" },
            { type: "ground", y: "260", color: "#4c1d95" },
            // Movable box block represent cart
            { type: "box", x: "(100 + time * params.force * 0.8) % 520", y: "210", width: "100", height: "50", color: "#8b5cf6", label: "Xe đẩy v" },
            { type: "wheel", x: "(130 + time * params.force * 0.8) % 520", y: "260", radius: "12", color: "#f1f5f9" },
            { type: "wheel", x: "(170 + time * params.force * 0.8) % 520", y: "260", radius: "12", color: "#f1f5f9" },
            // dynamic drag indicators vectors
            { type: "vector", fromX: "(200 + time * params.force * 0.8) % 520", fromY: "235", toX: "(250 + time * params.force * 0.8 + params.force * 0.5) % 520", toY: "235", color: "#10b981", label: "F_kéo" },
            { type: "vector", fromX: "(100 + time * params.force * 0.8) % 520", fromY: "235", toX: "(50 + time * params.force * 0.8 - params.friction * 40) % 520", toY: "235", color: "#ef4444", label: "F_ms" },
            { type: "text", x: "40", y: "50", color: "#a78bfa", label: "Chuyển động tuyến tính biến đổi đều tỉ lệ thuận với lực kéo hữu lực!" }
          ]
        };
      }

      return res.json(fallbackData);
    }

  } catch (err: any) {
    console.error("AI dynamic experiment route internal error:", err);
    res.status(500).json({ error: "Lỗi kết nối nội bộ thiết lập lab ảo." });
  }
});

// Start server and handle Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Integrate Vite in Middleware Mode for development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving compiled static files in production.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Physics Server] Running at http://localhost:${PORT}`);
  });
}

startServer();
