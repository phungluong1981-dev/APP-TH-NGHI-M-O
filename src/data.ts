import { Simulation, QuizQuestion } from "./types";

export const ALL_SIMULATIONS: Simulation[] = [
  {
    id: "co-hoc-1",
    topic: "co-hoc",
    title: "1. Chuyển Động Đều & Không Đều",
    description: "Khảo sát chuyển động của chiếc xe trên quãng đường bằng cách thay đổi lực kéo động cơ, hệ số ma sát và khối lượng xe.",
    difficulty: "DỄ",
    predictQuestion: "Nếu duy trì một lực kéo động cơ bằng đúng lực ma sát cản lớn nhất, xe có thể chuyển động như thế nào?",
    predictAnswers: [
      { id: "a", text: "Xe chuyển động thẳng đều (nếu xe đang chuyển động từ trước)", correct: true },
      { id: "b", text: "Xe sẽ dừng lại hoàn toàn ngay lập tức", correct: false },
      { id: "c", text: "Xe tiếp tục gia tốc tăng dần đều", correct: false }
    ],
    lecture: "Chuyển động thẳng đều là chuyển động có vận tốc không đổi theo thời gian. Khi hợp lực tác dụng lên xe bằng không (lực đẩy cân bằng lực ma sát), xe sẽ duy trì trạng thái chuyển động thẳng đều theo Định luật Newton.",
    inputs: [
      { id: "force", label: "Lực Kéo Động Cơ (N)", min: 0, max: 100, step: 5, default: 40 },
      { id: "mass", label: "Khối Lượng Xe (kg)", min: 10, max: 100, step: 5, default: 20 },
      { id: "friction", label: "Hệ số ma sát đường (μ)", min: 0, max: 0.8, step: 0.1, default: 0.2 }
    ]
  },
  {
    id: "co-hoc-2",
    topic: "co-hoc",
    title: "2. Lực Đẩy & Phản Lực (Định luật III)",
    description: "Mô phỏng hai người trượt băng đẩy nhau trên sân băng. Quan sát cách phản lực sinh ra đẩy cả hai lùi về hai hướng ngược nhau.",
    difficulty: "TRUNG BÌNH",
    predictQuestion: "Một người nặng 80kg đẩy một người 40kg trên sân băng. Ai sẽ chuyển động lùi nhanh hơn?",
    predictAnswers: [
      { id: "a", text: "Người 40kg sẽ lùi nhanh hơn gấp đôi", correct: true },
      { id: "b", text: "Người 80kg sẽ lùi nhanh hơn", correct: false },
      { id: "c", text: "Cả hai lùi với tốc độ như nhau", correct: false }
    ],
    lecture: "Lực và phản lực luôn xuất hiện đồng thời, cùng độ lớn nhưng ngược chiều (Định luật III Newton). Vì khối lượng người nhỏ chỉ bằng một nửa người lớn, nên gia tốc thu được sẽ lớn hơn gấp hai lần (a = F/m).",
    inputs: [
      { id: "pushForce", label: "Lực Đẩy Tác Dụng (N)", min: 10, max: 200, step: 10, default: 100 },
      { id: "massA", label: "Khối lượng người A (kg)", min: 30, max: 100, step: 5, default: 80 },
      { id: "massB", label: "Khối lượng người B (kg)", min: 30, max: 100, step: 5, default: 40 }
    ]
  },
  {
    id: "co-hoc-3",
    topic: "co-hoc",
    title: "3. Đòn Bẩy Thăng Bằng",
    description: "Đặt các khối nặng khác nhau lên đòn bẩy ở các khoảng cách khác nhau để kiểm tra quy tắc mômen lực giúp đòn bẩy thăng bằng.",
    difficulty: "DỄ",
    predictQuestion: "Để nâng một khối đá nặng 100 kg bằng một lực chỉ tương đương 20 kg, ta cần đặt điểm tựa như thế nào?",
    predictAnswers: [
      { id: "a", text: "Gần sát khối đá bên lực nâng", correct: true },
      { id: "b", text: "Ở chính giữa đòn bẩy", correct: false },
      { id: "c", text: "Gần tay người ấn xuống", correct: false }
    ],
    lecture: "Đòn bẩy cho ta lợi bao nhiêu lần về lực thì thiệt bấy nhiêu lần về đường đi. Công thức thăng bằng của đòn bẩy là: F1 · d1 = F2 · d2 (Mômen lực cân bằng).",
    inputs: [
      { id: "weightL", label: "Trọng lượng trái F1 (N)", min: 10, max: 200, step: 10, default: 100 },
      { id: "distL", label: "Khoảng cách trái d1 (m)", min: 1, max: 5, step: 0.5, default: 2 },
      { id: "distR", label: "Khoảng cách phải d2 (m)", min: 1, max: 5, step: 0.5, default: 4 }
    ]
  },
  {
    id: "ap-suat-1",
    topic: "ap-suat",
    title: "4. Áp Suất Chất Lỏng & Bình Thông Nhau",
    description: "Khảo sát áp suất chất lỏng ở các độ sâu khác nhau và quan sát sự cân bằng mực chất lỏng của bình thông nhau.",
    difficulty: "TRUNG BÌNH",
    predictQuestion: "Khi ta đổ nước vào bình thông nhau gồm một ống phễu to và một ống nhỏ ngoằn ngoèo, mực nước ở ống nào cao hơn?",
    predictAnswers: [
      { id: "a", text: "Mực nước ở cả hai ống đều cao bằng nhau", correct: true },
      { id: "b", text: "Mực nước bên ống to rộng sẽ cao hơn", correct: false },
      { id: "c", text: "Mực nước bên ống nhỏ ngoằn ngoèo sẽ cao hơn", correct: false }
    ],
    lecture: "Trong bình thông nhau chứa cùng một chất lỏng đứng yên, các mực mặt thoáng của chất lỏng ở các nhánh khác nhau đều ở cùng một độ cao, bất kể hình dạng hay tiết diện của các nhánh.",
    inputs: [
      { id: "waterLevel", label: "Độ cao nước cấp (cm)", min: 10, max: 100, step: 5, default: 60 },
      { id: "liquidDensity", label: "Khối lượng riêng chất lỏng (kg/m³)", min: 800, max: 1500, step: 100, default: 1000 }
    ]
  },
  {
    id: "nhiet-hoc-1",
    topic: "nhiet-hoc",
    title: "5. Sự Nở Vì Nhiệt Của Chất Khí",
    description: "Hơ nóng khí trong bình kín chứa pittông hoặc các hạt nguyên tử chuyển động hỗn loạn. Quan sát cách áp suất động năng phân tử tăng dữ dội khi nhiệt độ tăng cao.",
    difficulty: "TRUNG BÌNH",
    predictQuestion: "Khi nhiệt độ chất khí trong bình tăng lên gấp đôi, chuyển động của các phân tử khí thay đổi thế nào?",
    predictAnswers: [
      { id: "a", text: "Tốc độ trung bình tăng lên làm tăng va chạm và tăng áp suất lên thành bình", correct: true },
      { id: "b", text: "Các phân tử khí nở phình to ra về kích thước tinh thể", correct: false },
      { id: "c", text: "Khí phân rã hoàn toàn thành điện tích hạt nhân", correct: false }
    ],
    lecture: "Khi bị nung nóng, các hạt/phân tử khí chuyển động nhiệt hỗn loạn nhanh hơn, dẫn đến tần số và lực va chạm vào thành bình nhiều hơn, tạo ra áp suất khí lớn hơn.",
    inputs: [
      { id: "temp", label: "Nhiệt độ khí (°C)", min: 20, max: 300, step: 10, default: 25 },
      { id: "gasVolume", label: "Thể tích bình chứa (L)", min: 1, max: 5, step: 0.5, default: 2 }
    ]
  },
  {
    id: "dien-hoc-1",
    topic: "dien-hoc",
    title: "6. Mạch Điện Nối Tiếp & Song Song",
    description: "Khảo sát và so sánh đặc tính cường độ dòng điện, hiệu điện thế của mạch điện nối tiếp và mạch điện song song.",
    difficulty: "DỄ",
    predictQuestion: "Trong mạch song song gồm 2 bóng đèn, nếu một nhánh bóng đèn bị đứt dây tóc thì bóng còn lại có sáng không?",
    predictAnswers: [
      { id: "a", text: "Bóng còn lại vẫn sáng bình thường", correct: true },
      { id: "b", text: "Bóng còn lại sẽ tắt hoàn toàn", correct: false },
      { id: "c", text: "Cả hai bóng đều chập điện và cháy hỏng", correct: false }
    ],
    lecture: "Mạch song song gồm các nhánh hoạt động độc lập, hiệu điện thế trên mỗi bóng đèn là như nhau (U = U1 = U2). Mạch nối tiếp thì dòng điện phải đi qua lần lượt từng thiết bị, nên một thiết bị hỏng sẽ làm hở toàn mạch.",
    inputs: [
      { id: "voltage", label: "Hiệu điện thế nguồn Pin (V)", min: 1.5, max: 12, step: 1.5, default: 6 },
      { id: "circuitType", label: "Kiểu đấu nối (0: Nối tiếp, 1: Song song)", min: 0, max: 1, step: 1, default: 0 }
    ]
  }
];

export const QUIZZES: QuizQuestion[] = [
  {
    topic: "co-hoc",
    question: "Một chiếc ô tô chuyển động từ TP.HCM đến Biên Hòa với vận tốc không đổi là 60 km/h. Chuyển động này được gọi là gì?",
    options: [
      "Chuyển động không đều",
      "Chuyển động đều",
      "Chuyển động thẳng biến đổi nhanh dần đều",
      "Chuyển động tròn đều"
    ],
    correct: 1
  },
  {
    topic: "co-hoc",
    question: "Yếu tố nào sau đây sinh ra khi hai bề mặt vật thể trượt tiếp xúc xát vào nhau, gây cản trở chuyển động và sinh nhiệt?",
    options: [
      "Lực đàn hồi lò xo",
      "Lực ma sát trượt",
      "Lực hướng tâm quán tính",
      "Trọng lực hấp dẫn của Trái Đất"
    ],
    correct: 1
  },
  {
    topic: "ap-suat",
    question: "Đơn vị đo lường tiêu chuẩn của áp suất trong hệ đo lường quốc tế SI (ký hiệu Pa) được gọi tên theo nhà khoa học nào?",
    options: [
      "Sir Isaac Newton",
      "Blaise Pascal",
      "James Prescott Joule",
      "James Watt"
    ],
    correct: 1
  },
  {
    topic: "nhiet-hoc",
    question: "Trong ba hình thức truyền nhiệt: Dẫn nhiệt, Đối lưu và Bức xạ nhiệt; hình thức nào có thể truyền nhiệt được từ Mặt Trời xuyên qua môi trường chân không của vũ trụ xuống Trái Đất?",
    options: [
      "Dẫn nhiệt cơ học",
      "Đối lưu chất lưu",
      "Bức xạ nhiệt điện từ",
      "Không có hình thức nào truyền được"
    ],
    correct: 2
  },
  {
    topic: "dien-hoc",
    question: "Dòng điện chạy trong dây dẫn kim loại thắp sáng bóng đèn thực chất là dòng chuyển dời có hướng của các loại hạt nào?",
    options: [
      "Bụi phân tử và nguyên tử copper",
      "Hạt ion dương bão hòa",
      "Các electron tự do mang điện tích âm",
      "Hạt nơtron không điện tích"
    ],
    correct: 2
  }
];
