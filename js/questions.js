// ===== Bộ sinh câu hỏi Toán 6 (sinh ngẫu nhiên, không bao giờ hết câu) =====
// Mỗi hàm trả về { q, choices[4], answer (index), explain }

const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => (a / gcd(a, b)) * b;
const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const fr = (a, b) => (b === 1 ? `${a}` : `<span class="frac"><span>${a}</span><span>${b}</span></span>`);
const frS = (a, b) => { const g = gcd(a, b); return fr(a / g, b / g); };
const neg = (n) => (n < 0 ? `(${n})` : `${n}`);
const dec = (x, d = 2) => {
  const s = (Math.round(x * 10 ** d) / 10 ** d).toString();
  return s.replace('.', ',');
};

// Tạo 4 lựa chọn: đáp án đúng + nhiễu (loại trùng, tự bổ sung nếu thiếu)
function build(q, correct, distractors, explain, filler) {
  const key = (v) => String(v);
  const set = new Map([[key(correct), correct]]);
  for (const d of distractors) {
    if (set.size >= 4) break;
    if (d === undefined || d === null || Number.isNaN(d)) continue;
    if (!set.has(key(d))) set.set(key(d), d);
  }
  let guard = 0;
  while (set.size < 4 && guard++ < 50) {
    const f = filler ? filler() : (typeof correct === 'number' ? correct + R(-10, 10) : correct + guard);
    if (!set.has(key(f))) set.set(key(f), f);
  }
  const choices = shuffle([...set.values()]);
  // Viết số thập phân kiểu Việt Nam (7.5 → 7,5); nhóm 3 chữ số (2.600.000) giữ nguyên
  const vn = (t) => String(t).replace(/(\d)\.(\d{1,2}|\d{4,})(?!\d)/g, '$1,$2');
  return { q, choices: choices.map(vn), answer: choices.findIndex((c) => key(c) === key(correct)), explain: vn(explain) };
}
const near = (n, spread = 10) => () => n + (R(0, 1) ? 1 : -1) * R(1, spread);

// ---------------- 1. SỐ TỰ NHIÊN ----------------
const natural = [
  (d) => {
    const a = R(2, 20 * d), b = R(2, 12), c = R(2, 12);
    const ans = a + b * c;
    return build(`Tính: ${a} + ${b} · ${c}`, ans, [(a + b) * c, a + b + c, a * b + c], 'Nhân chia trước, cộng trừ sau: ' + `${a} + ${b * c} = ${ans}`, near(ans));
  },
  (d) => {
    const a = R(2, 15), b = R(2, 15), c = R(2, 9);
    const ans = (a + b) * c;
    return build(`Tính: (${a} + ${b}) · ${c}`, ans, [a + b * c, a * c + b, (a + b) + c], `Trong ngoặc trước: ${a + b} · ${c} = ${ans}`, near(ans));
  },
  () => {
    const a = R(2, 5), n = R(2, a === 2 ? 6 : 4);
    const ans = a ** n;
    return build(`Giá trị của ${a}<sup>${n}</sup> là:`, ans, [a * n, a ** (n - 1), a + n, a ** (n + 1)], `${a}<sup>${n}</sup> là tích của ${n} thừa số ${a} = ${ans}`, near(ans));
  },
  () => {
    const a = pick([2, 3, 5, 7, 10]), m = R(2, 9), n = R(2, 9);
    const ans = `${a}<sup>${m + n}</sup>`;
    return build(`Viết gọn: ${a}<sup>${m}</sup> · ${a}<sup>${n}</sup> =`, ans,
      [`${a}<sup>${m * n}</sup>`, `${a * a}<sup>${m + n}</sup>`, `${a}<sup>${Math.abs(m - n) || 1}</sup>`, `${a * 2}<sup>${m * n}</sup>`],
      'Nhân hai lũy thừa cùng cơ số: giữ nguyên cơ số, CỘNG số mũ: a<sup>m</sup>·a<sup>n</sup> = a<sup>m+n</sup>');
  },
  () => {
    const a = pick([2, 3, 5]), n = R(2, 6), m = R(n + 1, n + 6);
    const ans = `${a}<sup>${m - n}</sup>`;
    return build(`Viết gọn: ${a}<sup>${m}</sup> : ${a}<sup>${n}</sup> =`, ans,
      [`${a}<sup>${m + n}</sup>`, `1<sup>${m - n}</sup>`, `${a}<sup>${Math.round(m / n) + 7}</sup>`],
      'Chia hai lũy thừa cùng cơ số: giữ nguyên cơ số, TRỪ số mũ: a<sup>m</sup>:a<sup>n</sup> = a<sup>m−n</sup>');
  },
  () => {
    const x = R(11, 99);
    const ans = 100 * x;
    return build(`Tính nhanh: 25 · ${x} · 4`, ans, [ans + 100, 29 * x, ans - 10], `25 · 4 = 100, nên kết quả = 100 · ${x} = ${ans}`, near(ans, 300));
  },
  (d) => {
    const x = R(5, 30 * d), a = R(3, 9), b = R(10, 60);
    const res = a * x + b;
    return build(`Tìm x biết: ${a}x + ${b} = ${res}`, x, [x + 1, x - 1, (res + b) / a | 0, res - b], `${a}x = ${res} − ${b} = ${res - b} ⇒ x = ${res - b} : ${a} = ${x}`, near(x, 5));
  },
  () => {
    const n = R(1000, 9999);
    const d = String(n).split('');
    const pos = R(0, 3);
    const names = ['nghìn', 'trăm', 'chục', 'đơn vị'];
    const ans = Number(d[pos]);
    return build(`Trong số ${n.toLocaleString('vi-VN')}, chữ số hàng ${names[pos]} là:`, ans, d.map(Number), `Số ${n} có: ${d[0]} nghìn, ${d[1]} trăm, ${d[2]} chục, ${d[3]} đơn vị.`, () => R(0, 9));
  },
  () => {
    const n = R(1, 30);
    const roman = toRoman(n);
    return build(`Số La Mã <b>${roman}</b> có giá trị là:`, n, [n + 1, n - 1, n + 5, n + 10], `${roman} = ${n}. Nhớ: I=1, V=5, X=10; chữ số nhỏ đứng trước chữ số lớn thì trừ đi.`, near(n, 4));
  },
];
function toRoman(n) {
  const map = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [v, r] of map) while (n >= v) { s += r; n -= v; }
  return s;
}

// ---------------- 2. CHIA HẾT – SỐ NGUYÊN TỐ ----------------
function numberWith(predicate, lo, hi) {
  for (let i = 0; i < 500; i++) { const n = R(lo, hi); if (predicate(n)) return n; }
  return lo;
}
const divisibility = [
  () => {
    const k = pick([2, 3, 5, 9]);
    const good = numberWith((n) => n % k === 0, 100, 9999);
    const bad = [1, 2, 3].map(() => numberWith((n) => n % k !== 0, 100, 9999));
    const tips = { 2: 'chữ số tận cùng là số chẵn (0,2,4,6,8)', 3: 'tổng các chữ số chia hết cho 3', 5: 'chữ số tận cùng là 0 hoặc 5', 9: 'tổng các chữ số chia hết cho 9' };
    return build(`Số nào sau đây chia hết cho ${k}?`, good, bad, `Dấu hiệu chia hết cho ${k}: ${tips[k]}. ${good} thỏa mãn.`);
  },
  () => {
    const good = numberWith((n) => n % 10 === 0, 100, 9999);
    const bad = [numberWith((n) => n % 5 === 0 && n % 2, 100, 9999), numberWith((n) => n % 2 === 0 && n % 5, 100, 9999), numberWith((n) => n % 2 && n % 5, 100, 9999)];
    return build('Số nào chia hết cho cả 2 và 5?', good, bad, `Chia hết cho cả 2 và 5 ⇔ chữ số tận cùng là 0. Đáp án: ${good}.`);
  },
  () => {
    const p = numberWith(isPrime, 11, 97);
    const bad = [1, 2, 3].map(() => numberWith((n) => !isPrime(n) && n % 2 === 1, 9, 99));
    return build('Số nào sau đây là <b>số nguyên tố</b>?', p, bad, `Số nguyên tố chỉ có 2 ước là 1 và chính nó. ${p} là số nguyên tố; các số còn lại là hợp số.`);
  },
  () => {
    const c = numberWith((n) => !isPrime(n), 20, 99);
    const bad = [1, 2, 3].map(() => numberWith(isPrime, 11, 97));
    return build('Số nào sau đây là <b>hợp số</b>?', c, bad, `${c} có nhiều hơn 2 ước nên là hợp số.`);
  },
  () => {
    const a = R(1, 4), b = R(0, 2), c = R(0, 2);
    const n = 2 ** a * 3 ** b * 5 ** c;
    const fmt = (x, y, z) => [x && `2${x > 1 ? `<sup>${x}</sup>` : ''}`, y && `3${y > 1 ? `<sup>${y}</sup>` : ''}`, z && `5${z > 1 ? `<sup>${z}</sup>` : ''}`].filter(Boolean).join(' · ');
    const ans = fmt(a, b, c);
    return build(`Phân tích ${n} ra thừa số nguyên tố:`, ans,
      [fmt(a + 1, b, c), fmt(a, b + 1, c), fmt(Math.max(a - 1, 1), b, c + 1), fmt(a, c, b + 1)],
      `${n} = ${ans}. Chia liên tiếp cho các số nguyên tố 2, 3, 5,… đến khi thương bằng 1.`);
  },
  () => {
    const k = pick([3, 9]);
    const a = R(1, 9), c = R(0, 9);
    const s = a + c;
    const digits = [];
    for (let x = 0; x <= 9; x++) if ((s + x) % k === 0) digits.push(x);
    const ans = digits[0];
    const bad = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => !digits.includes(x));
    return build(`Tìm chữ số * nhỏ nhất để số <b>${a}*${c}</b> chia hết cho ${k}.`, ans, shuffle(bad), `Tổng chữ số: ${a} + * + ${c} = ${s} + * phải chia hết cho ${k} ⇒ * nhỏ nhất là ${ans}.`);
  },
  () => {
    const n = pick([12, 18, 20, 24, 28, 30, 36, 40, 45, 48]);
    const divs = []; for (let i = 1; i <= n; i++) if (n % i === 0) divs.push(i);
    const ans = divs.length;
    return build(`Số ${n} có bao nhiêu ước?`, ans, [ans - 1, ans + 1, ans + 2, ans - 2], `Ư(${n}) = {${divs.join('; ')}} ⇒ có ${ans} ước.`);
  },
];

// ---------------- 3. ƯCLN – BCNN ----------------
function coprimePair(max = 9) {
  let x, y; do { x = R(2, max); y = R(2, max); } while (x === y || gcd(x, y) !== 1);
  return [x, y];
}
const gcdlcm = [
  () => {
    const g = R(2, 12), [x, y] = coprimePair(); const a = g * x, b = g * y;
    return build(`ƯCLN(${a}, ${b}) = ?`, g, [g * 2, lcm(a, b), Math.min(a, b), g === 2 ? 1 : g / 2 | 0 || 1], `${a} = ${g}·${x}, ${b} = ${g}·${y} và ${x}, ${y} nguyên tố cùng nhau ⇒ ƯCLN = ${g}.`, near(g, 5));
  },
  () => {
    const g = R(2, 6), [x, y] = coprimePair(7); const a = g * x, b = g * y; const L = lcm(a, b);
    return build(`BCNN(${a}, ${b}) = ?`, L, [a * b, g, L * 2, L / 2], `BCNN = ${a} · ${b} : ƯCLN(${a}, ${b}) = ${a * b} : ${g} = ${L}.`, near(L, 12));
  },
  () => {
    const g = R(3, 12), [x, y] = coprimePair(8); const a = g * x, b = g * y;
    return build(`Có ${a} quả cam và ${b} quả táo. Chia đều vào các giỏ sao cho mỗi loại trong các giỏ bằng nhau. Chia được <b>nhiều nhất</b> bao nhiêu giỏ?`, g, [lcm(a, b), g * 2, a + b], `Số giỏ nhiều nhất = ƯCLN(${a}, ${b}) = ${g}.`, near(g, 5));
  },
  () => {
    const a = pick([4, 6, 8, 10, 12, 15]), b = pick([6, 9, 10, 14, 18, 20].filter((v) => v !== a));
    const L = lcm(a, b);
    return build(`Hai chiếc thuyền cùng rời cảng. Thuyền thứ nhất cứ ${a} ngày quay về, thuyền thứ hai cứ ${b} ngày quay về. Sau <b>ít nhất</b> bao nhiêu ngày hai thuyền lại cùng về cảng?`, L, [a * b, gcd(a, b), a + b, L * 2], `Số ngày cần tìm = BCNN(${a}, ${b}) = ${L}.`, near(L, 12));
  },
  () => {
    const [x, y] = coprimePair(15);
    return build(`ƯCLN(${x}, ${y}) = ?`, 1, [x, y, x * y], `${x} và ${y} không có ước chung nào khác 1 ⇒ chúng nguyên tố cùng nhau, ƯCLN = 1.`, () => R(2, 9));
  },
  () => {
    const n = pick([6, 8, 9, 12, 15]); const k = R(3, 6);
    const ans = n * k;
    return build(`Số nào là <b>bội</b> của ${n}?`, ans, [n * k + 1, n * k - 2, n * k + 3], `${ans} = ${n} · ${k} nên là bội của ${n}.`);
  },
  () => {
    const n = pick([24, 30, 36, 40, 42, 48, 60]);
    const divs = []; for (let i = 2; i < n; i++) if (n % i === 0) divs.push(i);
    const ans = pick(divs);
    const bad = shuffle([7, 9, 11, 13, 14, 16, 18, 25, 27].filter((v) => n % v !== 0));
    return build(`Số nào là <b>ước</b> của ${n}?`, ans, bad, `${n} : ${ans} = ${n / ans} nên ${ans} là ước của ${n}.`);
  },
];

// ---------------- 4. SỐ NGUYÊN ----------------
const integers = [
  (d) => {
    const a = R(-30 * d, 30 * d), b = R(-30 * d, 30 * d);
    const ans = a + b;
    return build(`Tính: ${neg(a)} + ${neg(b)}`, ans, [a - b, -ans, Math.abs(a) + Math.abs(b)], `Cộng hai số nguyên: ${neg(a)} + ${neg(b)} = ${ans}.`, near(ans));
  },
  (d) => {
    const a = R(-30 * d, 30 * d), b = R(-30 * d, 30 * d);
    const ans = a - b;
    return build(`Tính: ${neg(a)} − ${neg(b)}`, ans, [a + b, -ans, b - a + 2], `Trừ là cộng với số đối: ${neg(a)} + ${neg(-b)} = ${ans}.`, near(ans));
  },
  () => {
    const a = R(-12, 12) || -3, b = R(-12, 12) || 4;
    const ans = a * b;
    return build(`Tính: ${neg(a)} · ${neg(b)}`, ans, [-ans, a + b, ans + a], `Nhân hai số cùng dấu ⇒ dương, khác dấu ⇒ âm. Kết quả: ${ans}.`, near(ans));
  },
  () => {
    const b = pick([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]), q = R(-12, 12) || 5;
    const a = b * q;
    return build(`Tính: ${neg(a)} : ${neg(b)}`, q, [-q, q + 1, a + b], `${neg(a)} : ${neg(b)} = ${q} (cùng dấu ⇒ dương, khác dấu ⇒ âm).`, near(q, 4));
  },
  () => {
    const t = R(-15, 5), up = R(3, 15);
    const ans = t + up;
    return build(`Nhiệt độ buổi sáng trên đảo băng là ${t}°C, buổi trưa tăng thêm ${up}°C. Nhiệt độ buổi trưa là:`, `${ans}°C`, [`${t - up}°C`, `${-ans}°C`, `${ans + 2}°C`], `${neg(t)} + ${up} = ${ans}°C.`, () => `${ans + R(-6, 6)}°C`);
  },
  () => {
    const nums = shuffle([R(-50, -1), R(-50, -1), R(0, 40), R(-9, 9)]);
    const ans = Math.min(...nums);
    return build(`Số nhỏ nhất trong các số ${nums.join('; ')} là:`, ans, nums, `Trên trục số, số nằm bên trái nhất là số nhỏ nhất. Số âm có giá trị tuyệt đối càng lớn thì càng nhỏ ⇒ ${ans}.`);
  },
  () => {
    const a = R(-40, 40) || 7;
    return build(`Số đối của ${a} là:`, -a, [a, Math.abs(a) + 1, -a + 1], `Hai số đối nhau có tổng bằng 0 ⇒ số đối của ${a} là ${-a}.`);
  },
  () => {
    const depth = R(10, 60), up = R(5, 40);
    const ans = -depth + up;
    return build(`Một tàu ngầm đang ở độ cao −${depth} m (dưới mực nước biển), sau đó nổi lên ${up} m. Độ cao mới của tàu là:`, `${ans} m`, [`${-depth - up} m`, `${depth + up} m`, `${depth - up} m`], `−${depth} + ${up} = ${ans} (m).`, () => `${ans + R(-9, 9)} m`);
  },
  () => {
    const a = R(-9, 9), b = R(2, 9), c = R(-9, 9);
    const ans = a * b + c;
    return build(`Tính: ${neg(a)} · ${b} + ${neg(c)}`, ans, [a * (b + c), a + b * c, -ans], `Nhân trước: ${neg(a)}·${b} = ${a * b}; rồi ${a * b} + ${neg(c)} = ${ans}.`, near(ans));
  },
];

// ---------------- 5. HÌNH HỌC TRỰC QUAN ----------------
const shapes = [
  () => {
    const a = R(3, 25), b = R(2, a - 1 || 2);
    return build(`Hình chữ nhật có chiều dài ${a} m, chiều rộng ${b} m. <b>Chu vi</b> là:`, `${2 * (a + b)} m`, [`${a * b} m`, `${a + b} m`, `${2 * a + b} m`], `C = 2·(dài + rộng) = 2·(${a} + ${b}) = ${2 * (a + b)} m.`, () => `${2 * (a + b) + R(-8, 8) || 1} m`);
  },
  () => {
    const a = R(3, 25), b = R(2, 20);
    return build(`Hình chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm. <b>Diện tích</b> là:`, `${a * b} cm²`, [`${2 * (a + b)} cm²`, `${a + b} cm²`, `${a * b * 2} cm²`], `S = dài · rộng = ${a} · ${b} = ${a * b} cm².`, () => `${a * b + R(-12, 12)} cm²`);
  },
  () => {
    const a = R(2, 20);
    return build(`Hình vuông có cạnh ${a} cm. Diện tích là:`, `${a * a} cm²`, [`${4 * a} cm²`, `${2 * a} cm²`, `${a * a + a} cm²`], `S = cạnh · cạnh = ${a}·${a} = ${a * a} cm².`, () => `${a * a + R(-9, 9)} cm²`);
  },
  () => {
    const d1 = R(2, 12) * 2, d2 = R(2, 15);
    const ans = (d1 * d2) / 2;
    return build(`Hình thoi có hai đường chéo dài ${d1} cm và ${d2} cm. Diện tích là:`, `${ans} cm²`, [`${d1 * d2} cm²`, `${d1 + d2} cm²`, `${2 * (d1 + d2)} cm²`], `S hình thoi = (d₁ · d₂) : 2 = ${d1}·${d2}:2 = ${ans} cm².`, () => `${ans + R(-10, 10)} cm²`);
  },
  () => {
    const a = R(4, 20), h = R(2, 12);
    return build(`Hình bình hành có cạnh đáy ${a} cm, chiều cao tương ứng ${h} cm. Diện tích là:`, `${a * h} cm²`, [`${(a * h) / 2} cm²`, `${2 * (a + h)} cm²`, `${a + h} cm²`], `S hình bình hành = đáy · chiều cao = ${a}·${h} = ${a * h} cm².`, () => `${a * h + R(-10, 10)} cm²`);
  },
  () => {
    const a = R(6, 20), b = R(2, a - 2), h = R(2, 10) * 2;
    const ans = ((a + b) * h) / 2;
    return build(`Hình thang cân có hai đáy ${a} cm và ${b} cm, chiều cao ${h} cm. Diện tích là:`, `${ans} cm²`, [`${(a + b) * h} cm²`, `${a * b} cm²`, `${a + b + h} cm²`], `S hình thang = (đáy lớn + đáy nhỏ) · cao : 2 = (${a}+${b})·${h}:2 = ${ans} cm².`, () => `${ans + R(-10, 10)} cm²`);
  },
  () => {
    const a = R(2, 15);
    return build(`Lục giác đều có cạnh ${a} cm. Chu vi là:`, `${6 * a} cm`, [`${4 * a} cm`, `${3 * a} cm`, `${5 * a} cm`], `Lục giác đều có 6 cạnh bằng nhau ⇒ C = 6·${a} = ${6 * a} cm.`, () => `${6 * a + R(-6, 6)} cm`);
  },
  () => {
    const items = [
      ['Tam giác đều', 3], ['Hình vuông', 4], ['Lục giác đều', 6], ['Hình chữ nhật (không vuông)', 2], ['Hình thoi (không vuông)', 2], ['Hình tròn', 'vô số'],
    ];
    const [name, k] = pick(items);
    return build(`${name} có bao nhiêu <b>trục đối xứng</b>?`, k, [1, 2, 3, 4, 6, 'vô số', 0].filter((v) => v !== k).slice(0, 5).sort(() => Math.random() - 0.5), `${name} có ${k} trục đối xứng.`);
  },
  () => {
    const yes = pick(['Hình bình hành', 'Hình chữ nhật', 'Hình thoi', 'Lục giác đều', 'Hình vuông']);
    return build('Hình nào sau đây có <b>tâm đối xứng</b>?', yes, ['Tam giác đều', 'Hình thang cân', 'Chữ cái A', 'Ngũ giác đều'], `${yes} có tâm đối xứng là giao điểm hai đường chéo. Tam giác đều, hình thang cân không có tâm đối xứng.`);
  },
];

// ---------------- 6. PHÂN SỐ ----------------
const fractions = [
  () => {
    let a, b; do { a = R(1, 9); b = R(a + 1, 12); } while (gcd(a, b) !== 1);
    const k = R(2, 9);
    return build(`Rút gọn phân số ${fr(a * k, b * k)} về tối giản:`, fr(a, b), [fr(a * k, b), fr(a, b * k), fr(b, a), fr(a + 1, b)], `Chia cả tử và mẫu cho ƯCLN = ${k}: ${fr(a * k, b * k)} = ${fr(a, b)}.`);
  },
  () => {
    const b = R(3, 15), a = R(1, b - 1), c = R(1, b - 1);
    return build(`Tính: ${fr(a, b)} + ${fr(c, b)}`, frS(a + c, b), [fr(a + c, 2 * b), frS(a * c, b), frS(Math.abs(a - c) || 1, b), fr(a + c + 1, b)], `Cùng mẫu: cộng tử, giữ mẫu: ${fr(a + c, b)}${gcd(a + c, b) > 1 ? ' = ' + frS(a + c, b) : ''}.`);
  },
  () => {
    const b = R(2, 6), d = pick([2, 3, 4, 5, 6].filter((v) => v !== b)), a = R(1, b), c = R(1, d);
    const num = a * d + c * b, den = b * d;
    return build(`Tính: ${fr(a, b)} + ${fr(c, d)}`, frS(num, den), [fr(a + c, b + d), frS(a * c, den), frS(num + 1, den), frS(num, den + d)], `Quy đồng mẫu ${den}: ${fr(a * d, den)} + ${fr(c * b, den)} = ${fr(num, den)}${gcd(num, den) > 1 ? ' = ' + frS(num, den) : ''}.`);
  },
  () => {
    const a = R(1, 9), b = R(2, 9), c = R(1, 9), d = R(2, 9);
    return build(`Tính: ${fr(a, b)} · ${fr(c, d)}`, frS(a * c, b * d), [frS(a * d, b * c), fr(a + c, b + d), frS(a * c + 1, b * d), frS(a * c, b + d)], `Nhân tử với tử, mẫu với mẫu: ${fr(a * c, b * d)}${gcd(a * c, b * d) > 1 ? ' = ' + frS(a * c, b * d) : ''}.`);
  },
  () => {
    const a = R(1, 9), b = R(2, 9), c = R(1, 9), d = R(2, 9);
    return build(`Tính: ${fr(a, b)} : ${fr(c, d)}`, frS(a * d, b * c), [frS(a * c, b * d), frS(b * c, a * d), fr(a + d, b + c)], `Chia cho một phân số = nhân với phân số nghịch đảo: ${fr(a, b)} · ${fr(d, c)} = ${frS(a * d, b * c)}.`, () => frS(R(1, 30), R(2, 30)));
  },
  () => {
    const b = pick([2, 3, 4, 5, 6, 8, 10]), a = R(1, b - 1), N = b * R(2, 15);
    const ans = (N / b) * a;
    return build(`${fr(a, b)} của ${N} là:`, ans, [N / b, N * a, ans + a, N - ans], `${fr(a, b)} của ${N} = ${N} · ${fr(a, b)} = ${ans}.`, near(ans));
  },
  () => {
    const b = pick([2, 3, 4, 5, 6, 8]), a = R(1, b - 1), X = b * R(2, 12);
    const part = (X / b) * a;
    return build(`Hải tặc đã tiêu ${fr(a, b)} số vàng, tức là ${part} đồng. Ban đầu có bao nhiêu đồng vàng?`, X, [part * a, X + b, part + b, (part * b) / (a + 1) | 0], `Số vàng = ${part} : ${fr(a, b)} = ${part} · ${fr(b, a)} = ${X}.`, near(X));
  },
  () => {
    const fs = []; const used = new Set();
    while (fs.length < 4) { const b = R(2, 12), a = R(1, b - 1); const v = a / b; if (gcd(a, b) === 1 && !used.has(v.toFixed(5))) { used.add(v.toFixed(5)); fs.push([a, b]); } }
    const best = fs.reduce((m, f) => (f[0] / f[1] > m[0] / m[1] ? f : m));
    return build('Phân số nào <b>lớn nhất</b>?', fr(...best), fs.map((f) => fr(...f)), `Quy đồng mẫu rồi so sánh tử (hoặc so sánh giá trị): ${fr(...best)} ≈ ${dec(best[0] / best[1], 3)} là lớn nhất.`);
  },
  () => {
    const b = R(2, 9), q = R(1, 5); let r; do { r = R(1, b - 1); } while (gcd(r, b) !== 1);
    const a = q * b + r;
    const mixed = `${q}${fr(r, b)}`;
    return build(`Viết phân số ${fr(a, b)} dưới dạng hỗn số:`, mixed, [`${q + 1}${fr(r, b)}`, `${q}${fr(b - r, b)}`, `${r}${fr(q, b)}`], `${a} : ${b} = ${q} dư ${r} ⇒ ${fr(a, b)} = ${mixed}.`);
  },
];

// ---------------- 7. SỐ THẬP PHÂN & PHẦN TRĂM ----------------
const decimals = [
  () => {
    const a = R(10, 999) / 10, b = R(10, 999) / 100;
    const ans = a + b;
    return build(`Tính: ${dec(a)} + ${dec(b)}`, dec(ans), [dec(ans + 1), dec(ans - 0.1), dec(a + b * 10)], `Đặt thẳng hàng dấu phẩy rồi cộng: ${dec(ans)}.`, () => dec(ans + R(-20, 20) / 10));
  },
  () => {
    const a = R(100, 999) / 10, b = R(10, 500) / 100;
    const ans = a - b;
    return build(`Tính: ${dec(a)} − ${dec(b)}`, dec(ans), [dec(ans + 0.1), dec(a - b * 10), dec(ans - 1)], `Đặt thẳng hàng dấu phẩy rồi trừ: ${dec(ans)}.`, () => dec(ans + R(-20, 20) / 10));
  },
  () => {
    const a = R(11, 99) / 10, b = R(2, 9);
    const ans = a * b;
    return build(`Tính: ${dec(a)} · ${b}`, dec(ans), [dec(ans * 10), dec(ans / 10), dec(ans + b)], `${dec(a)} · ${b} = ${dec(ans)}.`, () => dec(ans + R(-20, 20) / 10));
  },
  () => {
    const x = R(1000, 99999) / 1000;
    const place = pick([[1, 'phần mười'], [2, 'phần trăm']]);
    const ans = Math.round(x * 10 ** place[0]) / 10 ** place[0];
    return build(`Làm tròn ${dec(x, 3)} đến hàng <b>${place[1]}</b>:`, dec(ans, place[0]), [dec(Math.floor(x * 10 ** place[0]) / 10 ** place[0] + (ans > x ? -1 : 1) / 10 ** place[0], place[0]), dec(Math.round(x), 0), dec(x, 3 - (place[0] === 1 ? 0 : 0) )].filter((v) => v !== dec(x, 3)), `Xét chữ số ngay sau hàng ${place[1]}: ≥ 5 thì làm tròn lên, < 5 thì giữ nguyên ⇒ ${dec(ans, place[0])}.`, () => dec(ans + R(-3, 3) / 10 ** place[0], place[0]));
  },
  () => {
    const p = pick([10, 20, 25, 30, 40, 50, 75, 5, 15]), N = pick([20, 40, 60, 80, 100, 120, 200, 240, 400, 500]);
    const ans = (p * N) / 100;
    return build(`${p}% của ${N} là:`, dec(ans), [dec(ans * 10), dec(N - ans), dec(p + N), dec(ans / 10)], `${p}% của ${N} = ${N} · ${p} : 100 = ${dec(ans)}.`, () => dec(ans + R(1, 20)));
  },
  () => {
    const b = pick([20, 25, 40, 50, 80, 200]), p = pick([10, 20, 25, 40, 50, 60, 75]);
    const a = (b * p) / 100;
    if (!Number.isInteger(a)) return decimals[4]();
    return build(`Tỉ số phần trăm của ${a} và ${b} là:`, `${p}%`, [`${p / 10}%`, `${p * 2}%`, `${100 - p}%`], `${a} : ${b} · 100% = ${p}%.`, () => `${R(1, 99)}%`);
  },
  () => {
    const price = pick([100, 200, 250, 400, 500, 800]) * 1000, p = pick([10, 20, 25, 30, 50]);
    const ans = (price * (100 - p)) / 100;
    const f = (v) => v.toLocaleString('vi-VN') + 'đ';
    return build(`Một thanh kiếm giá ${f(price)}, được giảm giá ${p}%. Giá sau khi giảm là:`, f(ans), [f((price * p) / 100), f(price - p * 1000), f(price + (price * p) / 100)], `Giá mới = ${f(price)} · (100% − ${p}%) = ${f(ans)}.`, () => f(ans + R(-5, 5) * 1000));
  },
  () => {
    const nums = shuffle([R(100, 999) / 100, R(100, 999) / 100, R(10, 99) / 10, R(1000, 9999) / 1000]);
    const ans = Math.max(...nums);
    return build(`Số thập phân lớn nhất là:`, dec(ans, 3), nums.map((n) => dec(n, 3)), `So sánh phần nguyên trước, rồi lần lượt hàng phần mười, phần trăm… ⇒ ${dec(ans, 3)}.`);
  },
  () => {
    const b = pick([2, 4, 5, 8, 10, 20, 25]), a = R(1, b - 1);
    const ans = a / b;
    return build(`Viết ${fr(a, b)} dưới dạng số thập phân:`, dec(ans, 3), [dec(ans * 10, 3), dec(b / a, 3), dec(ans + 0.1, 3)], `${a} : ${b} = ${dec(ans, 3)}.`, () => dec(ans + R(1, 9) / 100, 3));
  },
];

// ---------------- 8. HÌNH HỌC PHẲNG: ĐIỂM, ĐƯỜNG THẲNG, GÓC ----------------
const geometry = [
  () => {
    const n = R(3, 10);
    const ans = (n * (n - 1)) / 2;
    return build(`Cho ${n} điểm, không có 3 điểm nào thẳng hàng. Vẽ được bao nhiêu đoạn thẳng nối 2 trong ${n} điểm đó?`, ans, [n * (n - 1), n, n * 2, ans + 1], `Số đoạn thẳng = n·(n−1) : 2 = ${n}·${n - 1} : 2 = ${ans}.`, near(ans, 5));
  },
  () => {
    const ab = R(2, 20) * 2;
    return build(`Đoạn thẳng AB dài ${ab} cm, M là <b>trung điểm</b> của AB. Độ dài AM là:`, `${ab / 2} cm`, [`${ab} cm`, `${ab * 2} cm`, `${ab / 2 + 1} cm`], `Trung điểm chia đoạn thẳng thành 2 phần bằng nhau: AM = ${ab} : 2 = ${ab / 2} cm.`, () => `${R(1, 40)} cm`);
  },
  () => {
    const am = R(2, 15), mb = R(2, 15);
    return build(`Điểm M nằm giữa A và B. Biết AM = ${am} cm, MB = ${mb} cm. Độ dài AB là:`, `${am + mb} cm`, [`${Math.abs(am - mb) || 1} cm`, `${am * mb} cm`, `${am + mb + 2} cm`], `M nằm giữa A và B ⇒ AB = AM + MB = ${am} + ${mb} = ${am + mb} cm.`, () => `${R(1, 40)} cm`);
  },
  () => {
    const t = pick([['nhọn', () => R(1, 89)], ['vuông', () => 90], ['tù', () => R(91, 179)], ['bẹt', () => 180]]);
    const deg = t[1]();
    return build(`Góc có số đo ${deg}° là góc gì?`, `Góc ${t[0]}`, ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'], `Góc nhọn: < 90°; góc vuông: = 90°; góc tù: từ 90° đến 180°; góc bẹt: = 180°.`);
  },
  () => {
    const h = R(1, 6);
    const ans = h * 30;
    return build(`Lúc ${h} giờ đúng, góc nhỏ tạo bởi kim giờ và kim phút của đồng hồ là:`, `${ans}°`, [`${h * 15}°`, `${ans + 30}°`, `${360 - ans}°`, `${h * 60}°`], `Mỗi khoảng giờ trên mặt đồng hồ ứng với 360° : 12 = 30° ⇒ ${h} · 30° = ${ans}°.`);
  },
  () => {
    const n = R(3, 7);
    const ans = n * (n - 1) / 2;
    return build(`Có ${n} tia chung gốc O (không có 2 tia nào trùng nhau). Có bao nhiêu góc đỉnh O được tạo thành?`, ans, [n, n * (n - 1), ans + 2], `Mỗi cặp tia tạo một góc: n·(n−1):2 = ${ans} góc.`, near(ans, 4));
  },
  () => {
    const q = pick([
      ['Qua hai điểm phân biệt có bao nhiêu đường thẳng?', 'Đúng 1', ['Vô số', '2', 'Không có'], 'Có một và chỉ một đường thẳng đi qua hai điểm phân biệt.'],
      ['Hai đường thẳng phân biệt có thể có nhiều nhất bao nhiêu điểm chung?', '1', ['2', 'Vô số', '0'], 'Hai đường thẳng phân biệt hoặc song song (0 điểm chung), hoặc cắt nhau (1 điểm chung).'],
      ['Tia Ox và tia Oy chung gốc, tạo thành đường thẳng xy. Hai tia đó gọi là:', 'Hai tia đối nhau', ['Hai tia trùng nhau', 'Hai tia song song', 'Hai đoạn thẳng'], 'Hai tia chung gốc tạo thành một đường thẳng là hai tia đối nhau.'],
      ['Đoạn thẳng AB là hình gồm:', 'Điểm A, điểm B và tất cả các điểm nằm giữa A và B', ['Chỉ hai điểm A và B', 'Mọi điểm nằm ngoài A và B', 'Đường thẳng đi qua A và B'], 'Định nghĩa đoạn thẳng AB.'],
    ]);
    return build(q[0], q[1], q[2], q[3]);
  },
];

// =====================================================================
//            BỔ SUNG: NHIỀU DẠNG CÂU HỎI HƠN CHO MỖI CHỦ ĐỀ
// =====================================================================
const factQ = (bank) => () => { const f = pick(bank); return build(f[0], f[1], f[2], f[3]); };
const table = (head, rows) => `<table class="qtable"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- Số tự nhiên (thêm) ----------
natural.push(
  () => {
    const a = R(0, 20), b = R(a + 3, a + 25);
    const ans = b - a;
    return build(`Cho tập hợp A = {x ∈ ℕ | ${a} ≤ x &lt; ${b}}. Tập A có bao nhiêu phần tử?`, ans, [ans + 1, ans - 1, b + a], `A gồm các số từ ${a} đến ${b - 1}: có ${b - 1} − ${a} + 1 = ${ans} phần tử.`, near(ans, 4));
  },
  () => {
    const b = R(3, 12), q = R(5, 40), r = R(1, b - 1);
    const a = b * q + r;
    return build(`Số dư khi chia ${a} cho ${b} là:`, r, [q, r + 1, b - r, 0], `${a} = ${b} · ${q} + ${r} ⇒ thương ${q}, số dư ${r} (số dư luôn nhỏ hơn số chia).`, () => R(0, b - 1));
  },
  () => {
    const n = R(5, 40);
    const ans = (n * (n + 1)) / 2;
    return build(`Tính tổng: 1 + 2 + 3 + … + ${n}`, ans, [n * n, n * (n + 1), ans + n, ans - 1], `Tổng = (số đầu + số cuối) · số số hạng : 2 = (1 + ${n}) · ${n} : 2 = ${ans}.`, near(ans, 20));
  },
  () => {
    const k = pick([2, 3, 4, 5]), a = R(1, 9), cnt = R(8, 30), b = a + k * (cnt - 1);
    return build(`Dãy số ${a}; ${a + k}; ${a + 2 * k}; …; ${b} có bao nhiêu số hạng?`, cnt, [cnt - 1, cnt + 1, b - a, (b - a) / k + 2], `Số số hạng = (số cuối − số đầu) : khoảng cách + 1 = (${b} − ${a}) : ${k} + 1 = ${cnt}.`, near(cnt, 4));
  },
  () => {
    const a = R(12, 99), b = R(11, 89), c = 100 - b;
    const ans = a * 100;
    return build(`Tính nhanh: ${a} · ${b} + ${a} · ${c}`, ans, [a * b + c, ans + a, a * (b - c) + 100], `Tính chất phân phối: ${a} · (${b} + ${c}) = ${a} · 100 = ${ans}.`, near(ans, 200));
  },
  () => {
    const a = pick([2, 3, 5]), n = R(2, a === 2 ? 7 : 4);
    return build(`Tìm số tự nhiên x biết: ${a}<sup>x</sup> = ${a ** n}`, n, [n + 1, n - 1, a ** n / a, n * 2], `${a ** n} = ${a}<sup>${n}</sup> ⇒ x = ${n}.`, () => R(1, 9));
  },
  () => {
    const n = R(2, 15);
    return build(`Tìm số tự nhiên x biết: x<sup>2</sup> = ${n * n}`, n, [n * 2, n + 1, n - 1, (n * n) / 2 | 0], `${n}<sup>2</sup> = ${n}·${n} = ${n * n} ⇒ x = ${n}.`, near(n, 4));
  },
  () => {
    const a = R(2, 20), b = R(2, 5), c = R(2, 9);
    const ans = a + b * b * c;
    return build(`Tính: ${a} + ${b}<sup>2</sup> · ${c}`, ans, [(a + b * b) * c, a + 2 * b * c, a + b * c * c], `Lũy thừa trước: ${b}<sup>2</sup> = ${b * b}; rồi nhân: ${b * b}·${c} = ${b * b * c}; cuối cùng cộng: ${ans}.`, near(ans));
  },
  () => {
    const a = R(2, 9), b = R(2, 9), c = R(2, 6), d = R(1, 20);
    const ans = 2 * (a * b + c) - d;
    return build(`Tính: 2 · [${a} · ${b} + ${c}] − ${d}`, ans, [2 * a * b + c - d, ans + d, 2 * (a * b + c - d)], `Trong ngoặc vuông: ${a * b} + ${c} = ${a * b + c}; nhân 2: ${2 * (a * b + c)}; trừ ${d}: ${ans}.`, near(ans));
  },
  factQ([
    ['Số tự nhiên nhỏ nhất là:', '0', ['1', '−1', 'Không có'], 'Tập ℕ = {0; 1; 2; 3; …} nên số tự nhiên nhỏ nhất là 0.'],
    ['Số tự nhiên lớn nhất có 3 chữ số khác nhau là:', '987', ['999', '998', '978'], 'Chọn chữ số lớn nhất cho hàng trăm (9), rồi 8, rồi 7 ⇒ 987.'],
    ['Số tự nhiên nhỏ nhất có 4 chữ số khác nhau là:', '1023', ['1000', '1234', '1012'], 'Hàng nghìn phải khác 0 ⇒ 1; các chữ số tiếp theo nhỏ nhất và khác nhau: 0, 2, 3 ⇒ 1023.'],
    ['Số liền sau của số 1 999 là:', '2 000', ['1 998', '2 999', '1 000'], 'Số liền sau = số đó + 1 = 2 000.'],
    ['Kí hiệu ℕ* là tập hợp:', 'Các số tự nhiên khác 0', ['Các số tự nhiên', 'Các số chẵn', 'Các số nguyên'], 'ℕ* = {1; 2; 3; …}.'],
    ['Số La Mã XIV có giá trị là:', '14', ['16', '9', '15'], 'XIV = X + IV = 10 + 4 = 14.'],
    ['a<sup>0</sup> (với a ≠ 0) bằng:', '1', ['0', 'a', 'Không xác định'], 'Quy ước: a<sup>0</sup> = 1 với a ≠ 0.'],
  ]),
);

// ---------- Chia hết – Số nguyên tố (thêm) ----------
divisibility.push(
  () => {
    const k = pick([3, 4, 5, 6, 7]);
    const a = k * R(3, 20), b = k * R(3, 20), c = R(1, 50);
    const okSum = c % k === 0;
    const ans = okSum ? 'Có' : 'Không';
    return build(`Tổng ${a} + ${b} + ${c} có chia hết cho ${k} không?`, ans, ['Có', 'Không', 'Chưa xác định được', 'Chỉ khi ' + c + ' là số chẵn'], `${a} và ${b} đều chia hết cho ${k}. Tổng chia hết cho ${k} ⇔ ${c} chia hết cho ${k}: ${okSum ? 'đúng' : 'sai'} ⇒ ${ans}.`);
  },
  () => {
    const k = pick([2, 3, 5, 9, 4, 6]);
    const ans = Math.floor(999 / k) * k;
    return build(`Số lớn nhất có ba chữ số chia hết cho ${k} là:`, ans, [ans - k, 999, ans + 1, ans - 1], `Chia 999 cho ${k}, lấy phần nguyên nhân lại với ${k}: ${ans}.`, near(ans, 9));
  },
  () => {
    const k = pick([2, 3, 5, 9]);
    const ans = Math.ceil(100 / k) * k;
    return build(`Số nhỏ nhất có ba chữ số chia hết cho ${k} là:`, ans, [100, ans + k, ans - 1, 102 + k], `Bắt đầu từ 100, tìm số đầu tiên chia hết cho ${k}: ${ans}.`, near(ans, 9));
  },
  () => {
    const n = pick([10, 20, 30, 40, 50]);
    let ans = 0; for (let i = 2; i < n; i++) if (isPrime(i)) ans++;
    return build(`Có bao nhiêu số nguyên tố nhỏ hơn ${n}?`, ans, [ans + 1, ans - 1, ans + 2, n / 2], `Các số nguyên tố nhỏ hơn ${n}: ${[...Array(n).keys()].filter(isPrime).join(', ')} ⇒ ${ans} số.`, near(ans, 3));
  },
  () => {
    const a = R(1, 9), b = R(0, 9);
    // tìm * để a b * chia hết cho cả 2, 5 và 3 => * = 0 và (a+b) chia hết cho 3
    const ok = (a + b) % 3 === 0;
    if (!ok) {
      const digits = [0, 2, 4, 6, 8].filter((x) => (a + b + x) % 3 === 0);
      const ans = digits[0];
      return build(`Tìm chữ số * nhỏ nhất để số <b>${a}${b}*</b> chia hết cho cả 2 và 3.`, ans, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== ans), `Chia hết cho 2 ⇒ * chẵn; chia hết cho 3 ⇒ ${a} + ${b} + * chia hết cho 3 ⇒ * = ${ans}.`);
    }
    return build(`Tìm chữ số * để số <b>${a}${b}*</b> chia hết cho cả 2, 3 và 5.`, 0, [5, 3, 6, 9, 2], `Chia hết cho 2 và 5 ⇒ * = 0. Khi đó tổng chữ số ${a} + ${b} + 0 = ${a + b} chia hết cho 3 ✔.`);
  },
  () => {
    const p = pick([2, 3, 5, 7]), q = pick([3, 5, 7, 11, 13].filter((v) => v !== p));
    const n = p * q;
    return build(`Số ${n} có bao nhiêu ước nguyên tố?`, 2, [1, 3, 4], `${n} = ${p} · ${q}, có 2 ước nguyên tố là ${p} và ${q}.`);
  },
  factQ([
    ['Số nguyên tố chẵn duy nhất là:', '2', ['0', '4', 'Không có'], '2 chỉ có hai ước 1 và 2, và là số chẵn duy nhất là số nguyên tố.'],
    ['Số nguyên tố nhỏ nhất là:', '2', ['1', '0', '3'], '0 và 1 không phải số nguyên tố ⇒ số nguyên tố nhỏ nhất là 2.'],
    ['Số 1 là:', 'Không phải số nguyên tố, không phải hợp số', ['Số nguyên tố', 'Hợp số', 'Vừa là số nguyên tố vừa là hợp số'], 'Số 1 chỉ có một ước nên không phải số nguyên tố cũng không phải hợp số.'],
    ['Nếu a ⋮ 9 thì a chắc chắn:', 'Chia hết cho 3', ['Chia hết cho 6', 'Chia hết cho 27', 'Là số lẻ'], '9 ⋮ 3 nên mọi số chia hết cho 9 đều chia hết cho 3.'],
    ['Số nào chia hết cho 3 nhưng KHÔNG chia hết cho 9?', '123', ['117', '108', '999'], '123 có tổng chữ số 6: chia hết cho 3 nhưng không chia hết cho 9.'],
    ['Tích của hai số nguyên tố bất kì luôn là:', 'Hợp số', ['Số nguyên tố', 'Số chẵn', 'Số lẻ'], 'Tích p·q có ít nhất các ước 1, p, q, pq ⇒ là hợp số.'],
  ]),
);

// ---------- Ước – Bội – ƯCLN – BCNN (thêm) ----------
gcdlcm.push(
  () => {
    const g = pick([6, 8, 12, 18, 20, 24]), [x, y] = coprimePair(7);
    const a = g * x, b = g * y;
    let ans = 0; for (let i = 1; i <= g; i++) if (g % i === 0) ans++;
    return build(`Tập hợp ƯC(${a}, ${b}) có bao nhiêu phần tử?`, ans, [ans + 1, ans - 1, g, ans + 2], `ƯCLN(${a}, ${b}) = ${g}. ƯC(${a}, ${b}) = Ư(${g}) có ${ans} phần tử.`, near(ans, 3));
  },
  () => {
    const g = R(2, 6), x = R(2, 5), y = x + 1, z = pick([x + 2, x + 3].filter((v) => gcd(v, x) === 1 || true));
    const a = g * x, b = g * y, c = g * z;
    const G = gcd(gcd(a, b), c);
    return build(`ƯCLN(${a}, ${b}, ${c}) = ?`, G, [G * 2, Math.min(a, b, c), 1, G + 1], `Phân tích ra thừa số nguyên tố, lấy thừa số chung với số mũ nhỏ nhất ⇒ ${G}.`, near(G, 4));
  },
  () => {
    const sets = [[2, 3, 4], [3, 4, 6], [4, 5, 6], [2, 5, 6], [3, 5, 6], [4, 6, 8], [6, 8, 12], [5, 6, 10]];
    const [a, b, c] = pick(sets);
    const L = lcm(lcm(a, b), c);
    return build(`BCNN(${a}, ${b}, ${c}) = ?`, L, [a * b * c, L * 2, L / 2, a + b + c], `Lấy các thừa số chung và riêng với số mũ lớn nhất ⇒ BCNN = ${L}.`, near(L, 12));
  },
  () => {
    const [a, b, c] = pick([[2, 3, 4], [3, 4, 6], [4, 5, 6], [2, 3, 5], [3, 5, 6]]);
    const L = lcm(lcm(a, b), c);
    const lo = L * R(1, 3) + 1, hi = lo + L - 2;
    const ans = Math.ceil(lo / L) * L;
    return build(`Số học sinh của một đội khi xếp hàng ${a}, hàng ${b}, hàng ${c} đều vừa đủ. Biết số học sinh trong khoảng từ ${lo} đến ${hi}. Đội có bao nhiêu học sinh?`, ans, [ans - a, ans + b, lo, hi], `Số học sinh là bội chung của ${a}, ${b}, ${c}, tức là bội của BCNN = ${L}. Trong khoảng ${lo}–${hi} chỉ có ${ans}.`, near(ans, 6));
  },
  () => {
    const g = R(4, 15), [x, y] = coprimePair(6);
    const a = g * x, b = g * y;
    return build(`Tìm số tự nhiên x <b>lớn nhất</b> sao cho ${a} ⋮ x và ${b} ⋮ x.`, g, [lcm(a, b), g * 2, Math.min(a, b), g - 1], `x là ước chung lớn nhất: x = ƯCLN(${a}, ${b}) = ${g}.`, near(g, 5));
  },
  () => {
    const a = pick([4, 6, 8, 9, 10, 12]), b = pick([6, 8, 10, 12, 15].filter((v) => v !== a));
    const L = lcm(a, b);
    return build(`Tìm số tự nhiên x <b>nhỏ nhất khác 0</b> sao cho x ⋮ ${a} và x ⋮ ${b}.`, L, [a * b === L ? L * 2 : a * b, gcd(a, b), a + b, L + a], `x = BCNN(${a}, ${b}) = ${L}.`, near(L, 10));
  },
  () => {
    const a = pick([24, 36, 40, 48, 60]), b = pick([16, 18, 30, 32, 45].filter((v) => gcd(v, a) > 2));
    const g = gcd(a, b);
    return build(`Một mảnh đất hình chữ nhật ${a} m × ${b} m được chia thành các ô vuông bằng nhau (cạnh là số tự nhiên, đơn vị m) và không thừa. Cạnh ô vuông <b>lớn nhất</b> là:`, `${g} m`, [`${lcm(a, b)} m`, `${g * 2} m`, `${g / 2} m`, `${Math.min(a, b)} m`], `Cạnh ô vuông lớn nhất = ƯCLN(${a}, ${b}) = ${g} m.`);
  },
  () => {
    const g = R(2, 9), [x, y] = coprimePair(7); const a = g * x, b = g * y;
    return build(`Biết ƯCLN(${a}, ${b}) = ${g}. Khi đó BCNN(${a}, ${b}) = ?`, (a * b) / g, [a * b, g * 2, a + b], `ƯCLN · BCNN = a · b ⇒ BCNN = ${a}·${b} : ${g} = ${(a * b) / g}.`, near((a * b) / g, 15));
  },
  factQ([
    ['Số 1 là ước của:', 'Mọi số tự nhiên', ['Chỉ số lẻ', 'Chỉ số 1', 'Không số nào'], 'Mọi số tự nhiên đều chia hết cho 1.'],
    ['Số 0 là bội của:', 'Mọi số tự nhiên khác 0', ['Không số nào', 'Chỉ số 0', 'Chỉ số 1'], '0 = a · 0 nên 0 là bội của mọi số tự nhiên khác 0.'],
    ['Hai số nguyên tố cùng nhau là hai số có ƯCLN bằng:', '1', ['0', '2', 'Chính số lớn hơn'], 'Định nghĩa: ƯCLN(a, b) = 1 ⇒ a, b nguyên tố cùng nhau.'],
    ['Nếu a ⋮ b thì ƯCLN(a, b) bằng:', 'b', ['a', '1', 'a · b'], 'b là ước của cả a và b, và là ước lớn nhất của b.'],
    ['Nếu a ⋮ b thì BCNN(a, b) bằng:', 'a', ['b', 'a · b', '1'], 'a là bội của b và là bội nhỏ nhất (khác 0) của a.'],
  ]),
);

// ---------- Số nguyên (thêm) ----------
integers.push(
  () => {
    const a = R(-30, 30), b = R(-30, 30);
    const x = b - a;
    return build(`Tìm số nguyên x biết: x + ${neg(a)} = ${b}`, x, [b + a, -x, a - b + 1], `x = ${b} − ${neg(a)} = ${x}.`, near(x));
  },
  () => {
    const a = R(-20, 20), b = R(-20, 20);
    const x = a + b;
    return build(`Tìm số nguyên x biết: x − ${neg(a)} = ${b}`, x, [b - a, -x, x + 2], `x = ${b} + ${neg(a)} = ${x}.`, near(x));
  },
  () => {
    const a = R(10, 60), b = R(10, 60), c = R(1, 30);
    const ans = a - (b - c);
    return build(`Bỏ dấu ngoặc rồi tính: ${a} − (${b} − ${c})`, ans, [a - b - c, ans + 2 * c, -(ans)], `Bỏ ngoặc có dấu "−" đằng trước thì đổi dấu các số hạng: ${a} − ${b} + ${c} = ${ans}.`, near(ans));
  },
  () => {
    const n = R(3, 9);
    const ans = (-1) ** n;
    return build(`Tính: (−1)<sup>${n}</sup>`, ans, [-ans, n, -n], `(−1) mũ ${n % 2 ? 'lẻ' : 'chẵn'} bằng ${ans}.`);
  },
  () => {
    const a = R(1, 9), b = R(1, 9);
    // tổng các số nguyên x thỏa -a <= x <= b
    let s = 0; for (let x = -a; x <= b; x++) s += x;
    return build(`Tổng các số nguyên x thỏa mãn −${a} ≤ x ≤ ${b} là:`, s, [s + 1, -s || 5, a + b, 0 === s ? 1 : 0], `Ghép từng cặp số đối nhau (x và −x) có tổng bằng 0; cộng các số còn lại ⇒ tổng = ${s}.`, near(s));
  },
  () => {
    const nums = [...new Set([R(-40, -1), R(-40, -1), R(0, 40), R(-9, 9), R(1, 40)])].slice(0, 4);
    while (nums.length < 4) nums.push(R(41, 60));
    const asc = nums.slice().sort((x, y) => x - y);
    const fmt = (arr) => arr.join('; ');
    return build('Dãy nào được sắp xếp theo thứ tự <b>tăng dần</b>?', fmt(asc), [fmt(asc.slice().reverse()), fmt(nums.slice().sort((x, y) => Math.abs(x) - Math.abs(y))), fmt([asc[1], asc[0], asc[2], asc[3]])], 'Số âm luôn nhỏ hơn 0 và nhỏ hơn số dương; số âm có phần số càng lớn thì càng nhỏ.');
  },
  () => {
    const born = R(300, 600), lived = R(40, 90);
    const died = born - lived;
    return build(`Một nhà toán học Hy Lạp sinh năm ${born} trước Công nguyên (năm −${born}) và mất năm ${died} trước Công nguyên (năm −${died}). Ông thọ bao nhiêu tuổi?`, lived, [born + died, born, lived + 1], `Tuổi thọ = (−${died}) − (−${born}) = ${born} − ${died} = ${lived}.`, near(lived, 8));
  },
  () => {
    const a = R(2, 9) * 10, b = R(2, 12) * 10;
    const ans = a - b;
    const f = (v) => (v < 0 ? `lỗ ${-v}` : `lãi ${v}`);
    return build(`Một cửa hàng tháng 1 lãi ${a} triệu đồng, tháng 2 lỗ ${b} triệu đồng. Sau 2 tháng, cửa hàng:`, f(ans) + ' triệu', [f(a + b) + ' triệu', f(-ans || 10) + ' triệu', f(b) + ' triệu'], `Lãi là số dương, lỗ là số âm: ${a} + (−${b}) = ${ans} ⇒ ${f(ans)} triệu đồng.`, () => f(R(-50, 50)) + ' triệu');
  },
  () => {
    const a = R(2, 9), b = R(2, 9), c = R(2, 9);
    const ans = -a * b + a * c;
    return build(`Tính nhanh: (−${a}) · ${b} + ${a} · ${c}`, ans, [a * (b + c), -a * (b + c), ans + 2 * a], `= ${a} · (−${b} + ${c}) = ${a} · ${c - b} = ${ans}.`, near(ans));
  },
  factQ([
    ['Số nguyên âm lớn nhất là:', '−1', ['0', '−9', 'Không có'], 'Trên trục số, −1 là số âm nằm gần 0 nhất.'],
    ['Số nguyên dương nhỏ nhất là:', '1', ['0', '−1', 'Không có'], '0 không phải số nguyên dương ⇒ nhỏ nhất là 1.'],
    ['Tích của hai số nguyên âm là:', 'Một số nguyên dương', ['Một số nguyên âm', 'Số 0', 'Không xác định'], 'Nhân hai số cùng dấu ⇒ kết quả dương.'],
    ['Tích của 5 số nguyên âm là số:', 'Âm', ['Dương', 'Bằng 0', 'Không xác định'], 'Có lẻ thừa số âm ⇒ tích mang dấu âm.'],
    ['Trên trục số nằm ngang, số −3 nằm ở đâu so với số −1?', 'Bên trái', ['Bên phải', 'Trùng nhau', 'Phía trên'], '−3 &lt; −1 nên −3 nằm bên trái −1.'],
    ['Số 0 là:', 'Không phải số nguyên âm, không phải số nguyên dương', ['Số nguyên dương', 'Số nguyên âm', 'Không phải số nguyên'], 'Số 0 là số nguyên, nhưng không âm cũng không dương.'],
  ]),
);

// ---------- Hình học trực quan (thêm) ----------
shapes.push(
  () => {
    const a = R(2, 20);
    return build(`Hình vuông có chu vi ${4 * a} cm. Diện tích hình vuông là:`, `${a * a} cm²`, [`${16 * a * a} cm²`, `${4 * a} cm²`, `${2 * a * a} cm²`], `Cạnh = ${4 * a} : 4 = ${a} cm ⇒ S = ${a}·${a} = ${a * a} cm².`, () => `${a * a + R(-9, 9)} cm²`);
  },
  () => {
    const a = R(5, 25), b = R(2, a - 1);
    return build(`Hình chữ nhật có diện tích ${a * b} m² và chiều dài ${a} m. Chiều rộng là:`, `${b} m`, [`${a * b - a} m`, `${b + 1} m`, `${2 * b} m`], `Chiều rộng = diện tích : chiều dài = ${a * b} : ${a} = ${b} m.`, () => `${R(1, 30)} m`);
  },
  () => {
    const a = R(10, 40), b = R(5, a - 1), price = pick([20, 25, 30, 50]) * 1000;
    const P = 2 * (a + b), ans = P * price;
    const f = (v) => v.toLocaleString('vi-VN') + 'đ';
    return build(`Mảnh vườn hình chữ nhật dài ${a} m, rộng ${b} m. Rào xung quanh vườn, mỗi mét rào giá ${f(price)}. Tổng tiền rào là:`, f(ans), [f(a * b * price), f((a + b) * price), f(ans + price)], `Chu vi = 2·(${a} + ${b}) = ${P} m ⇒ tiền = ${P} · ${f(price)} = ${f(ans)}.`, () => f(ans + R(-10, 10) * price));
  },
  () => {
    const t = pick([20, 25, 40, 50]), m = R(2, 6), n = R(2, 6);
    const ans = (m * 100 / t) * (n * 100 / t);
    return build(`Lát nền một căn phòng hình chữ nhật ${m} m × ${n} m bằng gạch vuông cạnh ${t} cm. Cần bao nhiêu viên gạch?`, ans, [ans / 2, (m * n * 100) / t, ans * 2, m * n * t], `Đổi ra cm: ${m * 100} cm × ${n * 100} cm. Số viên = (${m * 100} : ${t}) · (${n * 100} : ${t}) = ${m * 100 / t} · ${n * 100 / t} = ${ans}.`, near(ans, 30));
  },
  () => {
    const a = R(2, 15);
    return build(`Lục giác đều có chu vi ${6 * a} cm. Độ dài mỗi cạnh là:`, `${a} cm`, [`${a * 2} cm`, `${6 * a / 4} cm`, `${a + 6} cm`], `Lục giác đều có 6 cạnh bằng nhau: ${6 * a} : 6 = ${a} cm.`, () => `${R(1, 30)} cm`);
  },
  () => {
    const a = R(2, 9) * 2, b = R(2, 9);
    const s = a * b;
    return build(`Một hình thoi có diện tích ${s} cm², một đường chéo dài ${a} cm. Đường chéo còn lại dài:`, `${(2 * s) / a} cm`, [`${s / a} cm`, `${s - a} cm`, `${(2 * s) / a + 2} cm`], `S = d₁·d₂ : 2 ⇒ d₂ = 2·S : d₁ = 2·${s} : ${a} = ${(2 * s) / a} cm.`, () => `${R(1, 40)} cm`);
  },
  () => {
    const good = ['A', 'H', 'M', 'T', 'U', 'V', 'O', 'X', 'W', 'Y', 'I'], bad = ['N', 'S', 'Z', 'F', 'G', 'J', 'L', 'P', 'R'];
    return build('Chữ cái in hoa nào sau đây có <b>trục đối xứng</b>?', pick(good), shuffle(bad).slice(0, 3), 'Hình có trục đối xứng khi gấp đôi theo trục thì hai nửa trùng khít. Các chữ N, S, Z, F, G, J, L, P, R không có trục đối xứng.');
  },
  () => {
    const good = ['H', 'N', 'O', 'S', 'X', 'Z', 'I'], bad = ['A', 'M', 'T', 'U', 'V', 'E', 'F', 'L', 'K'];
    return build('Chữ cái in hoa nào sau đây có <b>tâm đối xứng</b>?', pick(good), shuffle(bad).slice(0, 3), 'Hình có tâm đối xứng khi quay 180° quanh tâm thì trùng với chính nó. H, N, O, S, X, Z, I có tâm đối xứng.');
  },
  factQ([
    ['Mỗi góc của tam giác đều có số đo bằng:', '60°', ['90°', '45°', '120°'], 'Tam giác đều có 3 góc bằng nhau và bằng 60°.'],
    ['Mỗi góc của lục giác đều có số đo bằng:', '120°', ['60°', '90°', '135°'], 'Lục giác đều có 6 góc bằng nhau, mỗi góc 120°.'],
    ['Lục giác đều được ghép từ bao nhiêu tam giác đều bằng nhau?', '6', ['3', '4', '8'], 'Nối tâm với 6 đỉnh, ta được 6 tam giác đều.'],
    ['Hình nào có hai đường chéo <b>vuông góc</b> với nhau?', 'Hình thoi', ['Hình chữ nhật (không vuông)', 'Hình bình hành (không đặc biệt)', 'Hình thang cân'], 'Hình thoi (và hình vuông) có hai đường chéo vuông góc.'],
    ['Hình nào có hai đường chéo <b>bằng nhau</b>?', 'Hình chữ nhật', ['Hình thoi (không vuông)', 'Hình bình hành (không đặc biệt)', 'Tam giác đều'], 'Hình chữ nhật, hình vuông, hình thang cân có hai đường chéo bằng nhau.'],
    ['Hình bình hành có tính chất nào?', 'Các cạnh đối song song và bằng nhau', ['Bốn cạnh bằng nhau', 'Bốn góc vuông', 'Hai đường chéo vuông góc'], 'Hình bình hành có các cạnh đối song song và bằng nhau, hai đường chéo cắt nhau tại trung điểm mỗi đường.'],
    ['Hình vuông có mấy trục đối xứng?', '4', ['2', '1', '8'], '2 đường chéo + 2 đường nối trung điểm các cạnh đối ⇒ 4 trục.'],
    ['Hình thang cân có mấy trục đối xứng?', '1', ['0', '2', '4'], 'Trục đối xứng là đường thẳng đi qua trung điểm hai đáy.'],
  ]),
);

// ---------- Phân số (thêm) ----------
fractions.push(
  () => {
    let a, b; do { a = R(1, 9); b = R(2, 12); } while (gcd(a, b) !== 1);
    const k = R(2, 8);
    return build(`Tìm x biết: ${fr(a, b)} = ${fr('x', b * k)}`, a * k, [a + k, a * b, k, a * k + 1], `Nhân cả tử và mẫu với ${k}: ${fr(a, b)} = ${fr(a * k, b * k)} ⇒ x = ${a * k}.`, near(a * k, 5));
  },
  () => {
    let a, b; do { a = R(1, 12); b = R(2, 12); } while (gcd(a, b) !== 1 || a === b);
    return build(`Số nghịch đảo của ${fr(a, b)} là:`, fr(b, a), [`−${fr(a, b)}`, fr(a, b), fr(b, a + b), fr(a + 1, b)], `Hai số nghịch đảo có tích bằng 1: ${fr(a, b)} · ${fr(b, a)} = 1.`);
  },
  () => {
    const b = R(2, 6), d = pick([2, 3, 4, 5, 6, 8].filter((v) => v !== b));
    let a, c;
    do { a = R(1, b * 2); c = R(1, d - 1); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1 || a * d <= c * b);
    const num = a * d - c * b, den = b * d;
    return build(`Tính: ${fr(a, b)} − ${fr(c, d)}`, frS(num, den), [frS(Math.abs(a - c) || 1, Math.abs(b - d) || 1), frS(a * d + c * b, den), frS(num + 1, den), frS(num, den * 2)], `Quy đồng: ${fr(a * d, den)} − ${fr(c * b, den)} = ${fr(num, den)}${gcd(num, den) > 1 ? ' = ' + frS(num, den) : ''}.`);
  },
  () => {
    const fs = []; const used = new Set();
    while (fs.length < 4) { const b = R(2, 12), a = R(1, b - 1); const k = (a / b).toFixed(5); if (gcd(a, b) === 1 && !used.has(k)) { used.add(k); fs.push([a, b]); } }
    const best = fs.reduce((m, f) => (f[0] / f[1] < m[0] / m[1] ? f : m));
    return build('Phân số nào <b>nhỏ nhất</b>?', fr(...best), fs.map((f) => fr(...f)), `So sánh giá trị: ${fr(...best)} ≈ ${dec(best[0] / best[1], 3)} là nhỏ nhất.`);
  },
  () => {
    const b = R(2, 9), q = R(1, 5); let r; do { r = R(1, b - 1); } while (gcd(r, b) !== 1);
    const a = q * b + r;
    return build(`Viết hỗn số ${q}${fr(r, b)} dưới dạng phân số:`, fr(a, b), [fr(q * r + b, b), fr(q + r, b), fr(a, q), fr(a + 1, b)], `${q}${fr(r, b)} = ${fr(`${q}·${b} + ${r}`, b)} = ${fr(a, b)}.`);
  },
  () => {
    const d = pick([12, 20, 24, 30, 36, 60]);
    const opts = [2, 3, 4, 5, 6].filter((v) => d % v === 0);
    const b1 = pick(opts), b2 = pick(opts.filter((v) => v !== b1)) || b1;
    const n1 = d / b1, n2 = d / b2;
    const rest = d - n1 - n2;
    if (rest <= 0) return fractions[0]();
    return build(`Một con tàu đi quãng đường ${d} hải lí. Ngày đầu đi được ${fr(1, b1)} quãng đường, ngày thứ hai đi được ${fr(1, b2)} quãng đường. Còn lại bao nhiêu hải lí?`, `${rest} hải lí`, [`${n1 + n2} hải lí`, `${d - n1} hải lí`, `${rest + 2} hải lí`], `Ngày 1: ${d}·${fr(1, b1)} = ${n1}; ngày 2: ${d}·${fr(1, b2)} = ${n2}. Còn lại: ${d} − ${n1} − ${n2} = ${rest} hải lí.`, () => `${R(1, d)} hải lí`);
  },
  () => {
    let a, b; do { a = R(1, 9); b = R(2, 9); } while (gcd(a, b) !== 1);
    return build(`Số đối của phân số ${fr(a, b)} là:`, `−${fr(a, b)}`, [fr(b, a), `−${fr(b, a)}`, fr(a, b)], `Hai số đối nhau có tổng bằng 0: ${fr(a, b)} + (−${fr(a, b)}) = 0.`);
  },
  () => {
    const b = pick([3, 4, 5, 6, 8]), c = R(2, 6); let a; do { a = R(1, b - 1); } while (gcd(a, b) !== 1);
    return build(`Tính: ${fr(a, b)} · ${c}`, frS(a * c, b), [frS(a * c, b * c), frS(a, b * c), frS(a + c, b), frS(a * c + 1, b)], `Nhân phân số với số tự nhiên: nhân tử với số đó: ${fr(a * c, b)}${gcd(a * c, b) > 1 ? ' = ' + frS(a * c, b) : ''}.`);
  },
  () => {
    let a, b, c, d;
    do { a = R(1, 9); b = R(2, 9); c = R(1, 9); d = R(2, 9); } while (a * d === c * b);
    const ans = a * d > c * b ? '&gt;' : '&lt;';
    return build(`Điền dấu thích hợp: ${fr(a, b)} … ${fr(c, d)}`, ans, ['&gt;', '&lt;', '=', '≥'], `Quy đồng: ${fr(a * d, b * d)} và ${fr(c * b, b * d)}. So sánh tử: ${a * d} ${ans} ${c * b}.`);
  },
);

// ---------- Số thập phân & phần trăm (thêm) ----------
decimals.push(
  () => {
    const x = R(101, 9999) / 100, k = pick([10, 100, 1000]);
    const mul = Math.random() < 0.5;
    const ans = mul ? x * k : x / k;
    return build(`Tính: ${dec(x)} ${mul ? '·' : ':'} ${k}`, dec(ans, 5), [dec(mul ? x / k : x * k, 5), dec(mul ? x * k / 10 : x / k * 10, 5), dec(mul ? x * k * 10 : x / k / 10, 5)], `${mul ? 'Nhân' : 'Chia'} với ${k}: dời dấu phẩy sang ${mul ? 'phải' : 'trái'} ${String(k).length - 1} chữ số ⇒ ${dec(ans, 5)}.`);
  },
  () => {
    const b = pick([2, 4, 5, 8]), q = R(11, 99) / 10;
    const a = Math.round(q * b * 100) / 100;
    return build(`Tính: ${dec(a)} : ${b}`, dec(q), [dec(q * 10), dec(q / 10), dec(q + 1)], `${dec(a)} : ${b} = ${dec(q)}.`, () => dec(q + R(1, 20) / 10));
  },
  () => {
    const n = pick([20, 25, 40, 50]), k = R(1, n - 1);
    const p = (100 * k) / n;
    return build(`Một lớp có ${n} học sinh, trong đó có ${k} bạn được điểm 10 môn Toán. Số bạn được điểm 10 chiếm bao nhiêu phần trăm?`, `${dec(p)}%`, [`${k}%`, `${dec(100 - p)}%`, `${dec(p * 2)}%`], `${k} : ${n} · 100% = ${dec(p)}%.`, () => `${R(1, 99)}%`);
  },
  () => {
    const money = pick([1, 2, 5, 10, 20]) * 1000000, p = pick([5, 6, 7, 8]);
    const ans = (money * p) / 100;
    const f = (v) => v.toLocaleString('vi-VN') + 'đ';
    return build(`Gửi tiết kiệm ${f(money)} với lãi suất ${p}%/năm. Sau 1 năm, tiền lãi là:`, f(ans), [f(money + ans), f(ans * 10), f(ans / 10)], `Tiền lãi = ${f(money)} · ${p}% = ${f(ans)}.`, () => f(ans + R(1, 9) * 10000));
  },
  () => {
    const x = R(1, 99) / 100;
    return build(`Viết số thập phân ${dec(x)} dưới dạng tỉ số phần trăm:`, `${Math.round(x * 100)}%`, [`${dec(x)}%`, `${Math.round(x * 1000)}%`, `${dec(x * 10)}%`], `${dec(x)} = ${fr(Math.round(x * 100), 100)} = ${Math.round(x * 100)}%.`, () => `${R(1, 99)}%`);
  },
  () => {
    const n = R(1000, 99999);
    const place = pick([[10, 'chục'], [100, 'trăm'], [1000, 'nghìn']]);
    const ans = Math.round(n / place[0]) * place[0];
    const f = (v) => v.toLocaleString('vi-VN');
    return build(`Làm tròn số ${f(n)} đến hàng <b>${place[1]}</b>:`, f(ans), [f(Math.floor(n / place[0]) * place[0] === ans ? ans + place[0] : ans - place[0]), f(Math.round(n / (place[0] * 10)) * place[0] * 10), f(n - (n % 10))], `Xét chữ số ngay sau hàng ${place[1]}: ≥ 5 thì tăng 1, &lt; 5 thì giữ nguyên ⇒ ${f(ans)}.`, () => f(ans + place[0] * R(-3, 3)));
  },
  () => {
    const s = pick([10000, 50000, 100000, 200000, 500000]), cm = R(2, 12);
    const km = (cm * s) / 100000;
    return build(`Bản đồ kho báu có tỉ lệ 1 : ${s.toLocaleString('vi-VN')}. Khoảng cách 2 hòn đảo trên bản đồ là ${cm} cm. Khoảng cách thực tế là:`, `${dec(km)} km`, [`${dec(km * 10)} km`, `${dec(km / 10)} km`, `${cm * s} km`], `Thực tế = ${cm} · ${s.toLocaleString('vi-VN')} = ${(cm * s).toLocaleString('vi-VN')} cm = ${dec(km)} km.`, () => `${dec(km + R(1, 9))} km`);
  },
  () => {
    const m = R(1, 5), cm = pick([20, 25, 50]);
    const ratio = (m * 100) / cm;
    return build(`Tỉ số của ${m} m và ${cm} cm là:`, String(ratio), [dec(m / cm, 3), String(ratio * 10), fr(m, cm)], `Đổi cùng đơn vị: ${m} m = ${m * 100} cm. Tỉ số = ${m * 100} : ${cm} = ${ratio}.`);
  },
  () => {
    const p = pick([10, 20, 25, 40, 50]), part = R(2, 30);
    const total = (part * 100) / p;
    if (!Number.isInteger(total)) return decimals[4]();
    return build(`${p}% số vàng của một hải tặc là ${part} đồng. Hải tặc đó có tất cả bao nhiêu đồng vàng?`, total, [(part * p) / 100, part + p, total / 2], `Tổng = ${part} : ${p}% = ${part} · 100 : ${p} = ${total}.`, near(total));
  },
);

// ---------- Điểm, đường thẳng, góc (thêm) ----------
geometry.push(
  () => {
    const ab = R(2, 15), ac = ab + R(2, 15);
    return build(`Ba điểm A, B, C thẳng hàng, B nằm giữa A và C. Biết AB = ${ab} cm, AC = ${ac} cm. Độ dài BC là:`, `${ac - ab} cm`, [`${ac + ab} cm`, `${ab} cm`, `${ac - ab + 1} cm`], `AB + BC = AC ⇒ BC = ${ac} − ${ab} = ${ac - ab} cm.`, () => `${R(1, 30)} cm`);
  },
  () => {
    const am = R(2, 20);
    return build(`M là trung điểm của đoạn thẳng AB và AM = ${am} cm. Độ dài AB là:`, `${2 * am} cm`, [`${am} cm`, `${am / 2} cm`, `${am + 2} cm`], `AB = 2 · AM = ${2 * am} cm.`, () => `${R(1, 40)} cm`);
  },
  () => {
    const h = R(1, 11);
    const ans = Math.min(h, 12 - h) * 30;
    return build(`Lúc ${h} giờ đúng, góc nhỏ hơn tạo bởi kim giờ và kim phút là:`, `${ans}°`, [`${360 - ans}°`, `${h * 30 === ans ? ans + 30 : h * 30}°`, `${ans / 2}°`, `${ans + 60}°`], `Kim phút chỉ số 12, kim giờ chỉ số ${h}: cách nhau ${Math.min(h, 12 - h)} khoảng × 30° = ${ans}°.`);
  },
  () => {
    const n = R(2, 8);
    return build(`Trên đường thẳng xy lấy ${n} điểm phân biệt. Có bao nhiêu tia gốc là các điểm đó nằm trên xy?`, 2 * n, [n, n * (n - 1) / 2, n + 1], `Mỗi điểm là gốc chung của 2 tia đối nhau ⇒ ${n} · 2 = ${2 * n} tia.`, near(2 * n, 4));
  },
  () => {
    const n = R(3, 8);
    const ans = n * (n - 1) / 2;
    return build(`Có bao nhiêu <b>đoạn thẳng</b> được tạo thành từ ${n} điểm phân biệt cùng nằm trên một đường thẳng?`, ans, [n - 1, n, n * (n - 1)], `Mỗi cặp điểm cho một đoạn thẳng: ${n}·${n - 1} : 2 = ${ans}.`, near(ans, 4));
  },
  () => {
    const d = pick([30, 45, 60, 90, 120, 135, 150]);
    const name = d < 90 ? 'nhọn' : d === 90 ? 'vuông' : 'tù';
    return build(`Góc xOy có số đo bằng ${d}°. Góc này lớn hơn góc vuông bao nhiêu độ hay nhỏ hơn bao nhiêu độ?`, d < 90 ? `Nhỏ hơn ${90 - d}°` : d === 90 ? 'Bằng góc vuông' : `Lớn hơn ${d - 90}°`, [`Lớn hơn ${Math.abs(90 - d) || 10}°`, `Nhỏ hơn ${Math.abs(180 - d)}°`, `Lớn hơn ${d}°`, 'Bằng góc vuông', `Nhỏ hơn ${Math.abs(90 - d) + 10}°`], `Góc vuông = 90°. ${d}° là góc ${name}, chênh lệch |${d} − 90| = ${Math.abs(d - 90)}°.`);
  },
  factQ([
    ['Góc bẹt có số đo bằng bao nhiêu góc vuông?', '2', ['1', '3', '4'], 'Góc bẹt = 180° = 2 · 90°.'],
    ['Góc là hình gồm:', 'Hai tia chung gốc', ['Hai đoạn thẳng bất kì', 'Hai đường thẳng cắt nhau', 'Ba điểm thẳng hàng'], 'Góc là hình gồm hai tia chung gốc; gốc chung gọi là đỉnh của góc.'],
    ['Ba điểm thẳng hàng là ba điểm:', 'Cùng thuộc một đường thẳng', ['Tạo thành một tam giác', 'Cách đều nhau', 'Không cùng thuộc một đường thẳng'], 'Định nghĩa ba điểm thẳng hàng.'],
    ['Hai đường thẳng song song là hai đường thẳng:', 'Không có điểm chung', ['Có một điểm chung', 'Có vô số điểm chung', 'Cắt nhau tạo góc vuông'], 'Hai đường thẳng song song không có điểm chung nào.'],
    ['Trong ba điểm thẳng hàng, có bao nhiêu điểm nằm giữa hai điểm còn lại?', 'Đúng 1 điểm', ['2 điểm', '3 điểm', 'Không có điểm nào'], 'Trong ba điểm thẳng hàng có một và chỉ một điểm nằm giữa hai điểm còn lại.'],
    ['Dụng cụ dùng để đo góc là:', 'Thước đo góc', ['Compa', 'Ê ke', 'Thước thẳng'], 'Thước đo góc (thước đo độ) dùng để đo số đo góc.'],
    ['Góc có số đo 90° được gọi là:', 'Góc vuông', ['Góc nhọn', 'Góc tù', 'Góc bẹt'], 'Góc vuông có số đo bằng 90°.'],
  ]),
);

// ---------- Chủ đề mới: Thống kê & Xác suất thực nghiệm ----------
const statistics = [
  () => {
    const n = pick([10, 20, 25, 40, 50]), k = R(1, n - 1);
    return build(`Tung một đồng xu ${n} lần, có ${k} lần xuất hiện mặt ngửa (N). Xác suất thực nghiệm xuất hiện mặt ngửa là:`, frS(k, n), [frS(n - k, n), frS(k, n + k), frS(1, 2) === frS(k, n) ? frS(k + 1, n) : frS(1, 2), frS(n, k * 2 + 1)], `Xác suất thực nghiệm = số lần N xuất hiện : tổng số lần tung = ${fr(k, n)}${gcd(k, n) > 1 ? ' = ' + frS(k, n) : ''}.`);
  },
  () => {
    const n = pick([20, 30, 40, 50]), red = R(3, n - 3), blue = n - red;
    return build(`Lấy bóng từ hộp (có bóng đỏ và xanh) rồi trả lại, lặp lại ${n} lần thấy ${red} lần ra bóng đỏ. Xác suất thực nghiệm lấy được bóng <b>xanh</b> là:`, frS(blue, n), [frS(red, n), frS(blue, red), frS(red, blue)], `Số lần ra bóng xanh: ${n} − ${red} = ${blue}. Xác suất = ${fr(blue, n)}${gcd(blue, n) > 1 ? ' = ' + frS(blue, n) : ''}.`, () => frS(R(1, n - 1), n));
  },
  () => {
    const per = pick([2, 5, 10, 20]), icons = R(2, 8);
    return build(`Trong một biểu đồ tranh, mỗi biểu tượng 🐟 ứng với ${per} con cá. Hàng của tàu "Hải Âu" có ${icons} biểu tượng 🐟. Tàu đó bắt được bao nhiêu con cá?`, per * icons, [per + icons, icons, per * (icons + 1)], `Số cá = ${icons} · ${per} = ${per * icons} con.`, near(per * icons, 10));
  },
  () => {
    const names = shuffle(['Hải Âu', 'Cá Mập', 'Rồng Biển', 'Sao Mai', 'Bão Tố']).slice(0, 4);
    const vals = shuffle([...Array(56).keys()].map((v) => v + 5)).slice(0, 4);
    const mode = pick(['max', 'min', 'sum', 'diff']);
    const tbl = table(['Tàu', 'Số rương vàng'], names.map((n, i) => [n, vals[i]]));
    const iMax = vals.indexOf(Math.max(...vals)), iMin = vals.indexOf(Math.min(...vals));
    if (mode === 'max') return build(`Bảng thống kê số rương vàng của các tàu:${tbl}Tàu nào tìm được <b>nhiều</b> rương nhất?`, names[iMax], names, `Số lớn nhất trong bảng là ${vals[iMax]} ⇒ tàu ${names[iMax]}.`);
    if (mode === 'min') return build(`Bảng thống kê số rương vàng của các tàu:${tbl}Tàu nào tìm được <b>ít</b> rương nhất?`, names[iMin], names, `Số nhỏ nhất trong bảng là ${vals[iMin]} ⇒ tàu ${names[iMin]}.`);
    const sum = vals.reduce((a, b) => a + b, 0);
    if (mode === 'sum') return build(`Bảng thống kê số rương vàng của các tàu:${tbl}Cả 4 tàu tìm được tất cả bao nhiêu rương?`, sum, [sum + 10, sum - 5, Math.max(...vals) * 4], `Tổng = ${vals.join(' + ')} = ${sum}.`, near(sum, 12));
    const d = vals[iMax] - vals[iMin];
    return build(`Bảng thống kê số rương vàng của các tàu:${tbl}Tàu nhiều nhất tìm được hơn tàu ít nhất bao nhiêu rương?`, d, [vals[iMax] + vals[iMin], d + 1, vals[iMax]], `${vals[iMax]} − ${vals[iMin]} = ${d}.`, near(d, 6));
  },
  () => {
    const days = ['T2', 'T3', 'T4', 'T5', 'T6'];
    const v = days.map(() => R(1, 9) * 5);
    const bars = days.map((d, i) => [d, `<span class="qbar" style="width:${v[i] * 2.2}px"></span> ${v[i]}`]);
    const i = R(0, 4), j = (i + R(1, 4)) % 5;
    const ans = v[i] + v[j];
    return build(`Biểu đồ cột số cá bắt được mỗi ngày:${table(['Ngày', 'Số cá'], bars)}Tổng số cá bắt được vào ${days[i]} và ${days[j]} là:`, ans, [Math.abs(v[i] - v[j]) || 5, ans + 5, ans - 5], `${v[i]} + ${v[j]} = ${ans} con.`, near(ans, 10));
  },
  () => {
    const outs = [
      ['Gieo một con xúc xắc 6 mặt. Có bao nhiêu kết quả có thể xảy ra?', '6', ['1', '2', '12'], 'Có 6 kết quả: mặt 1, 2, 3, 4, 5, 6 chấm.'],
      ['Tung một đồng xu. Có bao nhiêu kết quả có thể xảy ra?', '2', ['1', '3', '4'], 'Hai kết quả: mặt sấp (S) và mặt ngửa (N).'],
      ['Gieo xúc xắc. Có bao nhiêu kết quả làm cho sự kiện "số chấm là số chẵn" xảy ra?', '3', ['2', '4', '6'], 'Các mặt 2, 4, 6 ⇒ 3 kết quả.'],
      ['Gieo xúc xắc. Có bao nhiêu kết quả để "số chấm là số nguyên tố"?', '3', ['2', '4', '5'], 'Các mặt 2, 3, 5 ⇒ 3 kết quả.'],
      ['Gieo xúc xắc. Có bao nhiêu kết quả để "số chấm lớn hơn 4"?', '2', ['1', '3', '4'], 'Các mặt 5, 6 ⇒ 2 kết quả.'],
      ['Sự kiện "Gieo xúc xắc được 7 chấm" là sự kiện:', 'Không thể xảy ra', ['Chắc chắn xảy ra', 'Có thể xảy ra', 'Xảy ra 1 lần'], 'Xúc xắc chỉ có từ 1 đến 6 chấm.'],
      ['Sự kiện "Gieo xúc xắc được số chấm nhỏ hơn 7" là sự kiện:', 'Chắc chắn xảy ra', ['Không thể xảy ra', 'Có thể xảy ra', 'Hiếm khi xảy ra'], 'Mọi mặt đều có số chấm từ 1 đến 6 &lt; 7.'],
      ['Hộp có 3 bóng đỏ, 2 bóng xanh. Lấy ngẫu nhiên 1 bóng. Có bao nhiêu kết quả về màu có thể xảy ra?', '2', ['3', '5', '1'], 'Chỉ có 2 màu: đỏ hoặc xanh.'],
    ];
    const f = pick(outs); return build(f[0], f[1], f[2], f[3]);
  },
  () => {
    const q = pick([
      ['Dữ liệu nào sau đây là <b>số liệu</b>?', 'Chiều cao của các bạn trong lớp', ['Màu sắc yêu thích', 'Tên các loài cá', 'Môn học yêu thích'], 'Số liệu là dữ liệu dạng số (đo, đếm được). Chiều cao là số liệu.'],
      ['Dữ liệu nào sau đây <b>không phải</b> là số liệu?', 'Tên các hòn đảo', ['Số rương vàng mỗi tàu', 'Cân nặng các thủy thủ', 'Nhiệt độ mỗi ngày'], 'Tên gọi là dữ liệu không phải số.'],
      ['Chiều cao (cm) của 5 thủy thủ nhí: 145; 150; 1520; 148; 152. Giá trị nào <b>không hợp lí</b>?', '1520', ['145', '150', '152'], 'Không ai cao 1520 cm (15,2 m)! Đây là dữ liệu không hợp lí.'],
      ['Để thu thập số lượt khách lên tàu mỗi ngày, cách phù hợp nhất là:', 'Quan sát và đếm, ghi vào bảng kiểm đếm', ['Đoán', 'Hỏi một người duy nhất', 'Tra từ điển'], 'Dùng quan sát, kiểm đếm để thu thập dữ liệu.'],
      ['Biểu đồ nào dùng các <b>hình ảnh/biểu tượng</b> để biểu diễn số liệu?', 'Biểu đồ tranh', ['Biểu đồ cột', 'Bảng số liệu', 'Biểu đồ đoạn thẳng'], 'Biểu đồ tranh dùng biểu tượng, mỗi biểu tượng ứng với một số lượng.'],
      ['Biểu đồ cột kép dùng để:', 'So sánh hai bộ dữ liệu cùng loại', ['Biểu diễn một số duy nhất', 'Vẽ hình học', 'Tính diện tích'], 'Mỗi nhóm có 2 cột cạnh nhau để so sánh hai bộ dữ liệu.'],
    ]);
    return build(q[0], q[1], q[2], q[3]);
  },
  () => {
    const n = 20 * R(1, 5);
    const counts = [R(1, 9), R(1, 9), R(1, 9), R(1, 9), R(1, 9)];
    let last = n - counts.reduce((a, b) => a + b, 0);
    if (last <= 0) return statistics[0]();
    counts.push(last);
    const face = R(1, 6);
    const k = counts[face - 1];
    return build(`Gieo xúc xắc ${n} lần được kết quả:${table(['Mặt', '1', '2', '3', '4', '5', '6'], [['Số lần', ...counts]])}Xác suất thực nghiệm xuất hiện mặt <b>${face}</b> chấm là:`, frS(k, n), [frS(face, 6), frS(k, 6), frS(n - k, n), frS(k + 1, n)], `Mặt ${face} xuất hiện ${k} lần trong ${n} lần gieo ⇒ ${fr(k, n)}${gcd(k, n) > 1 ? ' = ' + frS(k, n) : ''}.`);
  },
];

// Danh sách chủ đề – mỗi chủ đề là một hòn đảo
const TOPICS = {
  natural: { name: 'Số tự nhiên', gens: natural },
  divisibility: { name: 'Chia hết & Số nguyên tố', gens: divisibility },
  gcdlcm: { name: 'Ước, Bội, ƯCLN, BCNN', gens: gcdlcm },
  integers: { name: 'Số nguyên', gens: integers },
  shapes: { name: 'Hình học trực quan', gens: shapes },
  fractions: { name: 'Phân số', gens: fractions },
  decimals: { name: 'Số thập phân & Phần trăm', gens: decimals },
  geometry: { name: 'Điểm, Đường thẳng, Góc', gens: geometry },
  statistics: { name: 'Thống kê & Xác suất', gens: statistics },
};

// =====================================================================
//   NÂNG CAO – các dạng toán bồi dưỡng học sinh giỏi lớp 6 (tự soạn)
//   Dùng cho "⭐ Thử thách nâng cao" trên mỗi đảo (difficulty = 3)
// =====================================================================
const powMod = (a, n, m) => { let r = 1; a %= m; while (n > 0) { if (n & 1) r = (r * a) % m; a = (a * a) % m; n >>= 1; } return r; };
const numDivisors = (n) => { let c = 0; for (let i = 1; i <= n; i++) if (n % i === 0) c++; return c; };
const sup = (b, e) => `${b}<sup>${e}</sup>`;
const dateY = () => pick([2024, 2025, 2026]);

const ADV = {
  // ---------- Số tự nhiên ----------
  natural: [
    () => {
      const a = pick([2, 3, 4, 7, 8, 9, 13, 17]), n = R(20, 2026);
      const ans = powMod(a, n, 10);
      const cyc = []; let x = a % 10; for (let i = 0; i < 4; i++) { cyc.push(x); x = (x * a) % 10; }
      return build(`Chữ số tận cùng của ${sup(a, n)} là:`, ans, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== ans).sort(() => Math.random() - 0.5), `Chữ số tận cùng của lũy thừa ${a} lặp lại theo chu kì 4: ${cyc.join(', ')}. Vì ${n} chia 4 dư ${n % 4} ⇒ tận cùng là ${ans}.`);
    },
    () => {
      const N = R(60, 999);
      const ans = N < 10 ? N : N < 100 ? 9 + 2 * (N - 9) : 9 + 180 + 3 * (N - 99);
      return build(`Viết liên tiếp các số tự nhiên từ 1 đến ${N} thì phải viết tất cả bao nhiêu chữ số?`, ans, [ans + 9, ans - 9, 3 * N, ans + 1], `Từ 1→9: 9 chữ số; từ 10→99: 90·2 = 180 chữ số${N >= 100 ? `; từ 100→${N}: ${N - 99}·3 = ${3 * (N - 99)} chữ số` : ''}. Tổng: ${ans}.`, near(ans, 20));
    },
    () => {
      const N = R(120, 450);
      const K = 9 + 180 + 3 * (N - 99);
      return build(`Để đánh số trang một cuốn nhật kí hải trình (bắt đầu từ trang 1) cần dùng tất cả ${K} chữ số. Cuốn nhật kí có bao nhiêu trang?`, N, [N + 3, N - 1, Math.round(K / 3), N + 30], `Trang 1–9 dùng 9 chữ số, trang 10–99 dùng 180 chữ số. Còn ${K} − 189 = ${K - 189} chữ số cho các trang có 3 chữ số ⇒ ${(K - 189) / 3} trang. Số trang: 99 + ${(K - 189) / 3} = ${N}.`, near(N, 15));
    },
    () => {
      const a = pick([2, 3]), n = R(10, 60);
      const ans = a === 2 ? `${sup(2, n + 1)} − 1` : `(${sup(3, n + 1)} − 1) : 2`;
      const opts = a === 2 ? [`${sup(2, n)} − 1`, sup(2, n + 1), `${sup(2, n + 1)} + 1`] : [`${sup(3, n + 1)} − 1`, `(${sup(3, n)} − 1) : 2`, `${sup(3, n + 1)} : 2`];
      return build(`Tính tổng S = 1 + ${a} + ${sup(a, 2)} + ${sup(a, 3)} + … + ${sup(a, n)}`, ans, opts, `Nhân hai vế với ${a}: ${a}S = ${a} + ${sup(a, 2)} + … + ${sup(a, n + 1)}. Lấy ${a}S − S = ${sup(a, n + 1)} − 1 ⇒ S = ${ans}.`);
    },
    () => {
      const pairs = [[2, 3, 3, 2], [2, 5, 5, 2], [3, 4, 4, 3], [5, 3, 11, 2], [2, 7, 5, 3], [3, 5, 5, 3]];
      const [a, p, b, q] = pick(pairs), k = R(10, 200);
      const A = a ** p, B = b ** q;
      const ans = A > B ? '&gt;' : '&lt;';
      return build(`So sánh: ${sup(a, p * k)} … ${sup(b, q * k)}`, ans, ['&gt;', '&lt;', '=', 'Không so sánh được'], `${sup(a, p * k)} = (${sup(a, p)})<sup>${k}</sup> = ${sup(A, k)} và ${sup(b, q * k)} = (${sup(b, q)})<sup>${k}</sup> = ${sup(B, k)}. Vì ${A} ${ans} ${B} nên ${sup(a, p * k)} ${ans} ${sup(b, q * k)}.`);
    },
    () => {
      const a = pick([2, 3, 5]), m = R(2, a === 2 ? 8 : 4);
      const val = (a + 1) * a ** m;
      return build(`Tìm số tự nhiên x biết: ${sup(a, 'x')} + ${sup(a, 'x+1')} = ${val}`, m, [m + 1, m - 1, m + 2, val / (a + 1)], `${sup(a, 'x')} + ${sup(a, 'x')}·${a} = ${sup(a, 'x')}·${a + 1} = ${val} ⇒ ${sup(a, 'x')} = ${val / (a + 1)} = ${sup(a, m)} ⇒ x = ${m}.`, () => R(0, 9));
    },
    () => {
      const N = R(10, 130);
      const ans = Math.floor(N / 5) + Math.floor(N / 25) + Math.floor(N / 125);
      return build(`Tích 1 · 2 · 3 · … · ${N} có tận cùng bằng bao nhiêu chữ số 0?`, ans, [Math.floor(N / 10), Math.floor(N / 5), ans + 1, ans - 1], `Mỗi chữ số 0 do một cặp 2·5 tạo ra; thừa số 5 ít hơn 2. Số thừa số 5: [${N}/5] + [${N}/25]${N >= 125 ? ` + [${N}/125]` : ''} = ${ans}.`, near(ans, 4));
    },
    () => {
      const d = R(2, 9), n = R(3, 6);
      const num = Number(String(d).repeat(n));
      const s = d * n;
      return build(`Số ${num} (gồm ${n} chữ số ${d}) chia cho 9 dư bao nhiêu?`, s % 9, [(s + 1) % 9, d, (s + 3) % 9, 0].filter((v, i, arr) => true), `Một số và tổng các chữ số của nó có cùng số dư khi chia cho 9. Tổng chữ số = ${d}·${n} = ${s}, chia 9 dư ${s % 9}.`, () => R(0, 8));
    },
  ],

  // ---------- Chia hết – Số nguyên tố ----------
  divisibility: [
    () => {
      const [a, b] = pick([[2, 3], [2, 5], [3, 5], [3, 7], [2, 7]]), N = R(50, 500);
      const ans = Math.floor(N / a) + Math.floor(N / b) - Math.floor(N / (a * b));
      return build(`Từ 1 đến ${N} có bao nhiêu số chia hết cho ${a} <b>hoặc</b> cho ${b}?`, ans, [Math.floor(N / a) + Math.floor(N / b), N - ans, Math.floor(N / (a * b)), ans + 1], `Chia hết cho ${a}: ${Math.floor(N / a)} số; cho ${b}: ${Math.floor(N / b)} số; cho cả hai (cho ${a * b}): ${Math.floor(N / (a * b))} số (bị đếm 2 lần). Kết quả: ${Math.floor(N / a)} + ${Math.floor(N / b)} − ${Math.floor(N / (a * b))} = ${ans}.`, near(ans, 10));
    },
    () => {
      const N = R(50, 300);
      const both = Math.floor(N / 2) + Math.floor(N / 3) - Math.floor(N / 6);
      const ans = N - both;
      return build(`Từ 1 đến ${N} có bao nhiêu số <b>không</b> chia hết cho 2 và cũng <b>không</b> chia hết cho 3?`, ans, [both, Math.floor(N / 6), ans + 1, N - Math.floor(N / 2)], `Số chia hết cho 2 hoặc 3: ${Math.floor(N / 2)} + ${Math.floor(N / 3)} − ${Math.floor(N / 6)} = ${both}. Còn lại: ${N} − ${both} = ${ans}.`, near(ans, 8));
    },
    () => {
      const a = R(2, 5), b = R(1, 3), c = R(0, 2);
      const n = 2 ** a * 3 ** b * 5 ** c;
      const ans = (a + 1) * (b + 1) * (c + 1);
      const f = [`2${a > 1 ? `<sup>${a}</sup>` : ''}`, `3${b > 1 ? `<sup>${b}</sup>` : ''}`, c ? `5${c > 1 ? `<sup>${c}</sup>` : ''}` : ''].filter(Boolean).join('·');
      return build(`Số ${n} có bao nhiêu ước?`, ans, [a * b * (c || 1), ans + 1, ans - 2, a + b + c + 1], `${n} = ${f}. Nếu n = p<sup>x</sup>·q<sup>y</sup>·r<sup>z</sup> thì số ước là (x+1)(y+1)(z+1) = ${[a + 1, b + 1, c + 1].join('·')} = ${ans}.`, near(ans, 4));
    },
    () => {
      const k = R(11, 60), sq = k * k;
      const bad = [1, 2, 3].map(() => { let v; do { v = R(150, 3600); } while (![2, 3, 7, 8].includes(v % 10)); return v; });
      return build('Số nào sau đây là <b>số chính phương</b>?', sq, bad, `${sq} = ${k}<sup>2</sup>. Các số còn lại tận cùng bằng 2, 3, 7 hoặc 8 nên không thể là số chính phương.`);
    },
    () => {
      const p = pick([3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]);
      const S = p + 2;
      return build(`Tổng của hai số nguyên tố bằng ${S}. Số lớn hơn là:`, p, [S - 1, S - 3, (S + 1) / 2, p + 2], `${S} là số lẻ ⇒ một số phải chẵn, tức là số 2. Số còn lại: ${S} − 2 = ${p}.`, near(p, 6));
    },
    factQ([
      ['Tìm số nguyên tố p sao cho p + 2 và p + 4 cũng là số nguyên tố.', 'p = 3', ['p = 5', 'p = 2', 'Không có'], 'p, p+2, p+4 chia cho 3 có 3 số dư khác nhau ⇒ một số chia hết cho 3, số đó phải bằng 3 ⇒ p = 3 (3, 5, 7).'],
      ['Tìm số nguyên tố p sao cho p + 1 cũng là số nguyên tố.', 'p = 2', ['p = 3', 'p = 5', 'Có vô số'], 'p và p+1 có một số chẵn ⇒ số đó là 2 ⇒ p = 2.'],
      ['Số nguyên tố p &gt; 3 khi chia cho 6 có thể có số dư là:', '1 hoặc 5', ['2 hoặc 4', '3', '0 hoặc 3'], 'Dư 0, 2, 4 ⇒ p chẵn; dư 3 ⇒ p ⋮ 3. Chỉ còn dư 1 hoặc 5.'],
      ['Tích của hai số tự nhiên liên tiếp luôn chia hết cho:', '2', ['3', '5', '4'], 'Trong hai số liên tiếp có một số chẵn.'],
      ['Tích của ba số tự nhiên liên tiếp luôn chia hết cho:', '6', ['4', '5', '9'], 'Trong 3 số liên tiếp có một số chẵn và một số chia hết cho 3.'],
      ['Một số chính phương chia cho 3 <b>không thể</b> có số dư là:', '2', ['0', '1', 'Cả 0 và 1'], 'n = 3k, 3k±1 ⇒ n² chia 3 dư 0 hoặc 1.'],
      ['Số tự nhiên nào có số ước là một số <b>lẻ</b>?', 'Số chính phương', ['Số nguyên tố', 'Số chẵn', 'Số lẻ'], 'Ước của n đi theo cặp (d, n/d); chỉ khi n là số chính phương mới có ước √n không có cặp.'],
    ]),
    () => {
      const k = pick([4, 8, 11, 25]);
      const tips = { 4: 'hai chữ số tận cùng tạo thành số chia hết cho 4', 8: 'ba chữ số tận cùng tạo thành số chia hết cho 8', 11: 'hiệu (tổng chữ số hàng lẻ − tổng chữ số hàng chẵn) chia hết cho 11', 25: 'hai chữ số tận cùng là 00, 25, 50 hoặc 75' };
      const good = numberWith((n) => n % k === 0, 1000, 99999);
      const bad = [1, 2, 3].map(() => numberWith((n) => n % k !== 0 && n % 2 === good % 2, 1000, 99999));
      return build(`Số nào sau đây chia hết cho ${k}?`, good, bad, `Dấu hiệu chia hết cho ${k}: ${tips[k]}. ${good} = ${k} · ${good / k}.`);
    },
    () => {
      const x = R(1, 9), y = R(0, 9);
      if ((x + y) % 9 === 0) return ADV.divisibility[0]();
      const a = (9 - ((x + y) % 9)) % 9;
      const num = `${x}${a}${y}0`;
      return build(`Tìm số <b>${x}a${y}b</b> chia hết cho cả 2, 5 và 9.`, num, [`${x}${(a + 3) % 10}${y}0`, `${x}${a}${y}5`, `${x}${(a + 1) % 10}${y}0`, `${x}${9 - a}${y}0`], `Chia hết cho 2 và 5 ⇒ b = 0. Chia hết cho 9 ⇒ ${x} + a + ${y} + 0 ⋮ 9 ⇒ a = ${a}. Số cần tìm: ${num}.`);
    },
    () => {
      const n = pick([12, 24, 36, 48, 60, 30, 42, 20, 40, 50, 18]);
      const cands = [3, 5, 7, 9, 11, 13, 15, 31, 63];
      const dividesA = (m) => { let s = 0; for (let i = 1; i <= n; i++) s = (s + powMod(2, i, m)) % m; return s === 0; };
      const yes = cands.filter(dividesA), no = cands.filter((m) => !dividesA(m));
      if (!yes.length || no.length < 3) return ADV.divisibility[0]();
      const ans = pick(yes);
      return build(`Cho A = 2 + ${sup(2, 2)} + ${sup(2, 3)} + … + ${sup(2, n)}. A chia hết cho số nào sau đây?`, ans, shuffle(no), `Nhóm các số hạng thích hợp: ví dụ (2 + ${sup(2, 2)}) = 2·3, (2 + ${sup(2, 2)} + ${sup(2, 3)}) = 2·7, (2 + … + ${sup(2, 4)}) = 2·15. Với ${n} số hạng, A chia hết cho ${yes.join(', ')}.`);
    },
  ],

  // ---------- Ước – Bội – ƯCLN – BCNN ----------
  gcdlcm: [
    () => {
      const [a, b, c] = pick([[2, 3, 4], [3, 4, 5], [4, 5, 6], [2, 3, 5], [3, 5, 7], [4, 6, 9]]);
      const L = lcm(lcm(a, b), c), r = R(1, Math.min(a, b, c) - 1);
      const ans = L + r;
      return build(`Tìm số tự nhiên nhỏ nhất (lớn hơn ${r}) mà khi chia cho ${a}, ${b}, ${c} đều dư ${r}.`, ans, [L, L - r, a * b * c + r, 2 * L + r], `Số cần tìm trừ đi ${r} thì chia hết cho ${a}, ${b}, ${c} ⇒ là BCNN(${a}, ${b}, ${c}) = ${L}. Vậy số đó là ${L} + ${r} = ${ans}.`, near(ans, 10));
    },
    () => {
      const ks = pick([[2, 3, 4, 5], [3, 4, 5], [2, 3, 4], [4, 5, 6], [3, 4, 6]]);
      const L = ks.reduce(lcm);
      const ans = L - 1;
      return build(`Tìm số tự nhiên nhỏ nhất khi chia cho ${ks.join(', ')} thì được số dư lần lượt là ${ks.map((k) => k - 1).join(', ')}.`, ans, [L, L + 1, ks.reduce((x, y) => x * y) - 1, 2 * L - 1], `Số đó cộng thêm 1 thì chia hết cho ${ks.join(', ')} ⇒ bằng BCNN = ${L}. Số cần tìm: ${L} − 1 = ${ans}.`, near(ans, 10));
    },
    () => {
      const g = R(6, 15), [x, y] = coprimePair(7);
      const r1 = R(1, g - 1), r2 = R(1, g - 1);
      const a = g * x + r1, b = g * y + r2;
      if (gcd(a - r1, b - r2) !== g) return ADV.gcdlcm[0]();
      return build(`Thuyền trưởng có ${a} đồng vàng và ${b} viên ngọc, chia đều cho các thủy thủ thì thừa ${r1} đồng vàng và ${r2} viên ngọc. Có <b>nhiều nhất</b> bao nhiêu thủy thủ?`, g, [gcd(a, b) === g ? g + 1 : gcd(a, b), g * 2, r1 + r2, g - 1], `Số thủy thủ là ước chung của ${a} − ${r1} = ${a - r1} và ${b} − ${r2} = ${b - r2}, lớn hơn ${Math.max(r1, r2)}. Nhiều nhất: ƯCLN(${a - r1}, ${b - r2}) = ${g}.`, near(g, 5));
    },
    () => {
      const g = R(2, 9), [x, y] = coprimePair(7);
      const a = g * x, b = g * y, L = g * x * y;
      return build(`Biết ƯCLN(a, b) = ${g}, BCNN(a, b) = ${L} và a = ${a}. Tìm b.`, b, [L / g, L - a, a * g, b + g], `a · b = ƯCLN · BCNN ⇒ b = ${g} · ${L} : ${a} = ${b}.`, near(b, 10));
    },
    () => {
      const a = pick([12, 15, 18, 20, 24, 30, 40]), b = pick([16, 20, 25, 36, 45, 50].filter((v) => v !== a));
      const L = lcm(a, b), h0 = R(6, 8);
      const total = h0 * 60 + L, hh = Math.floor(total / 60) % 24, mm = total % 60;
      const f = (h, m) => `${h} giờ ${String(m).padStart(2, '0')} phút`;
      return build(`Lúc ${h0} giờ sáng, hai tàu cùng rời cảng. Tàu A cứ ${a} phút quay về cảng một lần, tàu B cứ ${b} phút. Lần đầu tiên hai tàu cùng về cảng là lúc:`, f(hh, mm), [f(Math.floor((h0 * 60 + a * b) / 60) % 24, (h0 * 60 + a * b) % 60), f(Math.floor((h0 * 60 + gcd(a, b)) / 60), (h0 * 60 + gcd(a, b)) % 60), f(hh + 1, mm)], `Thời gian = BCNN(${a}, ${b}) = ${L} phút ⇒ lúc ${f(hh, mm)}.`);
    },
    () => {
      const a = pick([3, 4, 6, 7, 9, 12]), m = R(20, 200), n = m + R(50, 300);
      const ans = Math.floor(n / a) - Math.floor((m - 1) / a);
      return build(`Có bao nhiêu bội của ${a} nằm trong đoạn từ ${m} đến ${n}?`, ans, [Math.floor((n - m) / a), ans + 1, Math.floor(n / a), ans - 1], `Số bội của ${a} từ 1 đến ${n}: ${Math.floor(n / a)}; từ 1 đến ${m - 1}: ${Math.floor((m - 1) / a)}. Hiệu: ${ans}.`, near(ans, 5));
    },
    factQ([
      ['Với mọi số tự nhiên n, ƯCLN(n, n + 1) bằng:', '1', ['n', '2', 'n + 1'], 'Gọi d là ước chung ⇒ d | (n+1) − n = 1 ⇒ d = 1.'],
      ['Với mọi số tự nhiên n, ƯCLN(2n + 1, 2n + 3) bằng:', '1', ['2', '3', '2n + 1'], 'd | (2n+3) − (2n+1) = 2, mà 2n+1 lẻ ⇒ d = 1.'],
      ['Với mọi số tự nhiên n, ƯCLN(n, 2n + 1) bằng:', '1', ['n', '2', 'Phụ thuộc vào n'], 'd | n ⇒ d | 2n; d | 2n+1 ⇒ d | 1.'],
      ['Nếu ƯCLN(a, b) = 1 thì BCNN(a, b) bằng:', 'a · b', ['1', 'a + b', 'Số lớn hơn'], 'Vì a · b = ƯCLN · BCNN = 1 · BCNN.'],
      ['Hai số tự nhiên liên tiếp có BCNN bằng:', 'Tích của chúng', ['Tổng của chúng', 'Số lớn hơn', '1'], 'Hai số liên tiếp nguyên tố cùng nhau ⇒ BCNN = tích.'],
    ]),
  ],

  // ---------- Số nguyên ----------
  integers: [
    () => {
      const n = R(20, 400);
      const ans = n % 2 === 0 ? -n / 2 : (n + 1) / 2;
      return build(`Tính S = 1 − 2 + 3 − 4 + … ${n % 2 ? '+' : '−'} ${n}`, ans, [-ans, n, n % 2 ? -(n - 1) / 2 : n / 2 + 1, 0], n % 2 === 0 ? `Ghép thành ${n / 2} cặp (1 − 2), (3 − 4), …, mỗi cặp bằng −1 ⇒ S = −${n / 2}.` : `Ghép ${(n - 1) / 2} cặp đầu, mỗi cặp bằng −1, cộng thêm số cuối ${n}: S = −${(n - 1) / 2} + ${n} = ${ans}.`, near(ans, 5));
    },
    () => {
      const a = R(1, 15), b = R(1, 15);
      return build(`Tìm x biết: (x − ${a}) · (x + ${b}) = 0`, `x = ${a} hoặc x = −${b}`, [`x = −${a} hoặc x = ${b}`, `x = ${a}`, `x = ${a} hoặc x = ${b}`], `Tích bằng 0 khi một thừa số bằng 0: x − ${a} = 0 ⇒ x = ${a}; x + ${b} = 0 ⇒ x = −${b}.`);
    },
    () => {
      const n = pick([4, 6, 8, 9, 10, 12, 15, 16, 18, 20]);
      const ans = 2 * numDivisors(n);
      return build(`Có bao nhiêu cặp số nguyên (x; y) thỏa mãn x · y = ${n}?`, ans, [numDivisors(n), ans / 2 + 1, ans + 2, ans - 2], `x là một ước nguyên của ${n} (kể cả ước âm): có ${numDivisors(n)} ước dương và ${numDivisors(n)} ước âm ⇒ ${ans} cặp.`, near(ans, 4));
    },
    () => {
      const k = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 13]);
      const m = k - 1, ans = 2 * numDivisors(m);
      return build(`Có bao nhiêu số nguyên n để (n + ${k}) chia hết cho (n + 1)?`, ans, [numDivisors(m), ans + 2, ans - 1, m], `n + ${k} = (n + 1) + ${m} ⇒ (n + 1) phải là ước nguyên của ${m}. ${m} có ${ans} ước nguyên ⇒ ${ans} giá trị n.`, near(ans, 3));
    },
    () => {
      const a = R(-15, 15), b = R(1, 20);
      return build(`Tìm x biết: |x − ${neg(a)}| = ${b}`.replace('− (', '− ('), `x = ${a + b} hoặc x = ${a - b}`, [`x = ${a + b}`, `x = ${b - a} hoặc x = ${-a - b}`, `x = ${a - b}`], `|x − ${neg(a)}| = ${b} ⇒ x − ${neg(a)} = ${b} hoặc x − ${neg(a)} = −${b} ⇒ x = ${a + b} hoặc x = ${a - b}.`);
    },
    () => {
      const n = R(3, 6);
      let p = 1; for (let i = 1; i <= n; i++) p *= -i;
      return build(`Tính: ${[...Array(n)].map((_, i) => `(−${i + 1})`).join(' · ')}`, p, [-p, p / n, -p + 1], `Có ${n} thừa số âm (${n % 2 ? 'lẻ' : 'chẵn'}) ⇒ tích ${p < 0 ? 'âm' : 'dương'}; giá trị tuyệt đối: ${n}! = ${Math.abs(p)} ⇒ ${p}.`, near(p, 10));
    },
    () => {
      const a = R(-25, -2), b = R(5, 40), c = b - R(1, 9);
      const ans = a * (b - c);
      return build(`Tính nhanh: ${neg(a)} · ${b} − ${neg(a)} · ${c}`, ans, [a * (b + c), -ans, a * b + c], `Đặt thừa số chung: ${neg(a)} · (${b} − ${c}) = ${neg(a)} · ${b - c} = ${ans}.`, near(ans, 20));
    },
    () => {
      const n = 2 * R(5, 75);
      return build(`Tính S = 2 − 4 + 6 − 8 + … + ${2 * n - 2} − ${2 * n}`, -n, [n, -2 * n, 2 * n, -n + 2], `Có ${n} số hạng, ghép thành ${n / 2} cặp (2 − 4), (6 − 8), …, mỗi cặp bằng −2 ⇒ S = ${n / 2} · (−2) = −${n}.`, near(-n, 6));
    },
  ],

  // ---------- Hình học trực quan ----------
  shapes: [
    () => {
      const a = R(3, 20), k = R(1, 5);
      const inc = k * (2 * a + k);
      return build(`Nếu tăng cạnh một hình vuông thêm ${k} cm thì diện tích tăng thêm ${inc} cm². Cạnh hình vuông ban đầu là:`, `${a} cm`, [`${a + k} cm`, `${inc / k} cm`, `${a - 1} cm`], `Phần tăng gồm 2 hình chữ nhật ${a}×${k} và 1 hình vuông ${k}×${k}: 2·${k}·a + ${k * k} = ${inc} ⇒ a = (${inc} − ${k * k}) : ${2 * k} = ${a} cm.`, () => `${R(2, 30)} cm`);
    },
    () => {
      const w = R(3, 20), d = R(2, 15), l = w + d;
      const P = 2 * (l + w);
      return build(`Một hình chữ nhật có chu vi ${P} m, chiều dài hơn chiều rộng ${d} m. Diện tích hình chữ nhật là:`, `${l * w} m²`, [`${(P / 4) ** 2} m²`, `${l * w + d} m²`, `${P * d} m²`], `Nửa chu vi: ${P / 2} m. Rộng = (${P / 2} − ${d}) : 2 = ${w} m; dài = ${l} m ⇒ S = ${l * w} m².`, () => `${l * w + R(-20, 20)} m²`);
    },
    () => {
      const w = R(2, 15), k = R(2, 5), l = k * w, P = 2 * (l + w);
      return build(`Một hình chữ nhật có chiều dài gấp ${k} lần chiều rộng và chu vi bằng ${P} cm. Diện tích là:`, `${l * w} cm²`, [`${w * w} cm²`, `${P * k} cm²`, `${l * w * 2} cm²`], `Nửa chu vi = ${P / 2} cm ứng với ${k + 1} phần bằng nhau ⇒ rộng = ${w} cm, dài = ${l} cm ⇒ S = ${l * w} cm².`, () => `${l * w + R(-15, 15)} cm²`);
    },
    () => {
      const n = R(2, 6);
      let ans = 0; for (let k = 1; k <= n; k++) ans += k * k;
      return build(`Một bảng ô vuông kích thước ${n} × ${n} (gồm ${n * n} ô vuông nhỏ). Có tất cả bao nhiêu hình vuông trên bảng?`, ans, [n * n, n * n + 1, ans + n, 2 * n * n], `Đếm theo cạnh: cạnh 1 có ${n}², cạnh 2 có ${n - 1}², … cạnh ${n} có 1² ⇒ ${[...Array(n)].map((_, i) => `${(n - i) ** 2}`).join(' + ')} = ${ans}.`, near(ans, 8));
    },
    () => {
      const n = R(3, 10);
      const ans = (n * (n + 1)) / 2;
      return build(`Một dải gồm ${n} ô vuông xếp thành một hàng. Có tất cả bao nhiêu hình chữ nhật (kể cả hình vuông) trong dải đó?`, ans, [n, 2 * n, n * n, ans - 1], `Mỗi hình chữ nhật xác định bởi 2 trong ${n + 1} vạch dọc: ${n + 1}·${n} : 2 = ${ans}.`, near(ans, 6));
    },
    () => {
      const a = R(10, 40), b = R(6, a - 2), w = R(1, 2);
      const ans = (a - 2 * w) * (b - 2 * w);
      return build(`Một khu vườn hình chữ nhật ${a} m × ${b} m. Người ta làm lối đi rộng ${w} m chạy sát xung quanh <b>bên trong</b> vườn. Diện tích phần còn lại để trồng cây là:`, `${ans} m²`, [`${(a - w) * (b - w)} m²`, `${a * b - 2 * w * (a + b)} m²`, `${a * b} m²`], `Phần trồng cây là hình chữ nhật (${a} − ${2 * w}) × (${b} − ${2 * w}) = ${a - 2 * w} × ${b - 2 * w} = ${ans} m².`, () => `${ans + R(-30, 30)} m²`);
    },
    () => {
      const a = R(3, 15), h = R(2, a - 1);
      return build(`Một hình thoi có chu vi ${4 * a} cm và chiều cao ${h} cm. Diện tích hình thoi là:`, `${a * h} cm²`, [`${4 * a * h} cm²`, `${(a * h) / 2} cm²`, `${a * a} cm²`], `Hình thoi cũng là hình bình hành: cạnh = ${4 * a} : 4 = ${a} cm ⇒ S = cạnh · chiều cao = ${a}·${h} = ${a * h} cm².`, () => `${a * h + R(-10, 10)} cm²`);
    },
    () => {
      const a = R(2, 12), k = pick([2, 3, 4]);
      return build(`Ghép ${k} hình vuông cạnh ${a} cm thành một hàng để được một hình chữ nhật. Chu vi hình chữ nhật đó là:`, `${2 * (k * a + a)} cm`, [`${4 * a * k} cm`, `${k * a + a} cm`, `${2 * k * a} cm`], `Hình chữ nhật có dài ${k}·${a} = ${k * a} cm, rộng ${a} cm ⇒ C = 2·(${k * a} + ${a}) = ${2 * (k * a + a)} cm.`, () => `${R(10, 120)} cm`);
    },
  ],

  // ---------- Phân số ----------
  fractions: [
    () => {
      const n = R(5, 99);
      return build(`Tính: ${fr(1, '1·2')} + ${fr(1, '2·3')} + ${fr(1, '3·4')} + … + ${fr(1, `${n}·${n + 1}`)}`, fr(n, n + 1), [fr(1, n + 1), fr(n - 1, n), fr(n + 1, n + 2)], `Vì ${fr(1, 'k(k+1)')} = ${fr(1, 'k')} − ${fr(1, 'k+1')}, tổng = 1 − ${fr(1, 2)} + ${fr(1, 2)} − ${fr(1, 3)} + … − ${fr(1, n + 1)} = 1 − ${fr(1, n + 1)} = ${fr(n, n + 1)}.`);
    },
    () => {
      const n = R(4, 40), last = 2 * n + 1;
      return build(`Tính: ${fr(2, '1·3')} + ${fr(2, '3·5')} + ${fr(2, '5·7')} + … + ${fr(2, `${2 * n - 1}·${last}`)}`, fr(2 * n, last), [fr(n, last), fr(1, last), fr(2 * n - 1, last), fr(2 * n, last - 2)], `${fr(2, 'k(k+2)')} = ${fr(1, 'k')} − ${fr(1, 'k+2')} ⇒ tổng = 1 − ${fr(1, last)} = ${fr(2 * n, last)}.`);
    },
    () => {
      const n = R(4, 10), d = 2 ** n;
      return build(`Tính: ${fr(1, 2)} + ${fr(1, 4)} + ${fr(1, 8)} + … + ${fr(1, d)}`, fr(d - 1, d), [fr(1, d), fr(n, d), '1', fr(d + 1, d)], `Mỗi lần cộng thêm, phần còn thiếu để đủ 1 giảm một nửa: tổng = 1 − ${fr(1, d)} = ${fr(d - 1, d)}.`);
    },
    () => {
      const [a, b] = pick([[2, 3], [3, 6], [4, 12], [3, 4], [2, 6], [6, 12], [4, 6], [5, 20], [10, 15]]);
      return build(`Vòi A chảy một mình đầy bể trong ${a} giờ, vòi B chảy một mình đầy bể trong ${b} giờ. Nếu mở cả hai vòi thì sau bao lâu đầy bể?`, `${frS(a * b, a + b)} giờ`, [`${(a + b) / 2} giờ`, `${frS(a + b, a * b)} giờ`, `${a + b} giờ`], `Mỗi giờ: A chảy ${fr(1, a)} bể, B chảy ${fr(1, b)} bể, cả hai chảy ${frS(a + b, a * b)} bể ⇒ thời gian = 1 : ${frS(a + b, a * b)} = ${frS(a * b, a + b)} giờ.`);
    },
    () => {
      const a = pick([2, 3, 4, 5]), b = pick([2, 3, 4, 5]), T = a * b * R(2, 12);
      const d1 = T / a, rest = T - d1, d2 = rest / b, rem = rest - d2;
      return build(`Một thủy thủ đọc cuốn sách: ngày đầu đọc ${fr(1, a)} số trang, ngày thứ hai đọc ${fr(1, b)} số trang <b>còn lại</b>, cuối cùng còn ${rem} trang. Cuốn sách có bao nhiêu trang?`, T, [rem * a, rem * b, T + rem, rem + d1], `Sau ngày 1 còn ${fr(a - 1, a)} sách; sau ngày 2 còn ${fr(a - 1, a)} · ${fr(b - 1, b)} = ${frS((a - 1) * (b - 1), a * b)} sách = ${rem} trang ⇒ cả cuốn: ${rem} : ${frS((a - 1) * (b - 1), a * b)} = ${T} trang.`, near(T, 20));
    },
    () => {
      const n = R(20, 3000);
      return build(`So sánh: ${fr(n, n + 1)} … ${fr(n + 1, n + 2)}`, '&lt;', ['&gt;', '&lt;', '=', 'Không so sánh được'], `So sánh phần bù tới 1: 1 − ${fr(n, n + 1)} = ${fr(1, n + 1)} &gt; ${fr(1, n + 2)} = 1 − ${fr(n + 1, n + 2)}. Phần bù lớn hơn thì phân số nhỏ hơn ⇒ ${fr(n, n + 1)} &lt; ${fr(n + 1, n + 2)}.`);
    },
    () => {
      const a = R(5, 40), b = R(5, 40);
      return build(`So sánh: ${fr(a, 2 * a + 1)} … ${fr(b, 2 * b - 1)}`, '&lt;', ['&gt;', '&lt;', '=', 'Không so sánh được'], `Dùng phân số trung gian ${fr(1, 2)}: ${fr(a, 2 * a + 1)} &lt; ${fr(a, 2 * a)} = ${fr(1, 2)} = ${fr(b, 2 * b)} &lt; ${fr(b, 2 * b - 1)}.`);
    },
    () => {
      let a, b; do { a = R(1, 9); b = R(2, 12); } while (gcd(a, b) !== 1 || a === b);
      const k = R(2, 12), S = k * (a + b);
      return build(`Tìm phân số bằng ${fr(a, b)} và có tổng của tử và mẫu bằng ${S}.`, fr(k * a, k * b), [fr(k * a + 1, k * b - 1), fr(k * b, k * a), fr(a * S / (a + b) + 2, b * S / (a + b) - 2), fr(k * a - a, k * b + a)], `Phân số cần tìm có dạng ${fr(`${a}k`, `${b}k`)}; ${a}k + ${b}k = ${S} ⇒ k = ${k} ⇒ ${fr(k * a, k * b)}.`);
    },
  ],

  // ---------- Số thập phân & Phần trăm ----------
  decimals: [
    () => {
      const p = pick([10, 20, 30, 40, 50]);
      const d = (p * p) / 100;
      return build(`Giá một thanh kiếm tăng ${p}%, sau đó lại giảm ${p}%. So với giá ban đầu, giá mới:`, `Giảm ${dec(d)}%`, ['Không đổi', `Tăng ${dec(d)}%`, `Giảm ${p}%`, `Giảm ${2 * p}%`], `Giá mới = giá cũ · ${dec(1 + p / 100)} · ${dec(1 - p / 100)} = giá cũ · ${dec(1 - d / 100, 4)} ⇒ giảm ${dec(d)}%.`);
    },
    () => {
      const p = pick([10, 20, 25, 50]), q = pick([10, 20, 30, 40]);
      const t = p + q - (p * q) / 100;
      return build(`Một món hàng được giảm giá ${p}%, sau đó giảm tiếp ${q}% trên giá mới. Tổng cộng món hàng được giảm bao nhiêu phần trăm so với giá gốc?`, `${dec(t)}%`, [`${p + q}%`, `${dec((p * q) / 100)}%`, `${Math.abs(p - q) || 5}%`], `Giá cuối = gốc · ${dec(1 - p / 100)} · ${dec(1 - q / 100)} = gốc · ${dec((1 - p / 100) * (1 - q / 100), 4)} ⇒ giảm ${dec(t)}%.`, () => `${R(5, 70)}%`);
    },
    () => {
      const [m, w] = pick([[10, 40], [20, 80], [15, 85], [5, 45], [30, 120], [25, 75], [6, 194]]);
      const p = (100 * m) / (m + w);
      return build(`Hòa tan ${m} g muối vào ${w} g nước. Tỉ số phần trăm muối trong dung dịch là:`, `${dec(p)}%`, [`${dec((100 * m) / w)}%`, `${m}%`, `${dec(100 - p)}%`], `Khối lượng dung dịch = ${m} + ${w} = ${m + w} g ⇒ ${m} : ${m + w} · 100% = ${dec(p)}%.`, () => `${R(1, 60)}%`);
    },
    () => {
      const [A, p, W] = pick([[200, 10, 50], [300, 20, 100], [400, 15, 200], [100, 20, 100], [500, 8, 300], [600, 10, 200]]);
      const salt = (A * p) / 100, np = (100 * salt) / (A + W);
      return build(`Có ${A} g nước muối chứa ${p}% muối. Đổ thêm ${W} g nước lọc. Tỉ lệ muối trong dung dịch mới là:`, `${dec(np)}%`, [`${p}%`, `${dec((100 * salt) / W)}%`, `${dec(p - (W / A) * p / 2)}%`, `${dec(np + 2)}%`], `Lượng muối không đổi: ${A}·${p}% = ${dec(salt)} g. Dung dịch mới: ${A + W} g ⇒ ${dec(salt)} : ${A + W} · 100% = ${dec(np)}%.`);
    },
    () => {
      const P = pick([10, 20, 50, 100]) * 1000000, r = pick([5, 6, 8, 10]);
      const y1 = P * (1 + r / 100), y2 = Math.round(y1 * (1 + r / 100));
      const f = (v) => Math.round(v).toLocaleString('vi-VN') + 'đ';
      return build(`Gửi ${f(P)} với lãi suất ${r}%/năm, tiền lãi năm đầu được nhập vào vốn (lãi kép). Sau 2 năm, tổng số tiền nhận được là:`, f(y2), [f(P * (1 + (2 * r) / 100)), f(y1), f(P + (P * r) / 100 * 3)], `Sau năm 1: ${f(P)} · ${dec(1 + r / 100)} = ${f(y1)}. Sau năm 2: ${f(y1)} · ${dec(1 + r / 100)} = ${f(y2)}.`);
    },
    () => {
      const a = pick([30, 40, 45, 60, 75]), b = pick([10, 15, 20, 25].filter((v) => v < a)), N = pick([200, 300, 400, 600, 800, 1000]);
      const X = ((a - b) * N) / 100;
      return build(`${a}% của một số lớn hơn ${b}% của chính số đó là ${dec(X)}. Số đó là:`, N, [X, N / 2, (X * 100) / a, N + 100], `(${a}% − ${b}%) của số đó = ${a - b}% của số đó = ${dec(X)} ⇒ số đó = ${dec(X)} : ${a - b}% = ${N}.`, near(N, 100));
    },
    () => {
      const n = R(3, 6), avg = R(10, 16) / 2;
      const target = Math.min(10, avg + pick([0.5, 1]));
      const need = (n + 1) * target - n * avg;
      if (need > 10 || need < 0) return ADV.decimals[0]();
      return build(`Trung bình cộng điểm ${n} bài kiểm tra của Minh là ${dec(avg)}. Bài thứ ${n + 1} Minh cần được bao nhiêu điểm để trung bình cộng ${n + 1} bài là ${dec(target)}?`, dec(need), [dec(target), dec(need - 1), dec(Math.min(10, need + 0.5)), dec(avg + 1)], `Tổng điểm cần có: ${n + 1}·${dec(target)} = ${dec((n + 1) * target)}. Đã có: ${n}·${dec(avg)} = ${dec(n * avg)}. Bài ${n + 1} cần: ${dec(need)} điểm.`);
    },
    () => {
      const v = pick([18, 24, 30, 36, 40]), t = pick([1.5, 2.5, 0.75, 1.25, 3.5]);
      return build(`Một chiếc tàu đi với vận tốc ${v} km/h trong ${dec(t)} giờ. Quãng đường tàu đi được là:`, `${dec(v * t)} km`, [`${dec(v / t)} km`, `${dec(v + t)} km`, `${dec(v * t * 10)} km`], `Quãng đường = vận tốc · thời gian = ${v} · ${dec(t)} = ${dec(v * t)} km.`, () => `${dec(v * t + R(1, 9))} km`);
    },
  ],

  // ---------- Điểm, đường thẳng, góc ----------
  geometry: [
    () => {
      const n = R(4, 20);
      const ans = (n * (n - 1)) / 2;
      return build(`Vẽ ${n} đường thẳng phân biệt, không có hai đường nào song song và không có ba đường nào cùng đi qua một điểm. Có bao nhiêu giao điểm?`, ans, [n * (n - 1), n, ans + n, ans - 1], `Mỗi đường cắt ${n - 1} đường còn lại; mỗi giao điểm được đếm 2 lần ⇒ ${n}·${n - 1} : 2 = ${ans}.`, near(ans, 10));
    },
    () => {
      const n = R(5, 20), A = (n * (n - 1)) / 2;
      return build(`Một số đường thẳng (không có hai đường nào song song, không có ba đường nào đồng quy) tạo ra đúng ${A} giao điểm. Có bao nhiêu đường thẳng?`, n, [n + 1, n - 1, A / 2 | 0, 2 * n], `n(n − 1) : 2 = ${A} ⇒ n(n − 1) = ${2 * A} = ${n}·${n - 1} ⇒ n = ${n}.`, near(n, 4));
    },
    () => {
      const n = R(6, 15), k = R(3, Math.min(6, n - 2));
      const ans = (n * (n - 1)) / 2 - (k * (k - 1)) / 2 + 1;
      return build(`Cho ${n} điểm, trong đó có đúng ${k} điểm thẳng hàng (ngoài ra không có 3 điểm nào khác thẳng hàng). Vẽ được bao nhiêu đường thẳng đi qua 2 trong ${n} điểm?`, ans, [(n * (n - 1)) / 2, ans - 1, ans + k, (n * (n - 1)) / 2 - (k * (k - 1)) / 2], `Nếu không có 3 điểm thẳng hàng: ${n}·${n - 1}:2 = ${(n * (n - 1)) / 2} đường. ${k} điểm thẳng hàng lẽ ra cho ${(k * (k - 1)) / 2} đường nhưng thực tế chỉ 1 ⇒ ${(n * (n - 1)) / 2} − ${(k * (k - 1)) / 2} + 1 = ${ans}.`, near(ans, 8));
    },
    () => {
      const a = R(1, 12), b = a + R(2, 12) * 2;
      return build(`Trên tia Ox lấy hai điểm A, B sao cho OA = ${a} cm, OB = ${b} cm. Gọi M là trung điểm của AB. Độ dài OM là:`, `${(a + b) / 2} cm`, [`${(b - a) / 2} cm`, `${b - a} cm`, `${a + b} cm`], `A nằm giữa O và B nên AB = ${b} − ${a} = ${b - a} cm, AM = ${(b - a) / 2} cm ⇒ OM = OA + AM = ${a} + ${(b - a) / 2} = ${(a + b) / 2} cm.`, () => `${R(1, 30)} cm`);
    },
    () => {
      const a = R(2, 15), b = R(2, 15);
      return build(`Vẽ hai tia đối nhau Ox và Ox'. Lấy A ∈ Ox, B ∈ Ox' với OA = ${a} cm, OB = ${b} cm. Độ dài AB là:`, `${a + b} cm`, [`${Math.abs(a - b) || 1} cm`, `${a * b} cm`, `${(a + b) / 2} cm`], `Hai tia đối nhau ⇒ O nằm giữa A và B ⇒ AB = OA + OB = ${a + b} cm.`, () => `${R(1, 30)} cm`);
    },
    () => {
      const h = R(1, 11), m = pick([10, 20, 30, 40, 50]);
      let ang = Math.abs(30 * h - 5.5 * m); if (ang > 180) ang = 360 - ang;
      return build(`Lúc ${h} giờ ${m} phút, góc nhỏ hơn tạo bởi kim giờ và kim phút là:`, `${ang}°`, [`${Math.abs(30 * h - 6 * m) > 180 ? 360 - Math.abs(30 * h - 6 * m) : Math.abs(30 * h - 6 * m)}°`, `${360 - ang}°`, `${ang + 15}°`, `${Math.abs(ang - 30)}°`], `Mỗi phút kim phút quay 6°, kim giờ quay 0,5°. Kim phút: ${6 * m}°, kim giờ: ${30 * h} + ${0.5 * m} = ${30 * h + 0.5 * m}° (tính từ số 12) ⇒ góc = ${ang}°.`);
    },
    () => {
      const n = R(4, 12), A = (n * (n - 1)) / 2;
      return build(`Vẽ một số tia chung gốc O (không có tia nào trùng nhau) thì đếm được tất cả ${A} góc. Có bao nhiêu tia?`, n, [n + 1, n - 1, A / 2 | 0], `Số góc = n(n − 1) : 2 = ${A} ⇒ n(n − 1) = ${2 * A} = ${n}·${n - 1} ⇒ n = ${n}.`, near(n, 4));
    },
    () => {
      const n = R(4, 12);
      const ans = (n * (n - 1) * (n - 2)) / 6;
      return build(`Cho ${n} điểm, không có 3 điểm nào thẳng hàng. Có bao nhiêu tam giác có 3 đỉnh là 3 trong ${n} điểm đó?`, ans, [(n * (n - 1)) / 2, n * (n - 1) * (n - 2), ans + n, ans - 1], `Chọn đỉnh thứ nhất: ${n} cách, thứ hai: ${n - 1}, thứ ba: ${n - 2}; mỗi tam giác bị đếm 6 lần ⇒ ${n}·${n - 1}·${n - 2} : 6 = ${ans}.`, near(ans, 10));
    },
  ],

  // ---------- Thống kê & Xác suất ----------
  statistics: [
    () => {
      const n = pick([20, 40, 50]), k = R(3, n - 3), N = pick([200, 400, 500, 1000]);
      const ans = (N * k) / n;
      if (!Number.isInteger(ans)) return ADV.statistics[1]();
      return build(`Gieo một con xúc xắc ${n} lần thì có ${k} lần ra mặt 6 chấm. Dựa vào xác suất thực nghiệm, nếu gieo ${N} lần thì dự đoán có khoảng bao nhiêu lần ra mặt 6 chấm?`, ans, [N / 6 | 0, k * (N / n) + k, N - ans, k * 10], `Xác suất thực nghiệm: ${frS(k, n)}. Dự đoán: ${N} · ${frS(k, n)} = ${ans} lần.`, near(ans, 15));
    },
    () => {
      const s = R(2, 12);
      let cnt = 0; const pairs = [];
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) { cnt++; pairs.push(`(${a};${b})`); }
      return build(`Gieo đồng thời hai con xúc xắc (một xanh, một đỏ). Có bao nhiêu kết quả có tổng số chấm bằng ${s}?`, cnt, [cnt + 1, cnt - 1 || 7, 36, Math.ceil(cnt / 2)], `Các kết quả (xanh; đỏ): ${pairs.join(', ')} ⇒ ${cnt} kết quả.`, () => R(0, 8));
    },
    () => {
      const q = pick([
        ['Tung đồng thời hai đồng xu. Có bao nhiêu kết quả có thể xảy ra?', '4', ['2', '3', '6'], 'SS, SN, NS, NN ⇒ 4 kết quả.'],
        ['Gieo đồng thời hai con xúc xắc. Có bao nhiêu kết quả có thể xảy ra?', '36', ['12', '6', '21'], 'Mỗi con có 6 kết quả ⇒ 6 · 6 = 36.'],
        ['Tung đồng xu 3 lần liên tiếp. Có bao nhiêu kết quả có thể xảy ra?', '8', ['3', '6', '9'], 'Mỗi lần 2 khả năng ⇒ 2·2·2 = 8.'],
        ['Tung hai đồng xu. Có bao nhiêu kết quả có đúng một mặt ngửa?', '2', ['1', '3', '4'], 'SN và NS ⇒ 2 kết quả.'],
        ['Gieo hai xúc xắc. Có bao nhiêu kết quả hai mặt có số chấm bằng nhau?', '6', ['1', '12', '36'], '(1;1), (2;2), …, (6;6) ⇒ 6 kết quả.'],
      ]);
      return build(q[0], q[1], q[2], q[3]);
    },
    () => {
      const N = R(15, 60), k = pick([2, 3, 4, 5]);
      const ans = Math.floor(N / k);
      return build(`Một hộp có ${N} thẻ ghi các số 1, 2, 3, …, ${N}. Rút ngẫu nhiên một thẻ. Có bao nhiêu kết quả làm cho sự kiện "số trên thẻ chia hết cho ${k}" xảy ra?`, ans, [ans + 1, N - ans, ans - 1, Math.ceil(N / k) + 1], `Các bội của ${k} từ 1 đến ${N}: ${k}, ${2 * k}, …, ${ans * k} ⇒ ${ans} kết quả.`, near(ans, 4));
    },
    () => {
      const names = ['Hải Âu', 'Cá Mập', 'Rồng Biển', 'Sao Mai'];
      const vals = names.map(() => R(8, 60)); const miss = R(0, 3);
      const total = vals.reduce((a, b) => a + b, 0);
      const tbl = table(['Tàu', 'Số cá'], names.map((n, i) => [n, i === miss ? '?' : vals[i]]));
      return build(`Bốn tàu bắt được tổng cộng ${total} con cá:${tbl}Số cá của tàu ${names[miss]} là:`, vals[miss], [vals[miss] + 5, vals[miss] - 3, total - vals[(miss + 1) % 4]], `${total} − (${vals.filter((_, i) => i !== miss).join(' + ')}) = ${vals[miss]}.`, near(vals[miss], 8));
    },
    () => {
      const k = pick([2, 4, 6, 10, 20]), m = R(2, 6);
      const ans = m * k + k / 2;
      return build(`Trong biểu đồ tranh, mỗi biểu tượng ⚓ ứng với ${k} chuyến tàu. Hàng tháng Ba có ${'⚓'.repeat(m)} và <b>nửa</b> biểu tượng ⚓. Tháng Ba có bao nhiêu chuyến tàu?`, ans, [m * k, (m + 1) * k, m + 0.5, ans + k], `${m} biểu tượng = ${m * k} chuyến, nửa biểu tượng = ${k / 2} chuyến ⇒ ${ans} chuyến.`, near(ans, 6));
    },
    () => {
      const n1 = pick([20, 25, 40, 50]), k1 = R(2, n1 - 2), n2 = pick([20, 25, 40, 50]), k2 = R(2, n2 - 2);
      if (k1 * n2 === k2 * n1) return ADV.statistics[3]();
      const better = k1 / n1 > k2 / n2 ? 'Lớp 6A' : 'Lớp 6B';
      return build(`Lớp 6A tung đồng xu ${n1} lần được ${k1} lần ngửa; lớp 6B tung ${n2} lần được ${k2} lần ngửa. Lớp nào có xác suất thực nghiệm ra mặt ngửa lớn hơn?`, better, ['Lớp 6A', 'Lớp 6B', 'Bằng nhau', 'Không so sánh được'], `6A: ${frS(k1, n1)} = ${dec(k1 / n1, 3)}; 6B: ${frS(k2, n2)} = ${dec(k2 / n2, 3)} ⇒ ${better}.`);
    },
  ],
};

// difficulty: 1 = quái thường, 2 = boss, 3 = thử thách nâng cao
function generateQuestion(topicKey, difficulty = 1) {
  const keys = topicKey === 'mixed' ? Object.keys(TOPICS) : [topicKey];
  const k = pick(keys);
  for (let i = 0; i < 10; i++) {
    try {
      const gens = difficulty >= 3 ? ADV[k] : TOPICS[k].gens;
      const q = pick(gens)(difficulty);
      if (q && q.answer >= 0 && q.choices.length === 4) return { ...q, topic: k };
    } catch (e) { console.warn(e); }
  }
  return { ...build('2 + 2 = ?', 4, [3, 5, 22], '2 + 2 = 4'), topic: k };
}

if (typeof module !== 'undefined') module.exports = { generateQuestion, TOPICS, ADV };
