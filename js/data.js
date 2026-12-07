// ===== Dữ liệu đảo, kẻ địch, trái năng lực =====

const ISLANDS = [
  {
    id: 0, name: 'Đảo Khởi Đầu', topic: 'natural', emoji: '🏝️', color: '#7ed957', x: 150, y: 470, lvl: 1,
    enemies: [
      { name: 'Cua Lính', emoji: '🦀', hp: 40, atk: 8 },
      { name: 'Hải Tặc Tập Sự', emoji: '🧔', hp: 55, atk: 10 },
      { name: 'Khỉ Ăn Chuối', emoji: '🐒', hp: 65, atk: 11 },
    ],
    boss: { name: 'Thuyền Trưởng Râu Số', emoji: '🏴‍☠️', hp: 150, atk: 14 },
    theory: `<h4>Số tự nhiên</h4>
      <ul><li>Thứ tự thực hiện phép tính: <b>Lũy thừa → Nhân, chia → Cộng, trừ</b>. Có ngoặc: ( ) → [ ] → { }.</li>
      <li>Lũy thừa: a<sup>n</sup> = a·a·…·a (n thừa số a).</li>
      <li>a<sup>m</sup> · a<sup>n</sup> = a<sup>m+n</sup> &nbsp;&nbsp; a<sup>m</sup> : a<sup>n</sup> = a<sup>m−n</sup> (m ≥ n)</li>
      <li>Số La Mã: I = 1, V = 5, X = 10. IV = 4, IX = 9.</li>
      <li>Tính nhanh: nhóm các số tròn chục, tròn trăm: 25·4 = 100, 125·8 = 1000.</li></ul>`,
  },
  {
    id: 1, name: 'Đảo San Hô', topic: 'divisibility', emoji: '🪸', color: '#ff8fab', x: 330, y: 300, lvl: 3,
    enemies: [
      { name: 'Sứa Điện', emoji: '🪼', hp: 80, atk: 13 },
      { name: 'Cá Nóc Gai', emoji: '🐡', hp: 95, atk: 14 },
      { name: 'Bạch Tuộc Tím', emoji: '🐙', hp: 110, atk: 16 },
    ],
    boss: { name: 'Vua Cá Mập Nguyên Tố', emoji: '🦈', hp: 260, atk: 20 },
    theory: `<h4>Dấu hiệu chia hết – Số nguyên tố</h4>
      <ul><li>Chia hết cho <b>2</b>: tận cùng 0, 2, 4, 6, 8. Cho <b>5</b>: tận cùng 0 hoặc 5. Cho cả 2 và 5: tận cùng 0.</li>
      <li>Chia hết cho <b>3</b> (hoặc <b>9</b>): tổng các chữ số chia hết cho 3 (hoặc 9).</li>
      <li><b>Số nguyên tố</b>: số tự nhiên lớn hơn 1, chỉ có 2 ước là 1 và chính nó (2, 3, 5, 7, 11, 13…).</li>
      <li><b>Hợp số</b>: số tự nhiên lớn hơn 1 có nhiều hơn 2 ước. Số 0 và 1 không là số nguyên tố, không là hợp số.</li>
      <li>Phân tích ra thừa số nguyên tố: chia liên tiếp cho 2, 3, 5, 7… Ví dụ 60 = 2<sup>2</sup>·3·5.</li></ul>`,
  },
  {
    id: 2, name: 'Đảo Rừng Rậm', topic: 'gcdlcm', emoji: '🌴', color: '#2e9e5b', x: 560, y: 470, lvl: 5,
    enemies: [
      { name: 'Rắn Hổ Mang', emoji: '🐍', hp: 130, atk: 18 },
      { name: 'Hổ Vằn', emoji: '🐯', hp: 150, atk: 20 },
      { name: 'Thổ Dân Giáo Dài', emoji: '🗿', hp: 170, atk: 22 },
    ],
    boss: { name: 'Tộc Trưởng Ước Bội', emoji: '🦍', hp: 400, atk: 27 },
    theory: `<h4>Ước – Bội – ƯCLN – BCNN</h4>
      <ul><li>Nếu a ⋮ b thì a là <b>bội</b> của b, b là <b>ước</b> của a.</li>
      <li><b>ƯCLN</b>: phân tích ra thừa số nguyên tố, lấy các thừa số <b>chung</b> với số mũ <b>nhỏ nhất</b>.</li>
      <li><b>BCNN</b>: lấy các thừa số <b>chung và riêng</b> với số mũ <b>lớn nhất</b>.</li>
      <li>a·b = ƯCLN(a,b) · BCNN(a,b).</li>
      <li>Bài toán "chia đều nhiều nhất" ⇒ ƯCLN. Bài toán "gặp lại sớm nhất / ít nhất" ⇒ BCNN.</li></ul>`,
  },
  {
    id: 3, name: 'Đảo Băng Giá', topic: 'integers', emoji: '🧊', color: '#a5e4ff', x: 760, y: 260, lvl: 8,
    enemies: [
      { name: 'Chim Cánh Cụt Lính', emoji: '🐧', hp: 190, atk: 25 },
      { name: 'Hải Cẩu Băng', emoji: '🦭', hp: 215, atk: 27 },
      { name: 'Gấu Trắng', emoji: '🐻‍❄️', hp: 240, atk: 30 },
    ],
    boss: { name: 'Đô Đốc Âm Độ', emoji: '☃️', hp: 560, atk: 36 },
    theory: `<h4>Số nguyên</h4>
      <ul><li>Số nguyên gồm số nguyên âm, số 0 và số nguyên dương: …, −2, −1, 0, 1, 2, …</li>
      <li>Hai số <b>đối nhau</b> có tổng bằng 0 (số đối của 5 là −5).</li>
      <li>Cộng hai số cùng dấu: cộng phần số, giữ dấu. Khác dấu: lấy số lớn trừ số nhỏ (phần số), lấy dấu của số có phần số lớn hơn.</li>
      <li>a − b = a + (−b).</li>
      <li>Nhân/chia: <b>cùng dấu ⇒ dương</b>, <b>khác dấu ⇒ âm</b>.</li>
      <li>Trên trục số, số bên trái nhỏ hơn số bên phải.</li></ul>`,
  },
  {
    id: 4, name: 'Đảo Sa Mạc', topic: 'shapes', emoji: '🏜️', color: '#f4c95d', x: 960, y: 450, lvl: 11,
    enemies: [
      { name: 'Bọ Cạp Cát', emoji: '🦂', hp: 260, atk: 33 },
      { name: 'Lạc Đà Cướp', emoji: '🐫', hp: 290, atk: 35 },
      { name: 'Xác Ướp', emoji: '🧟', hp: 320, atk: 38 },
    ],
    boss: { name: 'Pharaoh Hình Học', emoji: '🔺', hp: 720, atk: 45 },
    theory: `<h4>Hình học trực quan</h4>
      <ul><li>Hình chữ nhật: C = 2·(a + b), S = a·b. Hình vuông: C = 4a, S = a·a.</li>
      <li>Hình thoi: S = (d₁·d₂) : 2. Hình bình hành: S = đáy · chiều cao.</li>
      <li>Hình thang cân: S = (đáy lớn + đáy nhỏ)·chiều cao : 2.</li>
      <li>Tam giác đều: 3 cạnh bằng nhau, 3 góc bằng 60°. Lục giác đều: 6 cạnh bằng nhau.</li>
      <li>Trục đối xứng: tam giác đều 3, hình vuông 4, lục giác đều 6, hình chữ nhật 2, hình thoi 2, hình tròn vô số.</li>
      <li>Tâm đối xứng: hình bình hành, hình chữ nhật, hình thoi, hình vuông, lục giác đều, hình tròn.</li></ul>`,
  },
  {
    id: 5, name: 'Đảo Núi Lửa', topic: 'fractions', emoji: '🌋', color: '#ff6b3d', x: 1120, y: 240, lvl: 14,
    enemies: [
      { name: 'Thằn Lằn Lửa', emoji: '🦎', hp: 340, atk: 42 },
      { name: 'Linh Hồn Dung Nham', emoji: '🔥', hp: 380, atk: 45 },
      { name: 'Khủng Long Đỏ', emoji: '🦖', hp: 420, atk: 48 },
    ],
    boss: { name: 'Hỏa Long Phân Số', emoji: '🐉', hp: 920, atk: 56 },
    theory: `<h4>Phân số</h4>
      <ul><li>Rút gọn: chia cả tử và mẫu cho ƯCLN của chúng ⇒ phân số tối giản.</li>
      <li>So sánh: quy đồng mẫu (dương) rồi so sánh tử.</li>
      <li>Cộng/trừ: quy đồng mẫu, rồi cộng/trừ tử, giữ mẫu chung.</li>
      <li>Nhân: tử·tử, mẫu·mẫu. Chia: nhân với phân số nghịch đảo.</li>
      <li>Tìm <span class="frac"><span>m</span><span>n</span></span> của số b: b · m/n. Tìm một số biết m/n của nó bằng a: a : m/n.</li>
      <li>Hỗn số: 7/3 = 2<span class="frac"><span>1</span><span>3</span></span> (7 : 3 = 2 dư 1).</li></ul>`,
  },
  {
    id: 6, name: 'Đảo Sương Mù', topic: 'decimals', emoji: '🌫️', color: '#b8b8d1', x: 1300, y: 460, lvl: 17,
    enemies: [
      { name: 'Hồn Ma Lạc Lối', emoji: '👻', hp: 450, atk: 52 },
      { name: 'Dơi Đêm', emoji: '🦇', hp: 490, atk: 55 },
      { name: 'Phù Thủy Biển', emoji: '🧙', hp: 530, atk: 58 },
    ],
    boss: { name: 'Bóng Ma Thập Phân', emoji: '💀', hp: 1150, atk: 66 },
    theory: `<h4>Số thập phân – Tỉ số phần trăm</h4>
      <ul><li>Cộng/trừ số thập phân: đặt thẳng hàng các dấu phẩy.</li>
      <li>Làm tròn: nhìn chữ số ngay bên phải hàng cần làm tròn. ≥ 5 thì cộng 1, &lt; 5 thì giữ nguyên.</li>
      <li>a% của b = b · a : 100.</li>
      <li>Tỉ số phần trăm của a và b = a : b · 100%.</li>
      <li>Giảm giá p%: giá mới = giá cũ · (100% − p%).</li></ul>`,
  },
  {
    id: 7, name: 'Thiên Đảo', topic: 'geometry', emoji: '☁️', color: '#fff3b0', x: 1450, y: 220, lvl: 20,
    enemies: [
      { name: 'Đại Bàng Vàng', emoji: '🦅', hp: 560, atk: 62 },
      { name: 'Hiệp Sĩ Mây', emoji: '🤺', hp: 610, atk: 65 },
      { name: 'Thiên Thần Đá', emoji: '🗽', hp: 660, atk: 68 },
    ],
    boss: { name: 'Thần Sấm Hình Học', emoji: '⚡', hp: 1400, atk: 78 },
    theory: `<h4>Điểm, Đường thẳng, Góc</h4>
      <ul><li>Qua 2 điểm phân biệt có <b>một và chỉ một</b> đường thẳng.</li>
      <li>n điểm (không có 3 điểm thẳng hàng) tạo được n·(n−1):2 đoạn thẳng.</li>
      <li>M nằm giữa A và B ⇒ AM + MB = AB. M là trung điểm AB ⇒ AM = MB = AB : 2.</li>
      <li>Góc nhọn &lt; 90°, góc vuông = 90°, 90° &lt; góc tù &lt; 180°, góc bẹt = 180°.</li>
      <li>Đồng hồ: mỗi "giờ" ứng với 30°.</li></ul>`,
  },
  {
    id: 8, name: 'Thương Cảng Dữ Liệu', topic: 'statistics', emoji: '⚓', color: '#4cc9f0', x: 1650, y: 470, lvl: 22,
    enemies: [
      { name: 'Thương Nhân Gian Xảo', emoji: '🧑‍💼', hp: 620, atk: 68 },
      { name: 'Vẹt Thống Kê', emoji: '🦜', hp: 680, atk: 71 },
      { name: 'Thủy Quái Xúc Xắc', emoji: '🎲', hp: 740, atk: 74 },
    ],
    boss: { name: 'Đô Đốc Xác Suất', emoji: '🦑', hp: 1650, atk: 85 },
    theory: `<h4>Thống kê – Xác suất thực nghiệm</h4>
      <ul><li><b>Số liệu</b> là dữ liệu dạng số (chiều cao, cân nặng…). Dữ liệu không phải số: tên, màu sắc…</li>
      <li>Thu thập dữ liệu bằng quan sát, phỏng vấn, kiểm đếm. Cần loại bỏ dữ liệu <b>không hợp lí</b>.</li>
      <li>Biểu diễn dữ liệu: bảng số liệu, biểu đồ tranh (mỗi biểu tượng ứng với một số lượng), biểu đồ cột, biểu đồ cột kép.</li>
      <li>Tung đồng xu có 2 kết quả (S, N). Gieo xúc xắc có 6 kết quả (1 → 6 chấm).</li>
      <li><b>Xác suất thực nghiệm</b> của sự kiện A = (số lần A xảy ra) : (tổng số lần thực hiện).</li></ul>`,
  },
  {
    id: 9, name: 'Pháo Đài Tối Thượng', topic: 'mixed', emoji: '🏯', color: '#c77dff', x: 1840, y: 250, lvl: 25,
    enemies: [
      { name: 'Hộ Vệ Bóng Đêm', emoji: '🥷', hp: 700, atk: 75 },
      { name: 'Rồng Đá', emoji: '🐲', hp: 780, atk: 80 },
      { name: 'Kỵ Sĩ Hắc Ám', emoji: '🧛', hp: 860, atk: 85 },
    ],
    boss: { name: 'Hoàng Đế Đại Số', emoji: '👑', hp: 2000, atk: 95 },
    theory: `<h4>Tổng ôn Toán 6</h4><p>Câu hỏi được trộn ngẫu nhiên từ tất cả các chủ đề. Hãy xem lại sổ tay của các đảo trước!</p>`,
  },
];

// Trái năng lực: passive (nội tại) + skill (kỹ năng chủ động, nạp bằng 3 câu đúng liên tiếp)
const FRUITS = {
  fire: {
    name: 'Trái Hỏa Diệm', emoji: '🔥', price: 150, color: '#ff5a36',
    passive: 'Sát thương +30%', skill: 'Hỏa Quyền: đòn đúng tiếp theo gây x3 sát thương',
  },
  ice: {
    name: 'Trái Băng Tuyết', emoji: '❄️', price: 250, color: '#62d2ff',
    passive: 'Thêm 10 giây suy nghĩ mỗi câu', skill: 'Đóng Băng: kẻ địch bị đóng băng, không thể đánh trả trong 2 lượt',
  },
  thunder: {
    name: 'Trái Lôi Điện', emoji: '⚡', price: 400, color: '#ffd23f',
    passive: 'Trả lời nhanh (dưới 8 giây) được +40% sát thương', skill: 'Tia Chớp Trí Tuệ: loại bỏ 2 đáp án sai',
  },
  light: {
    name: 'Trái Ánh Sáng', emoji: '✨', price: 600, color: '#fff27a',
    passive: 'Mỗi câu đúng hồi 5% máu', skill: 'Hào Quang: hồi 40% máu tối đa',
  },
  dark: {
    name: 'Trái Hắc Ám', emoji: '🌑', price: 900, color: '#8f5bd6',
    passive: '25% cơ hội chí mạng (x2 sát thương)', skill: 'Hố Đen: hút 25% máu hiện tại của kẻ địch',
  },
  dragon: {
    name: 'Trái Thần Long', emoji: '🐉', price: 1500, color: '#2ee6a8',
    passive: 'Sát thương +50%, máu tối đa +30%', skill: 'Long Hống: gây sát thương bằng 4 lần sức mạnh, xuyên mọi giáp',
  },
};
