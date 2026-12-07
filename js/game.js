// ===== Hải Trình Toán Học – logic trò chơi =====
(() => {
  const $ = (s) => document.querySelector(s);
  const SAVE_KEY = 'hai-trinh-toan-hoc-v1';

  // ---------- Lưu / tải ----------
  const newSave = (name) => ({
    name, lvl: 1, xp: 0, coins: 50, fruits: [], equipped: null, mastery: {},
    progress: ISLANDS.map(() => ({ mobs: [false, false, false], boss: false })),
    stats: {}, ship: { x: 150, y: 640 }, sound: true, totalCorrect: 0, totalAnswered: 0,
  });
  let S = null;
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch { /* không lưu được */ } };
  const load = () => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; } };

  // ---------- Âm thanh ----------
  let AC = null;
  function beep(freq = 440, dur = 0.12, type = 'square', vol = 0.06, slide = 0) {
    if (!S || !S.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.value = freq;
      if (slide) o.frequency.linearRampToValueAtTime(freq + slide, AC.currentTime + dur);
      g.gain.value = vol; g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + dur);
      o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + dur);
    } catch { /* ignore */ }
  }
  const sfx = {
    good: () => { beep(660, .1); setTimeout(() => beep(990, .15), 90); },
    bad: () => beep(180, .3, 'sawtooth', .07, -80),
    hit: () => beep(120, .15, 'triangle', .12, -60),
    win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .18, 'square', .06), i * 120)),
    coin: () => { beep(988, .08); setTimeout(() => beep(1319, .12), 70); },
    skill: () => beep(300, .5, 'sawtooth', .06, 900),
  };

  // ---------- Chỉ số nhân vật ----------
  const xpNeed = (lvl) => Math.round(40 * lvl ** 1.35);
  const fruit = () => (S.equipped ? FRUITS[S.equipped] : null);
  const masteryLvl = (f) => Math.min(20, Math.floor((S.mastery[f] || 0) / 10));
  const maxHp = () => Math.round((100 + (S.lvl - 1) * 20) * (S.equipped === 'dragon' ? 1.3 : 1));
  const baseAtk = () => 12 + (S.lvl - 1) * 4;
  const islandUnlocked = (i) => i === 0 || S.progress[i - 1].boss;

  function gainXp(x) {
    S.xp += x;
    let up = 0;
    while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; up++; }
    if (up) { toast(`🎉 LÊN CẤP ${S.lvl}! Máu và sức mạnh tăng!`); sfx.win(); }
  }

  // ---------- Màn hình ----------
  function show(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    $(id).classList.add('active');
    $('#toast').classList.add('hidden');
    worldActive = id === '#screen-world';
    if (worldActive) resizeCanvas();
  }

  let toastTimer;
  function toast(msg, ms = 2400) {
    const t = $('#toast'); t.innerHTML = msg; t.classList.remove('hidden');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), ms);
  }

  function updateHud() {
    $('#hud-name').textContent = '🏴‍☠️ ' + S.name;
    $('#hud-lvl').textContent = S.lvl;
    $('#hud-xp').style.width = (100 * S.xp / xpNeed(S.lvl)) + '%';
    $('#hud-xp-text').textContent = `${S.xp}/${xpNeed(S.lvl)} XP`;
    $('#hud-coins').textContent = S.coins;
    const f = fruit();
    $('#hud-fruit').textContent = f ? `${f.emoji} ${f.name} (Thông thạo ${masteryLvl(S.equipped)})` : '🍎 Chưa có trái';
    $('#btn-sound').textContent = S.sound ? '🔊' : '🔇';
  }

  // ---------- Modal ----------
  let onModalClose = null;
  function openModal(html, onClose = null) { onModalClose = onClose; $('#modal-body').innerHTML = html; $('#modal').classList.remove('hidden'); }
  function closeModal() { $('#modal').classList.add('hidden'); const f = onModalClose; onModalClose = null; if (f) f(); }
  $('#modal-close').onclick = closeModal;
  // Hộp thoại xác nhận trong trang (thay cho confirm())
  function askConfirm(msg, onYes, onNo = null) {
    openModal(`<div class="result"><h2>❓ Xác nhận</h2><p>${msg}</p>
      <div class="row" style="justify-content:center"><button class="btn danger" id="cf-yes">Đồng ý</button>
      <button class="btn ghost" id="cf-no">Hủy</button></div></div>`, onNo);
    $('#cf-yes').onclick = () => { onModalClose = null; closeModal(); onYes(); };
    $('#cf-no').onclick = closeModal;
  }
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });

  function openShop() {
    const cards = Object.entries(FRUITS).map(([k, f]) => {
      const owned = S.fruits.includes(k), eq = S.equipped === k;
      let btn;
      if (eq) btn = `<button class="btn small alt" disabled>✔ Đang dùng</button>`;
      else if (owned) btn = `<button class="btn small alt" data-equip="${k}">Ăn trái này</button>`;
      else btn = `<button class="btn small" data-buy="${k}" ${S.coins < f.price ? 'disabled' : ''}>Mua 💰${f.price}</button>`;
      return `<div class="fruit-card ${eq ? 'equipped' : ''}" style="background:linear-gradient(160deg,${f.color}33,#1d4e89)">
        <div class="fe">${f.emoji}</div><div class="fn">${f.name}</div>
        <div class="fd">🛡️ <b>Nội tại:</b> ${f.passive}<br/>💥 <b>Kỹ năng:</b> ${f.skill}${owned ? `<br/>⭐ Thông thạo: ${masteryLvl(k)}/20 (+${masteryLvl(k) * 2}% sát thương)` : ''}</div>
        ${btn}</div>`;
    }).join('');
    openModal(`<h2>🛒 Cửa hàng Trái Năng Lực</h2>
      <p class="muted">Bạn có 💰 <b>${S.coins}</b> vàng. Mỗi lúc chỉ dùng được <b>một</b> trái. Trả lời đúng khi dùng trái sẽ tăng <b>Thông thạo</b>.</p>
      <div class="fruit-grid">${cards}</div>`);
    $('#modal-body').querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.buy;
      if (S.coins < FRUITS[k].price) return;
      S.coins -= FRUITS[k].price; S.fruits.push(k); S.equipped = k;
      sfx.coin(); toast(`Bạn đã ăn ${FRUITS[k].emoji} ${FRUITS[k].name}!`);
      save(); updateHud(); openShop();
    }));
    $('#modal-body').querySelectorAll('[data-equip]').forEach((b) => (b.onclick = () => {
      S.equipped = b.dataset.equip; save(); updateHud(); openShop();
    }));
  }

  function openStats() {
    const rows = Object.entries(TOPICS).map(([k, t]) => {
      const st = S.stats[k] || { r: 0, t: 0 };
      const pct = st.t ? Math.round(100 * st.r / st.t) : 0;
      return `<div class="stat-row"><span>${t.name}</span><div class="bar"><div style="width:${pct}%"></div></div><span>${st.r}/${st.t} (${pct}%)</span></div>`;
    }).join('');
    const bosses = S.progress.filter((p) => p.boss).length;
    const acc = S.totalAnswered ? Math.round(100 * S.totalCorrect / S.totalAnswered) : 0;
    openModal(`<h2>📊 Thành tích của ${escapeHtml(S.name)}</h2>
      <p>⭐ Cấp độ: <b>${S.lvl}</b> · 👑 Boss đã hạ: <b>${bosses}/${ISLANDS.length}</b> · 🏅 Huy hiệu Bồi dưỡng: <b>${S.progress.filter((p) => p.elite).length}/${ISLANDS.length}</b> · ✅ Đúng: <b>${S.totalCorrect}/${S.totalAnswered}</b> câu (${acc}%)</p>
      <h4>Độ chính xác theo chủ đề</h4>${rows}
      <p class="muted">💡 Chủ đề nào thấp, hãy mở 📘 Sổ tay để ôn lại rồi quay lại đánh quái!</p>
      <hr style="border-color:#fff2"/><button class="btn small danger" id="btn-reset">🗑️ Xóa dữ liệu & chơi lại từ đầu</button>`);
    $('#btn-reset').onclick = () => {
      askConfirm('Xóa toàn bộ tiến trình?', () => { try { localStorage.removeItem(SAVE_KEY); } catch {} location.reload(); });
    };
  }

  function openBook(startIdx = null) {
    const avail = ISLANDS.filter((i) => islandUnlocked(i.id));
    const cur = startIdx ?? avail[avail.length - 1].id;
    const tabs = ISLANDS.map((i) => islandUnlocked(i.id)
      ? `<button class="btn small ${i.id === cur ? '' : 'ghost'}" data-tab="${i.id}">${i.emoji} ${i.name}</button>`
      : `<button class="btn small ghost" disabled>🔒 ???</button>`).join('');
    const adv = S.progress[cur].boss ? `<div class="adv-theory">${ISLANDS[cur].advTheory}</div>` : '<p class="muted">🔒 Hạ Boss của đảo này để mở phần <b>⭐ Nâng cao</b>.</p>';
    openModal(`<h2>📘 Sổ tay kiến thức</h2><div class="book-tabs">${tabs}</div><div>${ISLANDS[cur].theory}</div>${adv}`);
    $('#modal-body').querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => openBook(+b.dataset.tab)));
  }

  document.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => {
    ({ shop: openShop, stats: openStats, book: () => openBook() })[b.dataset.open]();
  }));
  $('#btn-sound').onclick = () => { S.sound = !S.sound; save(); updateHud(); };

  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // =====================================================
  //                    THẾ GIỚI BIỂN
  // =====================================================
  const canvas = $('#sea'), ctx = canvas.getContext('2d');
  const WORLD = { w: 1980, h: 720 };
  let worldActive = false, cam = { x: 0, y: 0, scale: 1 }, keys = {}, target = null, nearIsland = null, t0 = 0;
  const ship = { x: 150, y: 600, vx: 0, vy: 0, face: 1 };
  let chests = [], chestTimer = 0;

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
    // phóng to sao cho chiều cao thế giới vừa màn hình (ít nhất 0.55)
    cam.scale = Math.max(0.45, Math.min(1.3, rect.height / WORLD.h)) * dpr;
  }
  window.addEventListener('resize', () => worldActive && resizeCanvas());

  window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (worldActive && (e.key === 'Enter' || e.key.toLowerCase() === 'e') && nearIsland && $('#modal').classList.contains('hidden')) tryEnter(nearIsland);
    if (battle && !battle.locked && !$(`#b-choices .choice[data-c="${+e.key - 1}"]`)?.disabled && ['1', '2', '3', '4'].includes(e.key)) answer(+e.key - 1);
    if (battle && battle.waiting && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); continueAfterWrong(); }
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    target = { x: ((e.clientX - r.left) * dpr) / cam.scale + cam.x, y: ((e.clientY - r.top) * dpr) / cam.scale + cam.y };
  });

  function spawnChest() {
    for (let i = 0; i < 30; i++) {
      const c = { x: 80 + Math.random() * (WORLD.w - 160), y: 80 + Math.random() * (WORLD.h - 160), bob: Math.random() * 6 };
      if (Math.hypot(ship.x - c.x, ship.y - c.y) > 250 && ISLANDS.every((is) => Math.hypot(is.x - c.x, is.y - c.y) > 130)) { chests.push(c); return; }
    }
  }

  function update(dt) {
    const sp = 260;
    let ax = 0, ay = 0;
    if (keys['arrowleft'] || keys['a']) ax -= 1;
    if (keys['arrowright'] || keys['d']) ax += 1;
    if (keys['arrowup'] || keys['w']) ay -= 1;
    if (keys['arrowdown'] || keys['s']) ay += 1;
    if (ax || ay) target = null;
    if (target) {
      const dx = target.x - ship.x, dy = target.y - ship.y, d = Math.hypot(dx, dy);
      if (d < 6) target = null; else { ax = dx / d; ay = dy / d; }
    }
    const len = Math.hypot(ax, ay) || 1;
    ship.vx += ((ax / len) * sp - ship.vx) * Math.min(1, dt * 5);
    ship.vy += ((ay / len) * sp - ship.vy) * Math.min(1, dt * 5);
    let nx = ship.x + ship.vx * dt, ny = ship.y + ship.vy * dt;
    // không cho đi xuyên đảo
    for (const is of ISLANDS) {
      const d = Math.hypot(nx - is.x, ny - is.y);
      if (d < 88) { const k = 88 / d; nx = is.x + (nx - is.x) * k; ny = is.y + (ny - is.y) * k; }
    }
    ship.x = Math.max(30, Math.min(WORLD.w - 30, nx));
    ship.y = Math.max(30, Math.min(WORLD.h - 30, ny));
    if (Math.abs(ship.vx) > 10) ship.face = ship.vx > 0 ? 1 : -1;

    // đảo gần nhất
    let near = null;
    for (const is of ISLANDS) if (Math.hypot(ship.x - is.x, ship.y - is.y) < 140) near = is;
    if (near !== nearIsland) { nearIsland = near; renderDock(); }

    // rương báu
    chestTimer -= dt;
    if (chestTimer <= 0 && chests.length < 3) { spawnChest(); chestTimer = 18; }
    for (let i = chests.length - 1; i >= 0; i--) {
      if (Math.hypot(chests[i].x - ship.x, chests[i].y - ship.y) < 40) { chests.splice(i, 1); openChest(); break; }
    }

    // camera
    const vw = canvas.width / cam.scale, vh = canvas.height / cam.scale;
    cam.x = Math.max(0, Math.min(WORLD.w - vw, ship.x - vw / 2));
    cam.y = Math.max(0, Math.min(WORLD.h - vh, ship.y - vh / 2));
    if (vw > WORLD.w) cam.x = (WORLD.w - vw) / 2;
    if (vh > WORLD.h) cam.y = (WORLD.h - vh) / 2;
    S.ship = { x: Math.round(ship.x), y: Math.round(ship.y) };
  }

  function draw(time) {
    const W = canvas.width, H = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1e6fb8'); g.addColorStop(1, '#0d3b66');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(cam.scale, 0, 0, cam.scale, -cam.x * cam.scale, -cam.y * cam.scale);

    // sóng
    ctx.strokeStyle = '#ffffff22'; ctx.lineWidth = 2;
    for (let y = 20; y < WORLD.h; y += 46) {
      ctx.beginPath();
      for (let x = 0; x <= WORLD.w; x += 20) {
        const yy = y + Math.sin(x / 60 + time / 700 + y) * 5;
        x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // tuyến đường giữa các đảo
    ctx.setLineDash([10, 12]); ctx.strokeStyle = '#ffffff44'; ctx.lineWidth = 3;
    ctx.beginPath(); ISLANDS.forEach((is, i) => (i ? ctx.lineTo(is.x, is.y) : ctx.moveTo(is.x, is.y))); ctx.stroke();
    ctx.setLineDash([]);

    // đảo
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const is of ISLANDS) {
      const unlocked = islandUnlocked(is.id), done = S.progress[is.id].boss;
      ctx.fillStyle = '#ffffff33'; ctx.beginPath(); ctx.arc(is.x, is.y, 70 + Math.sin(time / 500 + is.id) * 3, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2d49b'; ctx.beginPath(); ctx.arc(is.x, is.y, 60, 0, 7); ctx.fill();
      ctx.fillStyle = unlocked ? is.color : '#556070'; ctx.beginPath(); ctx.arc(is.x, is.y - 4, 46, 0, 7); ctx.fill();
      ctx.font = '48px serif'; ctx.globalAlpha = unlocked ? 1 : 0.45; ctx.fillText(is.emoji, is.x, is.y - 6); ctx.globalAlpha = 1;
      if (!unlocked) { ctx.font = '30px serif'; ctx.fillText('🔒', is.x + 34, is.y - 38); }
      if (done) { ctx.font = '28px serif'; ctx.fillText('🚩', is.x + 36, is.y - 40); }
    }
    // rương
    ctx.font = '30px serif';
    for (const c of chests) ctx.fillText('🎁', c.x, c.y + Math.sin(time / 300 + c.bob) * 4);
    // điểm đến
    if (target) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(target.x, target.y, 10 + Math.sin(time / 150) * 3, 0, 7); ctx.stroke(); }
    // thuyền
    ctx.save(); ctx.translate(ship.x, ship.y + Math.sin(time / 300) * 3); ctx.scale(-ship.face, 1);
    ctx.font = '46px serif'; ctx.fillText('⛵', 0, 0);
    ctx.restore();
    ctx.font = 'bold 13px "Segoe UI", sans-serif'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.strokeText(S.name, ship.x, ship.y - 34); ctx.fillText(S.name, ship.x, ship.y - 34);
    // tên đảo vẽ sau cùng để luôn đọc được
    for (const is of ISLANDS) {
      const sub = `Lv ${is.lvl}+ · ${TOPICS[is.topic]?.name || 'Tổng ôn'}`;
      ctx.font = 'bold 17px "Segoe UI", sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = '#0b2545';
      ctx.strokeText(is.name, is.x, is.y + 80); ctx.fillStyle = '#fff'; ctx.fillText(is.name, is.x, is.y + 80);
      ctx.font = '13px "Segoe UI", sans-serif'; ctx.fillStyle = '#ffe9a8';
      ctx.strokeText(sub, is.x, is.y + 98); ctx.fillText(sub, is.x, is.y + 98);
    }
  }

  let saveTick = 0;
  function loop(time) {
    const dt = Math.min(0.05, (time - t0) / 1000 || 0); t0 = time;
    if (worldActive && $('#modal').classList.contains('hidden')) { update(dt); saveTick += dt; if (saveTick > 3) { saveTick = 0; save(); } }
    if (worldActive) draw(time);
    requestAnimationFrame(loop);
  }

  function renderDock() {
    const d = $('#dock');
    if (!nearIsland) { d.classList.add('hidden'); return; }
    const is = nearIsland, un = islandUnlocked(is.id);
    d.innerHTML = `<h3>${is.emoji} ${is.name}</h3>
      <p>Chủ đề: <b>${TOPICS[is.topic]?.name || 'Tổng ôn toàn bộ Toán 6'}</b> · Đề xuất Lv ${is.lvl}+</p>
      ${un ? `<button class="btn" id="dock-go">⚓ Lên đảo (Enter)</button>` : `<p>🔒 Hãy hạ Boss <b>${ISLANDS[is.id - 1].name}</b> để mở khóa!</p>`}`;
    d.classList.remove('hidden');
    if (un) $('#dock-go').onclick = () => tryEnter(is);
  }

  function tryEnter(is) {
    if (!islandUnlocked(is.id)) return;
    keys = {}; target = null; enterIsland(is.id);
  }

  // ---------- Rương báu: câu hỏi thưởng ----------
  function openChest() {
    keys = {}; target = null;
    const unlocked = ISLANDS.filter((i) => islandUnlocked(i.id) && i.topic !== 'mixed');
    const is = unlocked[Math.floor(Math.random() * unlocked.length)];
    const q = generateQuestion(is.topic, 1);
    const reward = 20 + is.id * 15;
    openModal(`<h2>🎁 Rương báu!</h2><p class="muted">Giải đúng để mở rương nhận 💰${reward} vàng (${TOPICS[q.topic].name})</p>
      <div class="question">${q.q}</div><div class="choices">${q.choices.map((c, i) => `<button class="choice" data-c="${i}"><span class="key">${i + 1}</span>${c}</button>`).join('')}</div>
      <div id="chest-fb" class="feedback hidden"></div>`);
    const btns = $('#modal-body').querySelectorAll('.choice');
    btns.forEach((b) => (b.onclick = () => {
      const i = +b.dataset.c; btns.forEach((x) => (x.disabled = true));
      btns[q.answer].classList.add('correct');
      recordStat(q.topic, i === q.answer);
      const fb = $('#chest-fb'); fb.classList.remove('hidden');
      if (i === q.answer) {
        S.coins += reward; sfx.coin(); fb.className = 'feedback good';
        fb.innerHTML = `✅ Chính xác! Nhận 💰${reward} vàng.<br/><button class="btn small" id="chest-ok">Tuyệt!</button>`;
      } else {
        b.classList.add('wrong'); sfx.bad(); fb.className = 'feedback bad';
        fb.innerHTML = `❌ Rương đã chìm mất… <br/>💡 ${q.explain}<br/><button class="btn small" id="chest-ok">Đã hiểu</button>`;
      }
      save(); updateHud();
      $('#chest-ok').onclick = closeModal;
    }));
  }

  function recordStat(topic, ok) {
    S.stats[topic] = S.stats[topic] || { r: 0, t: 0 };
    S.stats[topic].t++; S.totalAnswered++;
    if (ok) { S.stats[topic].r++; S.totalCorrect++; }
  }

  // =====================================================
  //                       ĐẢO
  // =====================================================
  let curIsland = 0;
  function enterIsland(id) {
    curIsland = id;
    const is = ISLANDS[id], p = S.progress[id];
    $('#isl-title').textContent = `${is.emoji} ${is.name}`;
    $('#isl-topic').textContent = `Chủ đề: ${TOPICS[is.topic]?.name || 'Tổng ôn toàn bộ Toán 6'} · Đề xuất cấp ${is.lvl}+ (bạn đang cấp ${S.lvl})`;
    const allMobs = p.mobs.every(Boolean);
    const cards = is.enemies.map((e, i) => `
      <div class="enemy-card" data-enemy="${i}">
        ${p.mobs[i] ? '<span class="done">✅</span>' : ''}
        <div class="em">${e.emoji}</div><div class="nm">${e.name}</div>
        <div class="st">❤️ ${e.hp} · ⚔️ ${e.atk}</div>
      </div>`).join('') + `
      <div class="enemy-card boss ${allMobs ? '' : 'locked'}" data-enemy="boss">
        ${p.boss ? '<span class="done">👑</span>' : ''}
        <div class="em">${is.boss.emoji}</div><div class="nm">BOSS: ${is.boss.name}</div>
        <div class="st">❤️ ${is.boss.hp} · ⚔️ ${is.boss.atk} · Câu hỏi khó hơn</div>
        <div class="st">${allMobs ? '⚔️ Sẵn sàng thách đấu!' : '🔒 Hạ cả 3 quái trên đảo để triệu hồi Boss'}</div>
      </div>
      <div class="enemy-card elite ${p.boss ? '' : 'locked'}" data-enemy="elite">
        ${p.elite ? '<span class="done">🏅</span>' : ''}
        <div class="em">${is.elite.emoji}</div><div class="nm">⭐ THỬ THÁCH NÂNG CAO: ${is.elite.name}</div>
        <div class="st">❤️ ${is.elite.hp} · ⚔️ ${is.elite.atk} · Toán bồi dưỡng học sinh giỏi · 50 giây/câu · Thưởng x5</div>
        <div class="st">${p.boss ? (p.elite ? '🏅 Đã nhận Huy hiệu Bồi dưỡng — thách đấu lại để luyện thêm!' : '🏅 Chiến thắng để nhận Huy hiệu Bồi dưỡng của đảo!') : '🔒 Hạ Boss của đảo để mở Thử thách nâng cao'}</div>
      </div>`;
    $('#isl-enemies').innerHTML = cards;
    $('#isl-enemies').querySelectorAll('.enemy-card').forEach((c) => (c.onclick = () => {
      const k = c.dataset.enemy;
      if (k === 'boss' && !allMobs) return toast('🔒 Hãy hạ cả 3 quái trước!');
      if (k === 'elite' && !p.boss) return toast('🔒 Hãy hạ Boss của đảo trước!');
      startBattle(id, k);
    }));
    show('#screen-island');
  }
  $('#btn-leave').onclick = () => { show('#screen-world'); updateHud(); };
  $('#btn-theory').onclick = () => openBook(curIsland);

  // =====================================================
  //                     CHIẾN ĐẤU
  // =====================================================
  let battle = null, timerInt = null;

  function startBattle(islandId, key) {
    const is = ISLANDS[islandId];
    const isBoss = key === 'boss', isElite = key === 'elite';
    const e = isBoss ? is.boss : isElite ? is.elite : is.enemies[+key];
    battle = {
      islandId, key, isBoss, isElite, enemy: e, ehp: e.hp, emax: e.hp, php: maxHp(), pmax: maxHp(),
      combo: 0, charge: 0, frozen: 0, powerNext: false, q: null, locked: false, waiting: false,
      correct: 0, total: 0, diff: isElite ? 3 : isBoss ? 2 : 1,
    };
    $('#b-pname').textContent = `${S.name} (Lv ${S.lvl})`;
    $('#b-ename').textContent = (isBoss ? '👑 ' : isElite ? '⭐ ' : '') + e.name;
    $('#b-esprite').textContent = e.emoji;
    $('#b-esprite').classList.remove('frozen');
    const f = fruit();
    $('#b-psprite').textContent = '🧑‍✈️';
    $('#b-aura').style.background = f ? f.color : 'transparent';
    $('#btn-skill').classList.toggle('hidden', !f);
    if (f) $('#btn-skill').innerHTML = `${f.emoji} Kỹ năng <span id="skill-charge">0/3</span>`;
    $('#b-topic').textContent = `${isElite ? '⭐ Nâng cao · ' : ''}${is.emoji} ${TOPICS[is.topic]?.name || 'Tổng ôn'}`;
    show('#screen-battle');
    renderBars();
    nextQuestion();
  }

  function renderBars() {
    const b = battle;
    $('#b-php').style.width = Math.max(0, 100 * b.php / b.pmax) + '%';
    $('#b-php-text').textContent = `${Math.max(0, Math.round(b.php))}/${b.pmax}`;
    $('#b-ehp').style.width = Math.max(0, 100 * b.ehp / b.emax) + '%';
    $('#b-ehp-text').textContent = `${Math.max(0, Math.round(b.ehp))}/${b.emax}`;
    $('#b-combo').textContent = b.combo >= 2 ? `🔥 COMBO x${b.combo}` : '';
    $('#b-estatus').textContent = b.frozen ? `❄️ Đóng băng (${b.frozen})` : '';
    $('#b-esprite').classList.toggle('frozen', b.frozen > 0);
    const sc = $('#skill-charge'); if (sc) sc.textContent = `${Math.min(3, b.charge)}/3`;
    const ready = b.charge >= 3 && !b.locked;
    $('#btn-skill').disabled = !ready;
    $('#btn-skill').classList.toggle('ready', ready);
  }

  function nextQuestion() {
    const b = battle;
    const is = ISLANDS[b.islandId];
    b.q = generateQuestion(is.topic, b.diff);
    b.locked = false; b.waiting = false; b.start = performance.now();
    b.timeLimit = (b.isElite ? 50 : 25 + (b.isBoss ? 0 : 5)) + (S.equipped === 'ice' ? 10 : 0);
    if (is.topic === 'mixed') $('#b-topic').textContent = `${b.isElite ? '⭐ Nâng cao · ' : ''}🏯 ${TOPICS[b.q.topic].name}`;
    $('#b-question').innerHTML = b.q.q;
    $('#b-choices').innerHTML = b.q.choices.map((c, i) => `<button class="choice" data-c="${i}"><span class="key">${i + 1}</span>${c}</button>`).join('');
    $('#b-choices').querySelectorAll('.choice').forEach((btn) => (btn.onclick = () => answer(+btn.dataset.c)));
    $('#b-feedback').classList.add('hidden');
    renderBars();
    clearInterval(timerInt);
    let left = b.timeLimit;
    const tEl = $('#b-timer');
    tEl.textContent = left; tEl.classList.remove('low');
    timerInt = setInterval(() => {
      left--; tEl.textContent = Math.max(0, left);
      tEl.classList.toggle('low', left <= 5);
      if (left <= 0) { clearInterval(timerInt); answer(-1); }
    }, 1000);
  }

  function floatText(txt, color, side) {
    const el = document.createElement('div');
    el.className = 'float'; el.style.color = color; el.innerHTML = txt;
    el.style.left = (side === 'enemy' ? 70 : 14) + Math.random() * 8 + '%';
    el.style.top = 30 + Math.random() * 20 + '%';
    $('#float-layer').appendChild(el); setTimeout(() => el.remove(), 1150);
  }
  function anim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 450); }
  function projectile(emoji, back = false) {
    const el = document.createElement('div');
    el.className = 'projectile' + (back ? ' back' : ''); el.textContent = emoji; el.style.top = '45%';
    $('#float-layer').appendChild(el); setTimeout(() => el.remove(), 460);
  }

  function playerDamage(mult = 1) {
    const b = battle;
    let dmg = baseAtk() * (1 + Math.min(b.combo, 10) * 0.1) * mult;
    let crit = false;
    const f = S.equipped;
    if (f) dmg *= 1 + masteryLvl(f) * 0.02;
    if (f === 'fire') dmg *= 1.3;
    if (f === 'dragon') dmg *= 1.5;
    const secs = (performance.now() - b.start) / 1000;
    if (f === 'thunder' && secs < 8) dmg *= 1.4;
    if (secs < 5) dmg *= 1.15; // thưởng trả lời nhanh
    if (f === 'dark' && Math.random() < 0.25) { dmg *= 2; crit = true; }
    if (b.powerNext) { dmg *= 3; b.powerNext = false; crit = true; }
    return { dmg: Math.round(dmg * (0.9 + Math.random() * 0.2)), crit };
  }

  function answer(i) {
    const b = battle;
    if (!b || b.locked) return;
    b.locked = true; clearInterval(timerInt);
    const ok = i === b.q.answer;
    b.total++;
    recordStat(b.q.topic, ok);
    const btns = $('#b-choices').querySelectorAll('.choice');
    btns.forEach((x) => (x.disabled = true));
    btns[b.q.answer].classList.add('correct');

    if (ok) {
      b.correct++; b.combo++; b.charge++;
      if (S.equipped) S.mastery[S.equipped] = (S.mastery[S.equipped] || 0) + 1;
      sfx.good();
      const { dmg, crit } = playerDamage();
      anim($('#b-psprite'), 'lunge');
      projectile(fruit() ? fruit().emoji : '👊');
      setTimeout(() => {
        b.ehp -= dmg; sfx.hit();
        anim($('#b-esprite'), 'hit');
        floatText(`${crit ? '💥CHÍ MẠNG ' : ''}-${dmg}`, crit ? '#ffd23f' : '#fff', 'enemy');
        if (S.equipped === 'light') { const h = Math.round(b.pmax * 0.05); b.php = Math.min(b.pmax, b.php + h); floatText(`+${h}`, '#3ddc84', 'player'); }
        renderBars();
      }, 300);
      const fb = $('#b-feedback');
      fb.className = 'feedback good';
      fb.innerHTML = `✅ <b>Chính xác!</b> ${b.combo >= 3 ? `Combo x${b.combo}!` : ''}`;
      setTimeout(() => { if (b.ehp <= 0) endBattle(true); else nextQuestion(); }, 1100);
    } else {
      b.combo = 0;
      if (i >= 0) btns[i].classList.add('wrong');
      sfx.bad();
      let dmgTxt;
      if (b.frozen > 0) {
        b.frozen--;
        dmgTxt = '❄️ Kẻ địch bị đóng băng nên không thể đánh trả!';
        floatText('❄️ MISS', '#62d2ff', 'player');
      } else {
        const dmg = Math.round(b.enemy.atk * (0.9 + Math.random() * 0.2) * (b.isBoss ? 1.1 : 1));
        anim($('#b-esprite'), 'lunge'); projectile('💢', true);
        setTimeout(() => { b.php -= dmg; sfx.hit(); anim($('#b-psprite'), 'hit'); floatText(`-${dmg}`, '#ff5a5f', 'player'); renderBars(); }, 300);
        dmgTxt = `Bạn bị đánh trả mất <b>${dmg}</b> máu.`;
      }
      const fb = $('#b-feedback');
      fb.className = 'feedback bad';
      fb.innerHTML = `${i < 0 ? '⏰ <b>Hết giờ!</b>' : '❌ <b>Chưa đúng!</b>'} ${dmgTxt}<br/>
        ✔️ Đáp án đúng: <b>${b.q.choices[b.q.answer]}</b><br/>💡 <b>Giải thích:</b> ${b.q.explain}<br/>
        <button class="btn small" id="btn-cont">Tiếp tục ▶ (Enter)</button>`;
      $('#btn-cont').onclick = continueAfterWrong;
      setTimeout(() => { b.waiting = true; }, 350);
    }
    $('#b-feedback').classList.remove('hidden');
    renderBars();
  }

  function continueAfterWrong() {
    const b = battle;
    if (!b || !b.waiting) return;
    b.waiting = false;
    if (b.php <= 0) endBattle(false); else nextQuestion();
  }

  $('#btn-skill').onclick = () => {
    const b = battle; if (!b || b.charge < 3 || b.locked) return;
    b.charge = 0; sfx.skill();
    const f = S.equipped, F = FRUITS[f];
    anim($('#b-psprite'), 'lunge');
    switch (f) {
      case 'fire': b.powerNext = true; toast('🔥 Hỏa Quyền! Đòn đúng tiếp theo x3 sát thương!'); break;
      case 'ice': b.frozen = 2; toast('❄️ Đóng Băng! Kẻ địch không thể đánh trả 2 lượt.'); break;
      case 'thunder': {
        const wrong = [0, 1, 2, 3].filter((x) => x !== b.q.answer).sort(() => Math.random() - 0.5).slice(0, 2);
        const btns = $('#b-choices').querySelectorAll('.choice');
        wrong.forEach((w) => { btns[w].classList.add('removed'); btns[w].disabled = true; });
        toast('⚡ Tia Chớp Trí Tuệ! Đã loại 2 đáp án sai.'); break;
      }
      case 'light': { const h = Math.round(b.pmax * 0.4); b.php = Math.min(b.pmax, b.php + h); floatText(`+${h}`, '#3ddc84', 'player'); toast('✨ Hào Quang hồi máu!'); break; }
      case 'dark': { const d = Math.round(b.ehp * 0.25); b.ehp -= d; projectile('🌑'); floatText(`-${d}`, '#c77dff', 'enemy'); anim($('#b-esprite'), 'hit'); toast('🌑 Hố Đen hút 25% máu kẻ địch!'); break; }
      case 'dragon': { const d = baseAtk() * 4; b.ehp -= d; projectile('🐉'); floatText(`🐉 -${d}`, '#2ee6a8', 'enemy'); anim($('#b-esprite'), 'hit'); toast('🐉 LONG HỐNG!'); break; }
    }
    floatText(F.emoji, F.color, 'player');
    renderBars();
    if (b.ehp <= 0) { b.locked = true; clearInterval(timerInt); setTimeout(() => endBattle(true), 600); }
  };

  $('#btn-flee').onclick = () => {
    if (!battle || battle.locked) return;
    clearInterval(timerInt); battle.locked = true;
    askConfirm('Bỏ chạy khỏi trận đấu? Bạn sẽ không nhận được phần thưởng.',
      () => { battle = null; save(); enterIsland(curIsland); },
      () => { if (battle) nextQuestion(); });
  };

  function endBattle(win) {
    clearInterval(timerInt);
    const b = battle; battle = null;
    const is = ISLANDS[b.islandId], p = S.progress[b.islandId];
    const acc = b.total ? Math.round(100 * b.correct / b.total) : 0;
    let html;
    if (win) {
      sfx.win();
      const firstBoss = b.isBoss && !p.boss, firstElite = b.isElite && !p.elite;
      const mult = b.isElite ? 5 : b.isBoss ? 4 : 1;
      let xp = Math.round((14 + b.islandId * 14) * mult);
      let coins = Math.round((12 + b.islandId * 10) * mult);
      if (acc === 100) { xp = Math.round(xp * 1.5); coins = Math.round(coins * 1.5); }
      if (b.isElite) p.elite = true; else if (b.isBoss) p.boss = true; else p.mobs[+b.key] = true;
      const lvBefore = S.lvl;
      gainXp(xp); S.coins += coins;
      let extra = '';
      // rơi trái năng lực
      const notOwned = Object.keys(FRUITS).filter((k) => !S.fruits.includes(k));
      if (notOwned.length && (firstElite ? Math.random() < 0.7 : firstBoss ? Math.random() < 0.5 : Math.random() < (b.isElite ? 0.2 : b.isBoss ? 0.15 : 0.03))) {
        const k = notOwned.sort((a, c) => FRUITS[a].price - FRUITS[c].price)[Math.floor(Math.random() * Math.min(3, notOwned.length))];
        S.fruits.push(k);
        extra += `<div>🍀 Kẻ địch đánh rơi <b>${FRUITS[k].emoji} ${FRUITS[k].name}</b>! (vào Cửa hàng để ăn)</div>`;
      }
      if (firstBoss) extra += `<div>⭐ Đã mở <b>Thử thách nâng cao</b> trên ${ISLANDS[b.islandId].name} và phần Nâng cao trong 📘 Sổ tay!</div>`;
      if (firstElite) extra += `<div>🏅 Nhận <b>Huy hiệu Bồi dưỡng</b> ${ISLANDS[b.islandId].emoji} (${S.progress.filter((x) => x.elite).length}/${ISLANDS.length})!</div>`;
      if (firstBoss && b.islandId + 1 < ISLANDS.length) extra += `<div>🗺️ Đã mở khóa <b>${ISLANDS[b.islandId + 1].emoji} ${ISLANDS[b.islandId + 1].name}</b>!</div>`;
      if (firstBoss && b.islandId === ISLANDS.length - 1) extra += `<div>🏆 <b>CHÚC MỪNG! Bạn đã trở thành Vua Hải Tặc Toán Học!</b></div>`;
      if (S.lvl > lvBefore) extra += `<div>⭐ Lên cấp <b>${S.lvl}</b>!</div>`;
      html = `<div class="result"><div class="big-emoji">🏆</div><h2>CHIẾN THẮNG!</h2>
        <p>Bạn đã hạ gục <b>${b.enemy.emoji} ${b.enemy.name}</b></p>
        <div class="rewards">✅ Trả lời đúng: ${b.correct}/${b.total} (${acc}%)${acc === 100 ? ' — 🌟 Hoàn hảo x1.5 thưởng!' : ''}<br/>
        ✨ +${xp} XP &nbsp; 💰 +${coins} vàng${extra}</div>
        <button class="btn big" id="res-ok">Tiếp tục</button></div>`;
    } else {
      sfx.bad();
      html = `<div class="result"><div class="big-emoji">💫</div><h2>Thất bại…</h2>
        <p><b>${b.enemy.emoji} ${b.enemy.name}</b> quá mạnh!</p>
        <div class="rewards">✅ Trả lời đúng: ${b.correct}/${b.total} (${acc}%)</div>
        <p class="muted">💡 Gợi ý: Mở <b>📘 Ôn lý thuyết</b>, đánh thêm quái nhỏ để lên cấp, hoặc mua <b>Trái Năng Lực</b> mạnh hơn.</p>
        <button class="btn big" id="res-ok">Về đảo</button></div>`;
    }
    save(); updateHud();
    openModal(html, () => enterIsland(b.islandId));
    $('#res-ok').onclick = closeModal;
  }

  // =====================================================
  //                       KHỞI ĐỘNG
  // =====================================================
  function startGame() {
    ship.x = S.ship.x; ship.y = S.ship.y;
    updateHud(); show('#screen-world');
    nearIsland = null; renderDock();
    if (S.totalAnswered === 0) setTimeout(() => toast(`⚓ Chào thuyền trưởng ${escapeHtml(S.name)}! Lái thuyền tới 🏝️ Đảo Khởi Đầu để bắt đầu.`, 4500), 300);
  }

  const existing = load();
  if (existing && existing.name) {
    $('#btn-continue').classList.remove('hidden');
    $('#btn-continue').textContent = `▶️ Chơi tiếp (${existing.name} · Lv ${existing.lvl})`;
    $('#player-name').value = existing.name;
  }
  $('#btn-new').onclick = () => {
    const name = $('#player-name').value.trim() || 'Hải Tặc Nhí';
    const go = () => { S = newSave(name); save(); startGame(); };
    if (existing) askConfirm('Bắt đầu chơi mới sẽ xóa tiến trình cũ. Tiếp tục?', go); else go();
  };
  $('#btn-continue').onclick = () => {
    S = Object.assign(newSave(existing.name), existing);
    // bản lưu cũ có ít đảo hơn: chèn đảo mới trước Pháo Đài, giữ nguyên tiến trình
    while (S.progress.length < ISLANDS.length) S.progress.splice(S.progress.length - 1, 0, { mobs: [false, false, false], boss: false });
    startGame();
  };
  $('#player-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') (existing ? $('#btn-continue') : $('#btn-new')).click(); });

  requestAnimationFrame(loop);
})();
