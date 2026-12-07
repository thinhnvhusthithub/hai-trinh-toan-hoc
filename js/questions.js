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
  return { q, choices: choices.map(String), answer: choices.findIndex((c) => key(c) === key(correct)), explain };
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
    while (fs.length < 4) { const b = R(2, 12), a = R(1, b - 1); const v = a / b; if (!used.has(v.toFixed(5))) { used.add(v.toFixed(5)); fs.push([a, b]); } }
    const best = fs.reduce((m, f) => (f[0] / f[1] > m[0] / m[1] ? f : m));
    return build('Phân số nào <b>lớn nhất</b>?', fr(...best), fs.map((f) => fr(...f)), `Quy đồng mẫu rồi so sánh tử (hoặc so sánh giá trị): ${fr(...best)} ≈ ${dec(best[0] / best[1], 3)} là lớn nhất.`);
  },
  () => {
    const b = R(2, 9), q = R(1, 5), r = R(1, b - 1);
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
};

function generateQuestion(topicKey, difficulty = 1) {
  const keys = topicKey === 'mixed' ? Object.keys(TOPICS) : [topicKey];
  const k = pick(keys);
  for (let i = 0; i < 10; i++) {
    try {
      const q = pick(TOPICS[k].gens)(difficulty);
      if (q && q.answer >= 0 && q.choices.length === 4) return { ...q, topic: k };
    } catch (e) { console.warn(e); }
  }
  return { ...build('2 + 2 = ?', 4, [3, 5, 22], '2 + 2 = 4'), topic: k };
}

if (typeof module !== 'undefined') module.exports = { generateQuestion, TOPICS };
