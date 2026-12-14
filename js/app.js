/* ---------- Tiện ích ---------- */
const rnd = (i, j, s = 1) => { const x = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return x - Math.floor(x); };
const R = (x, y, w, h, fill, stroke, sw) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}/>`;

/* Vẽ sprite từ lưới ký tự */
function sprite(rows, pal, px) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * px}" height="${h * px}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">`;
  rows.forEach((r, y) => {
    let x = 0;
    while (x < r.length) {
      const c = r[x];
      if (c === '.' || !pal[c]) { x++; continue; }
      let e = x; while (e < r.length && r[e] === c) e++;
      s += `<rect x="${x}" y="${y}" width="${e - x}" height="1" fill="${pal[c]}"/>`;
      x = e;
    }
  });
  return s + '</svg>';
}

/* Khối pixel hữu cơ (mây, tán cây, bụi cỏ) ghép từ các hình tròn */
function blob({ cols, rows, circles, pal, light = [-0.55, -0.83], speck = 0, seed = 1, shadeBottom = 0 }) {
  const g = [];
  for (let j = 0; j < rows; j++) {
    g[j] = [];
    for (let i = 0; i < cols; i++) {
      let best = -1e9, n = null;
      for (const [cx, cy, r] of circles) {
        const dx = i + .5 - cx, dy = j + .5 - cy, m = r - Math.hypot(dx, dy);
        if (m > best) { best = m; n = [dx / r, dy / r]; }
      }
      g[j][i] = best >= 0 ? n : null;
    }
  }
  let s = '';
  for (let j = 0; j < rows; j++) {
    const row = [];
    for (let i = 0; i < cols; i++) {
      const c = g[j][i];
      if (!c) { row.push(null); continue; }
      const edge = !(g[j - 1] && g[j - 1][i]) || !(g[j + 1] && g[j + 1][i]) || !g[j][i - 1] || !g[j][i + 1];
      if (edge) { row.push(pal.o); continue; }
      let v = c[0] * light[0] + c[1] * light[1] + (rnd(i, j, seed) - .5) * .2;
      let col = v > .42 ? pal.hi : v < -.15 ? pal.sh : pal.mid;
      if (shadeBottom && j > rows * shadeBottom && col !== pal.sh) col = pal.sh;
      if (speck && col === pal.mid && rnd(i + 7, j + 3, seed) < speck) col = pal.hi;
      row.push(col);
    }
    let i = 0;
    while (i < cols) {
      if (!row[i]) { i++; continue; }
      let e = i; while (e < cols && row[e] === row[i]) e++;
      s += `<rect x="${i}" y="${j}" width="${e - i}" height="1" fill="${row[i]}"/>`;
      i = e;
    }
  }
  return s;
}
const mirror = (circles, cols) => circles.map(([x, y, r]) => [cols - x, y, r]);

function star(cx, cy, r) {
  const p = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .42 : r;
    p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
  }
  return p.join(' ');
}
function stepRect(x, y, w, h, s, fill, stroke, sw) {
  const p = [[x+2*s,y],[x+w-2*s,y],[x+w-2*s,y+s],[x+w-s,y+s],[x+w-s,y+2*s],[x+w,y+2*s],[x+w,y+h],[x,y+h],[x,y+2*s],[x+s,y+2*s],[x+s,y+s],[x+2*s,y+s]];
  return `<polygon points="${p.map(q => q.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

/* ---------- Bảng màu ---------- */
const CLOUD = { o: '#a9d3f5', hi: '#ffffff', mid: '#ffffff', sh: '#dcefff' };
const LEAF  = { o: '#1f5a2a', hi: '#a3e05f', mid: '#5cbf3a', sh: '#2f8a35' };
const K = '#5e4126', W = '#f8eccf', S = '#ead7ab', T = '#fffaf0', G = '#3b84da', GD = '#245aa5', GL = '#a8d8fb';

function win(x, y, w, h) {
  return R(x, y, w, h, G, K, 3) +
         R(x + 4, y + 4, Math.round(w * .32), Math.round(h * .3), GL) +
         R(x + w / 2 - 1.5, y, 3, h, GD) +
         R(x, Math.round(y + h * .55), w, 3, GD);
}

/* ---------- Dựng phong cảnh ---------- */
function buildScene() {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="810" viewBox="0 0 1400 810" shape-rendering="crispEdges">`;

  // Bầu trời phân dải màu
  const sky = ['#2a86e6','#3591ea','#409cee','#4ba7f1','#57b2f4','#64bcf6','#72c6f8','#82cff9','#93d8fb','#a5e0fc'];
  sky.forEach((c, k) => s += R(0, k * 62, 1400, 62, c));

  // Ô pixel lấp lánh ở hai góc trên
  for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) {
    if ((i + j) % 2) continue;
    const p = 1 - (i / 16 + j / 10) * .85;
    if (rnd(i, j, 3) < p) s += R(10 + i * 10, 10 + j * 10, 8, 8, '#b9e0ff', null) .replace('/>', ' opacity=".5"/>');
  }

  // Mây: bông xốp, không viền tối, đổ bóng nhiều tầng trắng → xanh lavender, có dither pixel giữa các tầng
  const CLOUD_TONES = ['#ffffff', '#f1f5fe', '#dce5f8', '#c3d0f0', '#a9b9e6'];
  const cloud = (x, y, px, cols, rows, circles, cls) => {
    let r = '';
    for (let j = 0; j < rows; j++) {
      const row = [];
      for (let i = 0; i < cols; i++) {
        let best = -1e9, n = null;
        for (const [cx, cy, rr] of circles) {
          const dx = i + .5 - cx, dy = j + .5 - cy, m = rr - Math.hypot(dx, dy);
          if (m > best) { best = m; n = [dx / rr, dy / rr]; }
        }
        if (best < 0) { row.push(null); continue; }
        // sáng ở đỉnh từng cụm, tối dần về đáy cả đám mây
        let v = 0.35 + n[1] * 1.3 + n[0] * 0.3 + (j / rows) * 1.6;
        v = Math.max(0, v) * 1.45;
        let k = Math.floor(v), f = v - k;
        if (f > .6 && (i + j) % 2 === 0) k++;          // dither giữa hai tầng
        row.push(CLOUD_TONES[Math.min(k, CLOUD_TONES.length - 1)]);
      }
      let i = 0;
      while (i < cols) {
        if (!row[i]) { i++; continue; }
        let e = i; while (e < cols && row[e] === row[i]) e++;
        r += `<rect x="${i}" y="${j}" width="${e - i}" height="1" fill="${row[i]}"/>`;
        i = e;
      }
    }
    return `<g class="cloud ${cls || ''}"><g transform="translate(${x},${y}) scale(${px})">${r}</g></g>`;
  };
  // đám mây lớn bên trái (sau hộp "Nổi bật")
  s += cloud(-24, 58, 8, 44, 25, [[7,12,6],[13,8,6.5],[20,5.5,7],[27,8,6.5],[34,11,5.5],[40,15,4],
                                   [4,18,6],[13,16,8],[24,15,8.5],[34,17,6.5],[41,20,4],
                                   [9,22,5],[19,22,5.5],[29,22,5],[37,22,4]]);
  // dải mây mỏng giữa trời
  s += `<g class="cloud slow">${R(478, 196, 34, 5, '#e3f1ff') + R(508, 191, 40, 5, '#ffffff') + R(546, 186, 14, 5, '#e3f1ff')}</g>`;  // 1 vệt trắng mảnh
  // --- Góc trên bên phải ---
  // nền chấm pixel kiểu halftone, dày dần về mép phải
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  for (let gx = 0; gx * 10 + 1000 < 1390; gx++) for (let gy = 0; gy * 10 + 10 < 345; gy++) {
    const x = 1000 + gx * 10, y = 10 + gy * 10;
    let p = 0.55 * Math.pow(Math.min(1, (x - 1000) / 330), 1.3) * (1 - Math.max(0, (y - 240) / 105));
    if (p > 0 && BAYER[gy % 4][gx % 4] < p * 16) s += `<rect x="${x}" y="${y}" width="5" height="5" fill="#b3dcfc" opacity=".6"/>`;
  }
  // vệt mây mảnh chéo lên
  const streak = (x, y, n, c) => { let r = ''; for (let k = 0; k < n; k++) r += R(x + k * 12, y - k * 6, 16, 6, c); return r; };
  s += streak(1000, 58, 5, '#c6e3fc') + streak(1030, 64, 6, '#e3f1ff');
  s += streak(818, 166, 4, '#c6e3fc') + streak(850, 160, 4, '#e3f1ff');
  // mây nhỏ
  s += cloud(1140, 208, 6, 14, 6, [[4,4.5,3],[8,3.5,3.5],[11,4.5,2.5]], 'slow');
  s += cloud(1306, 180, 6, 16, 8, [[4,6,3],[8,4,4],[12,5,3.5],[15,6,2.5]]);

  // Cột cờ + cờ pixel uốn sóng (3 khung hình luân phiên tạo hiệu ứng bay)
  const flagFrame = (phase) => {
    const W = 22, H = 13, cells = {};
    const off = c => Math.round(1.6 * Math.sin(c / W * Math.PI * 1.8 + phase) * Math.min(1, c / 4));
    const slope = c => off(c + 1) - off(c - 1);
    const starPts = star(10.5, 0, 4.8).split(' ').map(p => p.split(',').map(Number));
    const inStar = (x, y) => { let inside = false; for (let i = 0, j = starPts.length - 1; i < starPts.length; j = i++) {
      const [xi, yi] = starPts[i], [xj, yj] = starPts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside; } return inside; };
    let r = '';
    for (let c = 0; c < W; c++) {
      const o = off(c), top = 2 + o, bot = top + H;
      for (let y = top; y <= bot; y++) {
        let col;
        if (y === top || y === bot || c === W - 1) col = '#5a1414';
        else if (inStar(c + .5, y - (2 + off(11)) - H / 2 + .5)) col = (y - (2 + off(11))) > H / 2 + 1 ? '#f0a800' : '#ffd400';
        else col = slope(c) > 0 ? '#b81c16' : slope(c) < 0 ? '#ef4a3f' : '#e0281e';
        r += `<rect x="${c}" y="${y}" width="1" height="1" fill="${col}"/>`;
      }
    }
    return r;
  };

  // Tòa nhà được chèn bằng ảnh building.png ở lớp .scene-assets.

  // Vỉa hè trang chủ được thay bằng ảnh sidewalk trong .scene-assets.

  // Cây và bụi cây được chèn bằng các ảnh PNG trong lớp .scene-assets.

  document.getElementById('scene').innerHTML = s + '</svg>';

  // ===== Phông nền trang con: trời, chấm pixel hai bên, mây hai mép, vỉa hè, bụi cây hai góc =====
  let t = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="810" viewBox="0 0 1400 810" shape-rendering="crispEdges">`;
  ['#1f7fe8','#2a88ea','#3592ed','#409cef','#4ca6f1','#58b0f3','#66baf5','#74c3f7','#83ccf8','#93d4f9','#a3dcfa'].forEach((c, k) => t += R(0, k * 60, 1400, 60, c));
  const dots = (x0, x1, y0, y1, dens) => {
    for (let x = x0; x < x1; x += 10) for (let y = y0; y < y1; y += 10) {
      const p = dens(x, y);
      if (p > 0 && BAYER[(y / 10) % 4][(x / 10) % 4] < p * 16) t += `<rect x="${x}" y="${y}" width="5" height="5" fill="#b3dcfc" opacity=".6"/>`;
    }
  };
  dots(10, 340, 10, 620, (x, y) => .6 * Math.pow(1 - (x - 10) / 330, 1.1) * (1 - Math.max(0, (y - 480) / 140)));
  dots(1060, 1390, 10, 620, (x, y) => .6 * Math.pow((x - 1060) / 330, 1.1) * (1 - Math.max(0, (y - 480) / 140)));
  t += cloud(-40, 54, 8, 18, 20, [[5,8,5],[10,6,5],[13,11,4],[6,14,6],[12,16,4]]);
  t += cloud(-40, 420, 8, 16, 18, [[5,7,5],[11,6,4],[13,11,4],[6,13,6],[11,15,5]], 'slow');
  t += cloud(1330, 170, 6, 14, 8, [[4,5,3],[8,3.5,3.5],[11,5,2.5]], 'slow');
  t += cloud(1320, 510, 8, 14, 14, [[5,8,4],[9,6,4.5],[11,10,4],[5,12,4]]);
  t += streak(920, 118, 5, '#c6e3fc') + streak(950, 124, 6, '#e3f1ff') + streak(1050, 50, 4, '#c6e3fc') + streak(1080, 56, 4, '#e3f1ff');
  t += R(1330, 296, 30, 5, '#e3f1ff');
  // tường thấp + vỉa hè
  t += R(0, 640, 1400, 6, '#e9ebef') + R(0, 646, 1400, 12, '#cfd3da') + R(0, 658, 1400, 4, '#a9aeb8');
  t += R(0, 662, 1400, 150, '#c3c8d1');
  [702, 748, 794].forEach((y, k) => {
    t += R(0, y, 1400, 3, '#acb2bd');
    for (let x = (k % 2) * 60; x < 1400; x += 120) t += R(x, y - 40, 3, 40, '#acb2bd');
  });
  document.getElementById('scene2').innerHTML = t + '</svg>';
  // bụi cây tròn xanh non ở hai góc — nằm TRƯỚC khung (che góc dưới như thiết kế)
  const LIME = { o: '#4fae36', hi: '#c4ef7a', mid: '#86d64e', sh: '#5cb83c' };
  const limeC = [[5,6,7],[12,10,7],[19,16,6],[3,14,7],[12,17,7],[22,21,5]];
  let bf = `<svg width="1400" height="810" viewBox="0 0 1400 810" shape-rendering="crispEdges">`;
  bf += `<g transform="translate(-14,606) scale(10)">${blob({ cols: 28, rows: 21, circles: limeC, pal: LIME, speck: .06, seed: 21 })}</g>`;
  bf += `<g transform="translate(1414,606) scale(-10,10)">${blob({ cols: 28, rows: 21, circles: limeC, pal: LIME, speck: .06, seed: 23 })}</g>`;
  document.getElementById('bushFront').innerHTML = bf + '</svg>';
}

/* ---------- Sprite cho icon ---------- */
const SPRITES = {
  back: [[
    '....kk.........',
    '...kyk.........',
    '..kyykkkkkkkk..',
    '.kyyyyyyyyyyyk.',
    'kyyyyyyyyyyyyyk',
    '.kyyykkkkkkyyyk',
    '..kyyk.....kyyk',
    '...kk......kyyk',
    '...........kyyk',
    '....kkkkkkkyyyk',
    '....kyyyyyyyyk.',
    '....kkkkkkkkkk.'], { k: '#7a3e12', y: '#f7d9a0' }],
  chev: [[
    'kk....',
    'kkk...',
    '.kkk..',
    '..kkk.',
    '.kkk..',
    'kkk...',
    'kk....'], { k: 'currentColor' }],
  expand: [[
    'ddddddd.......',
    'doooood.......',
    'doddddd.......',
    'dod...........',
    'dod...........',
    'dod...........',
    'ddd...........',
    '...........ddd',
    '...........dod',
    '...........dod',
    '...........dod',
    '.......dddddod',
    '.......doooood',
    '.......ddddddd'], { d: '#7a2e0e', o: '#e07a2a' }],
  collapse: [[
    '....ddd.......',
    '....dod.......',
    '....dod.......',
    '....dod.......',
    'dddddod.......',
    'doooood.......',
    'ddddddd.......',
    '.......ddddddd',
    '.......doooood',
    '.......doddddd',
    '.......dod....',
    '.......dod....',
    '.......dod....',
    '.......ddd....'], { d: '#7a2e0e', o: '#e07a2a' }]
};
function paintSprites() {
  document.querySelectorAll('[data-sprite]').forEach(el => {
    const def = SPRITES[el.dataset.sprite];
    if (def) el.innerHTML = sprite(def[0], def[1], +el.dataset.px || 4);
  });
}

/* ---------- Co giãn theo cửa sổ ---------- */
function fit() {
  const stage = document.getElementById('stage');
  stage.style.setProperty('--sx', innerWidth / 1400);
  stage.style.setProperty('--sy', innerHeight / 810);
}

/* ---------- Khung trang con (SVG pixel, màu lấy từ biến CSS của chủ đề) ---------- */
function stepped(x, y, w, h, st, n, c = { tl: 1, tr: 1, br: 1, bl: 1 }) {
  const rel = [[0, n * st]];
  for (let k = 1; k <= n; k++) rel.push([k * st, (n - k + 1) * st], [k * st, (n - k) * st]);
  const rev = rel.slice().reverse(), pts = [];
  (c.tl ? rel : [[0, 0]]).forEach(([dx, dy]) => pts.push([x + dx, y + dy]));
  (c.tr ? rev : [[0, 0]]).forEach(([dx, dy]) => pts.push([x + w - dx, y + dy]));
  (c.br ? rel : [[0, 0]]).forEach(([dx, dy]) => pts.push([x + w - dx, y + h - dy]));
  (c.bl ? rev : [[0, 0]]).forEach(([dx, dy]) => pts.push([x + dx, y + h - dy]));
  return pts.map(q => q.join(',')).join(' ');
}
const poly = (pts, fill, stroke) => `<polygon points="${pts}" style="fill:var(${fill})${stroke ? `;stroke:var(${stroke});stroke-width:5` : ''}"/>`;
const box = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:var(${fill})"/>`;
const svgWrap = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${inner}</svg>`;

function buildPanels() {
  // cột trái
  document.getElementById('sidebar').innerHTML = svgWrap(347, 690,
    poly(stepped(30, 3, 232, 50, 6, 2, { tl: 1, tr: 1 }), '--m', '--b') +
    poly(stepped(3, 36, 341, 651, 6, 3), '--m', '--b') +
    box(42, 12, 208, 8, '--l') +
    box(10, 60, 10, 600, '--l') + box(10, 668, 327, 12, '--d') +
    // viền trong (đường thứ hai chạy song song mép ngoài)
    `<polygon points="${stepped(26, 52, 296, 608, 6, 2)}" style="fill:none;stroke:var(--b);stroke-width:3"/>`);
  // khung nội dung bên phải (có tab phía trên)
  document.getElementById('panel').innerHTML = svgWrap(896, 648,
    poly(stepped(536, 3, 272, 46, 6, 2, { tl: 1, tr: 1 }), '--m', '--b') +
    poly(stepped(3, 34, 890, 611, 6, 3), '--m', '--b') +
    box(548, 12, 248, 8, '--l') + box(14, 620, 868, 14, '--d'));
  // ô tiêu đề
  const st = document.getElementById('sTitle');
  st.insertAdjacentHTML('afterbegin', svgWrap(282, 78, poly(stepped(3, 3, 276, 72, 6, 2), '--l', '--b') + box(14, 10, 254, 6, '--it')));
}

/* ---------- NỘI DUNG CÁC TRANG CON ----------
   Mỗi trang có 4 mục. Chỗ nào đánh dấu <mark>…</mark> là thông tin cần điền/cập nhật thật. */
const CONTENT = {
  'trang-chu': [
    { label: 'Lời chào K47', html: `
      <h2>Chào mừng tân sinh viên K47!</h2>
      <p class="lead">Từ hôm nay, bạn chính thức là một thành viên của gia đình <b>Viện Báo chí – Truyền thông (IJC)</b>, Học viện Báo chí và Tuyên truyền.</p>
      <p>Trang này là "bản đồ nhỏ" giúp bạn làm quen nhanh với IJC: Viện mình là ai, học hành ra sao, sống thế nào ở Hà Nội và cần chuẩn bị gì cho những ngày đầu.</p>
      <div class="note">✦ Thông điệp mùa nhập học: <b>"Từ người lạ thành người nhà"</b>.</div>` },
    { label: 'Giới thiệu IJC', html: `
      <h2>IJC là ai?</h2>
      <p><b>Viện Báo chí – Truyền thông</b> là đơn vị đào tạo báo chí của Học viện Báo chí và Tuyên truyền (AJC).</p>
      <ul>
        <li>Tiền thân là <b>Khoa Báo chí</b>, ra đời ngày <b>16/01/1962</b>.</li>
        <li>Tháng <b>01/2019</b>, Viện được thành lập trên cơ sở hợp nhất Khoa Báo chí và Viện Nghiên cứu Báo chí Truyền thông của Học viện.</li>
        <li>Đào tạo ngành <b>Báo chí</b> (cử nhân, 4 năm) với nhiều chuyên ngành như Báo in, Báo truyền hình…</li>
      </ul>` },
    { label: 'Cách dùng trang', html: `
      <h2>Dùng trang này thế nào?</h2>
      <ul>
        <li><b>4 thẻ thư mục</b> ở trang chủ: Trang chủ, Khám phá IJC, Học tập, Đời sống sinh viên.</li>
        <li><b>Thanh dưới cùng</b>: Sự kiện và tin tức, Góc tân sinh viên.</li>
        <li>Chọn mục ở <b>cột bên trái</b>, hoặc bấm ◁ ▷ để chuyển qua lại.</li>
        <li>Bấm biểu tượng <b>2 góc</b> ở góc phải để phóng to khung đọc, bấm lần nữa để thu nhỏ.</li>
        <li>Mũi tên <b>quay lại</b> ở góc trên bên phải đưa bạn về trang chủ.</li>
      </ul>` },
    { label: 'Liên hệ', html: `
      <h2>Liên hệ</h2>
      <table class="info">
        <tr><th>Địa chỉ</th><td>Học viện Báo chí và Tuyên truyền, 36 Xuân Thủy, Cầu Giấy, Hà Nội</td></tr>
        <tr><th>Văn phòng Viện</th><td><mark>Phòng / tầng – cần điền</mark></td></tr>
        <tr><th>Email</th><td><mark>email của Viện – cần điền</mark></td></tr>
        <tr><th>Fanpage</th><td><mark>link fanpage – cần điền</mark></td></tr>
      </table>` }
  ],
  'kham-pha': [
    { label: 'Lịch sử hình thành', html: `
      <h2>Hành trình hơn 60 năm</h2>
      <div class="timeline">
        <div><span>16/01/1962</span>Khoa Báo chí ra đời, cùng thời điểm thành lập Học viện.</div>
        <div><span>01/2019</span>Hợp nhất Khoa Báo chí và Viện Nghiên cứu Báo chí Truyền thông, thành lập Viện.</div>
        <div><span>Hôm nay</span>Viện Báo chí – Truyền thông tiếp tục đào tạo các thế hệ nhà báo, người làm truyền thông.</div>
      </div>` },
    { label: 'Sứ mạng & tầm nhìn', html: `
      <h2>Sứ mạng &amp; tầm nhìn</h2>
      <p>Viện hướng tới trở thành <b>đơn vị hàng đầu Việt Nam</b> trong lĩnh vực báo chí – truyền thông, đồng thời xây dựng uy tín học thuật trong khu vực.</p>
      <div class="note">✦ Tinh thần chung: học vững lý luận, giỏi thực hành, làm nghề có trách nhiệm.</div>` },
    { label: 'Đội ngũ giảng viên', html: `
      <h2>Đội ngũ giảng viên IJC</h2>
      <p><b>Viện Báo chí – Truyền thông</b> quy tụ đội ngũ giảng viên và chuyên gia trong lĩnh vực báo chí, truyền thông.</p>
      <section class="showcase staff-showcase" data-directory>
        <div class="showcase-head"><div><h3>Gặp gỡ đội ngũ IJC</h3><p class="small">Danh sách minh họa — cập nhật hồ sơ chính thức trước khi công bố.</p></div><span class="showcase-stat">Giảng viên &amp; chuyên gia</span></div>
        <div class="showcase-tools">
          <div class="showcase-filters">
            <button type="button" data-filter-group="staff" data-filter-value="all" aria-pressed="true">Tất cả</button>
            <button type="button" data-filter-group="staff" data-filter-value="management" aria-pressed="false">Ban lãnh đạo</button>
            <button type="button" data-filter-group="staff" data-filter-value="lecturer" aria-pressed="false">Giảng viên</button>
          </div>
          <input type="search" data-card-search placeholder="Tìm giảng viên..." aria-label="Tìm giảng viên">
        </div>
        <div class="showcase-grid">
          <article class="showcase-card" data-category="management"><div class="showcase-avatar">IJC</div><h4>Thông tin lãnh đạo</h4><p>Chức vụ / Bộ môn</p><div class="showcase-meta"><span>Ban lãnh đạo</span></div></article>
          <article class="showcase-card" data-category="lecturer"><div class="showcase-avatar">IJC</div><h4>Hồ sơ giảng viên</h4><p>Chức vụ / Bộ môn</p><div class="showcase-meta"><span>Giảng viên</span><span>Chuyên gia</span></div></article>
          <article class="showcase-card" data-category="lecturer"><div class="showcase-avatar">IJC</div><h4>Giảng viên tiêu biểu</h4><p>Chức vụ / Bộ môn</p><div class="showcase-meta"><span>Giảng viên</span></div></article>
          <article class="showcase-card" data-category="lecturer"><div class="showcase-avatar">IJC</div><h4>Giảng viên bộ môn</h4><p>Chức vụ / Bộ môn</p><div class="showcase-meta"><span>Giảng viên</span></div></article>
          <article class="showcase-card" data-category="lecturer"><div class="showcase-avatar">IJC</div><h4>Chuyên gia báo chí</h4><p>Lĩnh vực chuyên môn</p><div class="showcase-meta"><span>Chuyên gia</span></div></article>
          <article class="showcase-card" data-category="lecturer"><div class="showcase-avatar">IJC</div><h4>Chuyên gia truyền thông</h4><p>Lĩnh vực chuyên môn</p><div class="showcase-meta"><span>Chuyên gia</span></div></article>
          <article class="showcase-card" data-category="lecturer"><div class="showcase-avatar">IJC</div><h4>Giảng viên thỉnh giảng</h4><p>Chức vụ / Bộ môn</p><div class="showcase-meta"><span>Giảng viên</span></div></article>
          <article class="showcase-card" data-category="lecturer"><div class="showcase-avatar">IJC</div><h4>Giảng viên thực hành</h4><p>Lĩnh vực chuyên môn</p><div class="showcase-meta"><span>Giảng viên</span></div></article>
          <article class="showcase-card" data-category="management"><div class="showcase-avatar">IJC</div><h4>Ban lãnh đạo Viện</h4><p>Chức vụ / Bộ môn</p><div class="showcase-meta"><span>Ban lãnh đạo</span></div></article>
        </div>
        <div class="profile-feature">
          <details class="profile-video"><summary>▶<br><b>Video chia sẻ</b></summary><p class="small">Video sẽ được bổ sung khi có nội dung chính thức.</p></details>
          <div class="note"><b>Câu chuyện sinh viên IJC</b><br>Chia sẻ hành trình học tập và sản phẩm nổi bật — bổ sung nhân vật sau khi có nội dung được duyệt.</div>
          <nav class="showcase-pagination" data-card-pagination aria-label="Trang đội ngũ"></nav>
        </div>
      </section>
      <div class="note">Hồ sơ cá nhân và thông tin chuyên môn sẽ được bổ sung khi có dữ liệu xác thực.</div>` },
    { label: 'Khuôn viên', html: `
      <h2>Khuôn viên Học viện</h2>
      <p>Học viện nằm tại <b>36 Xuân Thủy, Cầu Giấy, Hà Nội</b> – khu vực tập trung nhiều trường đại học, rất tiện đi lại.</p>
      <ul>
        <li>Giảng đường &amp; phòng học: <mark>tên nhà / tòa – cần điền</mark></li>
        <li>Thư viện: <mark>vị trí, giờ mở cửa – cần điền</mark></li>
        <li>Phòng thực hành của Viện: <mark>cần điền</mark></li>
      </ul>` }
  ],
  'hoc-tap': [
    { label: 'Ngành học & tín chỉ', html: `
      <h2>Ngành học &amp; chương trình</h2>
      <p>Khám phá các nhóm ngành và tìm hiểu chương trình đào tạo của IJC.</p>
      <section class="showcase">
        <div class="showcase-head"><div><h3>Các ngành học IJC</h3><p class="small">Chọn nhóm ngành để tìm hiểu nội dung đào tạo.</p></div></div>
        <div class="showcase-tools">
          <div class="showcase-filters">
            <button type="button" data-filter-group="majors" data-filter-value="all" aria-pressed="true">Tất cả</button>
            <button type="button" data-filter-group="majors" data-filter-value="journalism" aria-pressed="false">Báo chí</button>
            <button type="button" data-filter-group="majors" data-filter-value="communication" aria-pressed="false">Truyền thông</button>
          </div>
          <input type="search" data-card-search placeholder="Tìm ngành..." aria-label="Tìm ngành học">
        </div>
        <div class="showcase-grid major-grid">
          <article class="showcase-card" data-category="journalism"><div class="showcase-thumb">B</div><h4>Nhóm ngành Báo chí</h4><p>Mã ngành 7320101 · chương trình cử nhân 4 năm.</p><div class="showcase-meta"><span>Báo in</span><span>Báo truyền hình</span></div><div class="major-actions"><details><summary>Xem chi tiết</summary><p>Thông tin chương trình và học phần được cập nhật theo đề án đào tạo chính thức.</p></details><details><summary>Định hướng nghề nghiệp</summary><p>Các hướng nghề nghiệp được tham khảo theo chuyên ngành và chương trình hiện hành.</p></details></div></article>
          <article class="showcase-card" data-category="communication"><div class="showcase-thumb">T</div><h4>Nhóm ngành Truyền thông</h4><p>Tìm hiểu các lĩnh vực đào tạo và thực hành truyền thông.</p><div class="major-actions"><details><summary>Xem chi tiết</summary><p>Thông tin chi tiết sẽ cập nhật theo đề án tuyển sinh của Học viện.</p></details><details><summary>Định hướng nghề nghiệp</summary><p>Khám phá các vị trí liên quan đến sáng tạo nội dung và truyền thông.</p></details></div></article>
          <article class="showcase-card" data-category="journalism communication"><div class="showcase-thumb">IJC</div><h4>Chương trình đào tạo</h4><p>Tra cứu học phần, tài liệu và sản phẩm sinh viên.</p><div class="showcase-meta"><span>Cập nhật theo chương trình chính thức</span></div><div class="major-actions"><details><summary>Xem chi tiết</summary><p>Danh sách học phần sẽ được bổ sung từ chương trình đào tạo mới nhất.</p></details><details><summary>Định hướng nghề nghiệp</summary><p>Tham khảo hướng nghề theo ngành học và chuyên môn lựa chọn.</p></details></div></article>
          <article class="showcase-card" data-category="journalism"><div class="showcase-thumb">B</div><h4>Báo in &amp; báo điện tử</h4><p>Tìm hiểu kỹ năng sản xuất nội dung báo chí.</p><div class="showcase-meta"><span>Báo chí</span></div><div class="major-actions"><details><summary>Xem chi tiết</summary><p>Tìm hiểu nội dung học và kỹ năng thực hành của hướng báo chí.</p></details><details><summary>Định hướng nghề nghiệp</summary><p>Tham khảo các vị trí trong tòa soạn và môi trường báo chí số.</p></details></div></article>
          <article class="showcase-card" data-category="journalism"><div class="showcase-thumb">▶</div><h4>Báo phát thanh &amp; truyền hình</h4><p>Khám phá quy trình sản xuất sản phẩm báo chí đa phương tiện.</p><div class="showcase-meta"><span>Báo chí</span></div><div class="major-actions"><details><summary>Xem chi tiết</summary><p>Tìm hiểu quy trình xây dựng nội dung và sản xuất chương trình.</p></details><details><summary>Định hướng nghề nghiệp</summary><p>Tham khảo các vai trò sản xuất, biên tập và tác nghiệp đa phương tiện.</p></details></div></article>
          <article class="showcase-card" data-category="journalism"><div class="showcase-thumb">✎</div><h4>Kỹ năng tác nghiệp báo chí</h4><p>Thông tin học phần theo chương trình đào tạo hiện hành.</p><div class="showcase-meta"><span>Báo chí</span></div><div class="major-actions"><details><summary>Xem chi tiết</summary><p>Các kỹ năng thực hành được cập nhật theo học phần chính thức.</p></details><details><summary>Định hướng nghề nghiệp</summary><p>Rèn luyện kỹ năng để phát triển trong các lĩnh vực báo chí.</p></details></div></article>
          <article class="showcase-card" data-category="communication"><div class="showcase-thumb">T</div><h4>Truyền thông đại chúng</h4><p>Tìm hiểu nội dung và hoạt động thực hành truyền thông.</p><div class="showcase-meta"><span>Truyền thông</span></div><div class="major-actions"><details><summary>Xem chi tiết</summary><p>Khám phá nền tảng, phương thức và sản phẩm truyền thông.</p></details><details><summary>Định hướng nghề nghiệp</summary><p>Tham khảo các vị trí trong lĩnh vực truyền thông và nội dung.</p></details></div></article>
          <article class="showcase-card" data-category="communication"><div class="showcase-thumb">✦</div><h4>Quan hệ công chúng</h4><p>Khám phá các kỹ năng xây dựng và truyền tải thông điệp.</p><div class="showcase-meta"><span>Truyền thông</span></div><div class="major-actions"><details><summary>Xem chi tiết</summary><p>Tìm hiểu các hoạt động và kỹ năng liên quan đến quan hệ công chúng.</p></details><details><summary>Định hướng nghề nghiệp</summary><p>Tham khảo các công việc về truyền thông, nội dung và quan hệ công chúng.</p></details></div></article>
          <article class="showcase-card" data-category="communication"><div class="showcase-thumb">▤</div><h4>Sản xuất nội dung số</h4><p>Tìm hiểu các hình thức nội dung và sản phẩm truyền thông số.</p><div class="showcase-meta"><span>Truyền thông</span></div><div class="major-actions"><details><summary>Xem chi tiết</summary><p>Khám phá quy trình phát triển nội dung trên nền tảng số.</p></details><details><summary>Định hướng nghề nghiệp</summary><p>Tham khảo các vị trí sáng tạo và sản xuất nội dung số.</p></details></div></article>
        </div>
        <nav class="showcase-pagination" data-card-pagination aria-label="Trang ngành học"></nav>
      </section>
      <h3>Học theo tín chỉ là gì?</h3>
      <ul>
        <li>Mỗi môn học (học phần) có số <b>tín chỉ</b> nhất định; tích lũy đủ tín chỉ theo chương trình thì được xét tốt nghiệp.</li>
        <li>Điểm học phần thường gồm điểm chuyên cần, giữa kỳ và cuối kỳ – xem kỹ <b>đề cương</b> ngay buổi đầu.</li>
        <li>Theo dõi điểm trung bình tích lũy mỗi kỳ để biết mình đang ở đâu.</li>
      </ul>` },
    { label: 'Đăng ký học phần', html: `
      <h2>Đăng ký học phần</h2>
      <div class="steps">
        <div><b>1</b>Đăng nhập cổng thông tin đào tạo: <mark>link – cần điền</mark></div>
        <div><b>2</b>Xem danh sách lớp học phần mở trong kỳ</div>
        <div><b>3</b>Chọn lớp, kiểm tra trùng lịch</div>
        <div><b>4</b>Xác nhận và chụp lại kết quả đăng ký</div>
      </div>
      <p class="small">Năm nhất thường được xếp sẵn lịch học – hỏi lớp trưởng / cố vấn học tập nếu chưa rõ.</p>` },
    { label: 'Tài liệu & sản phẩm', html: `
      <h2>Tài liệu &amp; sản phẩm sinh viên</h2>
      <ul>
        <li>Làm thẻ thư viện sớm để mượn giáo trình.</li>
        <li>Đọc báo mỗi ngày – với dân báo chí, đây là "bài tập về nhà" quan trọng nhất.</li>
        <li>Lưu tài liệu theo từng môn trên Drive, đặt tên file rõ ràng.</li>
      </ul>
      <section class="showcase">
        <div class="showcase-head"><div><h3>Sản phẩm sinh viên IJC</h3><p class="small">Không gian giới thiệu các sản phẩm truyền thông và báo chí sáng tạo.</p></div><span class="showcase-stat">Tác phẩm sinh viên</span></div>
        <div class="showcase-tools product-toolbar">
          <div class="showcase-filters">
            <button type="button" data-filter-group="products" data-filter-value="all" aria-pressed="true">Tất cả</button>
            <button type="button" data-filter-group="products" data-filter-value="megastory" aria-pressed="false">Megastory</button>
            <button type="button" data-filter-group="products" data-filter-value="shortfilm" aria-pressed="false">Phim ngắn</button>
            <button type="button" data-filter-group="products" data-filter-value="mv" aria-pressed="false">MV</button>
            <button type="button" data-filter-group="products" data-filter-value="animation" aria-pressed="false">Animation</button>
            <button type="button" data-filter-group="products" data-filter-value="project" aria-pressed="false">Dự án</button>
            <button type="button" data-filter-group="products" data-filter-value="reportage" aria-pressed="false">Phóng sự</button>
          </div>
          <input type="search" data-card-search placeholder="Tìm sản phẩm..." aria-label="Tìm sản phẩm">
        </div>
        <div class="showcase-grid">
          <article class="showcase-card product-card" data-category="megastory"><div class="showcase-thumb">▶</div><div class="showcase-meta"><span>Megastory</span></div><h4>Tên sản phẩm / tác phẩm</h4><p>Sản phẩm sinh viên — bổ sung nội dung đã được duyệt.</p></article>
          <article class="showcase-card product-card" data-category="shortfilm"><div class="showcase-thumb">▶</div><div class="showcase-meta"><span>Phim ngắn</span></div><h4>Tên sản phẩm / tác phẩm</h4><p>Giới thiệu tác phẩm, nhóm thực hiện và năm hoàn thành.</p></article>
          <article class="showcase-card product-card" data-category="mv"><div class="showcase-thumb">▶</div><div class="showcase-meta"><span>MV</span></div><h4>Tên sản phẩm / MV</h4><p>Thêm liên kết xem khi có nguồn chính thức.</p></article>
          <article class="showcase-card product-card" data-category="animation"><div class="showcase-thumb">✦</div><div class="showcase-meta"><span>Animation</span></div><h4>Tên sản phẩm / tác phẩm</h4><p>Không gian trưng bày sản phẩm sáng tạo của sinh viên.</p></article>
          <article class="showcase-card product-card" data-category="project"><div class="showcase-thumb">✦</div><div class="showcase-meta"><span>Dự án</span></div><h4>Tên sản phẩm / tác phẩm</h4><p>Nội dung mẫu để thay bằng dự án thực tế.</p></article>
          <article class="showcase-card product-card" data-category="reportage"><div class="showcase-thumb">▶</div><div class="showcase-meta"><span>Phóng sự</span></div><h4>Tên sản phẩm / tác phẩm</h4><p>Thêm mô tả và tư liệu đã được phép công bố.</p></article>
          <article class="showcase-card product-card" data-category="animation"><div class="showcase-thumb">✦</div><div class="showcase-meta"><span>Infographic</span></div><h4>Tên sản phẩm / tác phẩm</h4><p>Giới thiệu sản phẩm trực quan của sinh viên.</p></article>
          <article class="showcase-card product-card" data-category="mv"><div class="showcase-thumb">▶</div><div class="showcase-meta"><span>Video</span></div><h4>Tên sản phẩm / video</h4><p>Thêm liên kết xem sau khi có nguồn chính thức.</p></article>
          <article class="showcase-card product-card" data-category="project"><div class="showcase-thumb">✦</div><div class="showcase-meta"><span>Dự án</span></div><h4>Tên dự án sinh viên</h4><p>Nội dung minh họa để thay bằng dự án thực tế.</p></article>
        </div>
        <nav class="showcase-pagination" data-card-pagination aria-label="Trang sản phẩm"></nav>
      </section>` },
    { label: 'Bí kíp học tốt', html: `
      <h2>Bí kíp năm nhất</h2>
      <ul>
        <li><b>Đi học đầy đủ</b>: điểm chuyên cần là điểm dễ lấy nhất.</li>
        <li><b>Viết thật nhiều</b>: tin, bài, caption, kịch bản… viết càng nhiều càng lên tay.</li>
        <li><b>Hỏi anh chị khóa trên</b>: kinh nghiệm môn học, giảng viên, tài liệu.</li>
        <li><b>Làm nhóm có kế hoạch</b>: chia việc rõ, đặt hạn sớm hơn hạn nộp.</li>
      </ul>` }
  ],
  'doi-song': [
    { label: 'Câu lạc bộ', html: `
      <h2>Câu lạc bộ &amp; đội nhóm</h2>
      <p>Tham gia CLB là cách nhanh nhất để có bạn mới và rèn kỹ năng nghề.</p>
      <div class="chips"><span>Báo chí – viết</span><span>Nhiếp ảnh</span><span>MC – dẫn chương trình</span><span>Truyền thông – sự kiện</span><span>Văn nghệ</span></div>
      <p class="small"><mark>Tên CLB cụ thể và lịch tuyển thành viên – cần điền</mark></p>` },
    { label: 'Chỗ ở', html: `
      <h2>Ký túc xá &amp; nhà trọ</h2>
      <ul>
        <li>Ký túc xá: <mark>thông tin đăng ký – cần điền</mark></li>
        <li>Thuê trọ quanh Cầu Giấy: xem phòng trực tiếp, đọc kỹ hợp đồng, hỏi rõ tiền điện nước.</li>
        <li>Đi cùng bạn khi xem phòng, không chuyển cọc khi chưa xem tận nơi.</li>
      </ul>` },
    { label: 'Ăn uống', html: `
      <h2>Ăn gì quanh trường?</h2>
      <p>Khu Xuân Thủy – Cầu Giấy có rất nhiều quán ăn sinh viên giá mềm.</p>
      <ul>
        <li>Bữa sáng: bánh mì, xôi, phở quanh cổng trường.</li>
        <li>Bữa trưa: cơm văn phòng, bún, cơm rang.</li>
        <li><mark>Quán "ruột" do anh chị khóa trên giới thiệu – cần điền</mark></li>
      </ul>` },
    { label: 'Khám phá quanh trường', html: `
      <h2>Khám phá quanh trường</h2>
      <ul>
        <li><b>Xe buýt</b>: nhiều tuyến chạy qua đường Xuân Thủy – nên làm vé tháng sinh viên.</li>
        <li><b>Xe máy / xe đạp</b>: gửi xe đúng nơi quy định, luôn đội mũ bảo hiểm.</li>
        <li>Dùng app bản đồ để tra tuyến và thời gian trước khi đi.</li>
      </ul>
      <section class="showcase" data-map>
        <div class="showcase-head"><div><h3>Địa điểm quanh Học viện</h3><p class="small">Bản đồ minh họa — kiểm tra địa chỉ và giờ hoạt động trước khi đến.</p></div><button type="button" data-filter-group="places" data-filter-value="all" aria-pressed="true">+ Gợi ý địa điểm</button></div>
        <div class="showcase-tools">
          <div class="showcase-filters">
            <button type="button" data-filter-group="places" data-filter-value="all" aria-pressed="true">Tất cả</button>
            <button type="button" data-filter-group="places" data-filter-value="food" aria-pressed="false">Ăn uống</button>
            <button type="button" data-filter-group="places" data-filter-value="coffee" aria-pressed="false">Cà phê</button>
            <button type="button" data-filter-group="places" data-filter-value="print" aria-pressed="false">In ấn</button>
            <button type="button" data-filter-group="places" data-filter-value="study" aria-pressed="false">Học nhóm</button>
          </div>
          <input type="search" data-place-search placeholder="Tìm địa điểm..." aria-label="Tìm địa điểm">
        </div>
        <div class="map-layout">
          <div class="map-canvas" aria-label="Bản đồ minh họa quanh Học viện">
            <span class="map-school">Học viện IJC</span>
            <button class="map-pin" type="button" data-map-place="food" aria-label="Ăn uống">•</button>
            <button class="map-pin" type="button" data-map-place="coffee" aria-label="Cà phê">•</button>
            <button class="map-pin" type="button" data-map-place="print" aria-label="In ấn">•</button>
            <button class="map-pin" type="button" data-map-place="study" aria-label="Học nhóm">•</button>
          </div>
          <div class="place-list">
            <article class="place-row" data-category="food"><span class="place-icon">Ă</span><div><b>Ăn uống gần trường</b><p class="small">Gợi ý khu vực — cập nhật địa điểm cụ thể</p></div></article>
            <article class="place-row" data-category="coffee"><span class="place-icon">C</span><div><b>Cà phê</b><p class="small">Không gian nghỉ ngơi, học tập</p></div></article>
            <article class="place-row" data-category="print"><span class="place-icon">I</span><div><b>In ấn &amp; photocopy</b><p class="small">Tra cứu cơ sở gần bạn</p></div></article>
            <article class="place-row" data-category="study"><span class="place-icon">H</span><div><b>Địa điểm học nhóm</b><p class="small">Gợi ý nơi học tập quanh trường</p></div></article>
          </div>
        </div>
      </section>` }
  ],
  'tin-tuc': [
    { label: 'Tin mới nhất', html: `
      <h2>Tin mới nhất</h2>
      <div class="news"><span class="date"><mark>dd/mm</mark></span><div><b><mark>Tiêu đề tin 1</mark></b><p>Tóm tắt ngắn nội dung tin.</p></div></div>
      <div class="news"><span class="date"><mark>dd/mm</mark></span><div><b><mark>Tiêu đề tin 2</mark></b><p>Tóm tắt ngắn nội dung tin.</p></div></div>
      <div class="news"><span class="date"><mark>dd/mm</mark></span><div><b><mark>Tiêu đề tin 3</mark></b><p>Tóm tắt ngắn nội dung tin.</p></div></div>` },
    { label: 'Lịch sự kiện', html: `
      <section class="showcase events-showcase" data-events>
        <div class="events-heading">
          <h2>Cuộc thi &amp; lịch sự kiện</h2>
          <div class="events-toolbar">
            <div class="showcase-filters" aria-label="Lọc sự kiện">
              <button type="button" data-filter-group="events" data-filter-value="all" aria-pressed="true">Tất cả</button>
              <button type="button" data-filter-group="events" data-filter-value="welcome" aria-pressed="false">Chào tân</button>
              <button type="button" data-filter-group="events" data-filter-value="contest" aria-pressed="false">Cuộc thi</button>
              <button type="button" data-filter-group="events" data-filter-value="academic" aria-pressed="false">Nghiệp vụ</button>
              <button type="button" data-filter-group="events" data-filter-value="certificate" aria-pressed="false">Chứng chỉ</button>
            </div>
            <input type="search" data-event-search placeholder="Tìm sự kiện..." aria-label="Tìm sự kiện">
          </div>
        </div>
        <div class="events-layout">
          <div class="events-main">
            <article class="event-feature" data-featured-event data-event-category="contest">
              <div class="event-feature-art" aria-hidden="true">▧</div>
              <div>
                <span class="event-badge">Đang diễn ra</span>
                <h3>Cuộc thi / Sự kiện nổi bật</h3>
                <p>Thông tin cuộc thi và thời hạn tham gia sẽ được cập nhật theo thông báo chính thức.</p>
                <div class="event-feature-actions"><button type="button" data-feature-details>Xem chi tiết</button><button type="button" data-feature-video>Video recap</button></div>
              </div>
            </article>
            <div class="events-grid" data-event-cards></div>
            <div class="events-footer">
              <span>Nguồn: IJC &amp; CLB · Cập nhật: DD/MM/YYYY</span>
              <nav class="events-pagination" aria-label="Trang sự kiện" data-event-pagination></nav>
            </div>
          </div>
          <aside class="events-side">
            <div class="calendar events-calendar" data-calendar>
              <div class="calendar-header"><button type="button" data-calendar-month="-1" aria-label="Tháng trước">‹</button><b data-calendar-title></b><button type="button" data-calendar-month="1" aria-label="Tháng sau">›</button></div>
              <div class="calendar-days" data-calendar-days></div>
            </div>
            <section class="calendar-upcoming">
              <h3>Sắp diễn ra</h3>
              <div data-upcoming-events></div>
            </section>
          </aside>
        </div>
      </section>` },
    { label: 'Thông báo', html: `
      <h2>Thông báo</h2>
      <ul>
        <li><mark>Thông báo về lịch học kỳ I – cần điền</mark></li>
        <li><mark>Thông báo về học phí – cần điền</mark></li>
        <li><mark>Thông báo về bảo hiểm y tế sinh viên – cần điền</mark></li>
      </ul>` },
    { label: 'Đoàn – Hội', html: `
      <h2>Hoạt động Đoàn – Hội</h2>
      <p>Đoàn Thanh niên và Hội Sinh viên thường tổ chức các hoạt động tình nguyện, văn nghệ, thể thao và các cuộc thi chuyên môn.</p>
      <p class="small"><mark>Lịch hoạt động và link đăng ký – cần điền</mark></p>` }
  ],
  'tan-sinh-vien': [
    { label: 'Checklist nhập học', html: `
      <div class="checklist-heading">
        <h2>Checklist nhập học</h2>
        <div class="checklist-filters" aria-label="Lọc checklist">
          <button type="button" data-filter-group="checklist" data-filter-value="all" aria-pressed="true">Tất cả</button>
          <button type="button" data-filter-group="checklist" data-filter-value="paperwork" aria-pressed="false">Giấy tờ</button>
          <button type="button" data-filter-group="checklist" data-filter-value="first-week" aria-pressed="false">Tuần đầu</button>
          <button type="button" data-filter-group="checklist" data-filter-value="academic" aria-pressed="false">Học vụ</button>
        </div>
      </div>
      <section class="showcase">
        <div class="checklist-progress"><div class="showcase-head"><b>Tiến độ: <span data-check-count>0/5 mục (0%)</span></b><button type="button" data-check-reset>Đặt lại</button></div><progress data-check-progress value="0" max="5"></progress></div>
        <div class="checklist-layout">
          <div class="checklist-list">
            <div class="checklist-row" data-check-category="paperwork"><input id="check-documents" type="checkbox"><label class="checklist-task" for="check-documents">Chuẩn bị hồ sơ &amp; giấy tờ nhập học</label><span class="pill">Giấy tờ</span><details class="checklist-expand"><summary aria-label="Thông tin hồ sơ nhập học"></summary><p>Đối chiếu danh sách giấy tờ với hướng dẫn nhập học chính thức; chuẩn bị bản gốc và bản sao theo yêu cầu.</p></details></div>
            <div class="checklist-row" data-check-category="academic"><input id="check-account" type="checkbox"><label class="checklist-task" for="check-account">Kích hoạt tài khoản &amp; email sinh viên</label><span class="pill">Học vụ</span><details class="checklist-expand"><summary aria-label="Thông tin tài khoản sinh viên"></summary><p>Kiểm tra hướng dẫn cấp tài khoản, đăng nhập cổng sinh viên và xác nhận có thể truy cập email trường.</p></details></div>
            <div class="checklist-row" data-check-category="first-week"><input id="check-schedule" type="checkbox"><label class="checklist-task" for="check-schedule">Tra cứu lịch học &amp; tìm phòng học</label><span class="pill">Tuần đầu</span><details class="checklist-expand"><summary aria-label="Thông tin lịch học"></summary><p>Tra cứu thời khóa biểu trên cổng chính thức, ghi lại mã phòng và kiểm tra sơ đồ khu giảng đường trước buổi học.</p></details></div>
            <div class="checklist-row" data-check-category="paperwork"><input id="check-student-card" type="checkbox"><label class="checklist-task" for="check-student-card">Làm thẻ sinh viên &amp; nộp BHYT</label><span class="pill">Giấy tờ</span><details class="checklist-expand"><summary aria-label="Thông tin thẻ sinh viên và BHYT"></summary><p>Theo dõi thông báo của Học viện về ảnh thẻ, hồ sơ và quy trình xác nhận bảo hiểm y tế.</p></details></div>
            <div class="checklist-row" data-check-category="first-week"><input id="check-advisor" type="checkbox"><label class="checklist-task" for="check-advisor">Kết nối cố vấn học tập &amp; nhóm lớp</label><span class="pill">Tuần đầu</span><details class="checklist-expand"><summary aria-label="Thông tin cố vấn học tập"></summary><p>Lưu thông tin liên hệ cố vấn học tập và tham gia nhóm lớp qua kênh do Học viện hoặc lớp cung cấp.</p></details></div>
          </div>
          <aside>
            <div class="showcase-card"><h4>Mẹo tuần đầu năm nhất</h4><p>Kiểm tra email, thời khóa biểu và các thông báo nhập học từ Học viện.</p><details><summary>Xem FAQ chi tiết</summary><p>Liên hệ đơn vị phụ trách nếu thông tin hồ sơ hoặc lịch học chưa rõ.</p></details></div>
            <div class="showcase-card"><h4>Liên kết &amp; hỗ trợ nhanh</h4>
              <div class="support-links">
                <details class="support-item"><summary>Phòng Đào tạo</summary><p>Tra cứu thông tin đăng ký học phần, lịch học và các thủ tục đào tạo qua kênh chính thức của Học viện.</p></details>
                <details class="support-item"><summary>Công tác sinh viên</summary><p>Liên hệ đơn vị phụ trách để được hướng dẫn về chế độ, chính sách và hoạt động hỗ trợ sinh viên.</p></details>
                <details class="support-item"><summary>Cổng thông tin &amp; Thư viện</summary><p>Dùng tài khoản sinh viên để truy cập thông báo, tài liệu học tập và dịch vụ thư viện.</p></details>
              </div>
            </div>
          </aside>
        </div>
      </section>` },
    { label: 'Sinh hoạt công dân', html: `
      <h2>Tuần sinh hoạt công dân</h2>
      <p>Đây là đợt sinh hoạt đầu khóa bắt buộc: phổ biến quy chế học tập, nội quy, quyền lợi và nghĩa vụ của sinh viên.</p>
      <table class="info">
        <tr><th>Thời gian</th><td><mark>cần điền</mark></td></tr>
        <tr><th>Địa điểm</th><td><mark>cần điền</mark></td></tr>
        <tr><th>Lưu ý</th><td>Đi đúng giờ, mang theo sổ bút; có điểm danh.</td></tr>
      </table>` },
    { label: 'Hỏi đáp nhanh', html: `
      <h2>Hỏi đáp nhanh</h2>
      <details open><summary>Không biết lớp mình học ở đâu?</summary><p>Xem thời khóa biểu trên cổng thông tin, hoặc hỏi lớp trưởng / cố vấn học tập.</p></details>
      <details><summary>Bỏ lỡ buổi sinh hoạt công dân thì sao?</summary><p>Liên hệ ngay văn phòng Viện để được hướng dẫn học bù.</p></details>
      <details><summary>Muốn vào CLB thì làm thế nào?</summary><p>Theo dõi fanpage các CLB trong mùa tuyển thành viên đầu năm.</p></details>` },
    { label: 'Danh bạ hỗ trợ', html: `
      <h2>Danh bạ hỗ trợ</h2>
      <table class="info">
        <tr><th>Văn phòng Viện</th><td><mark>SĐT / email – cần điền</mark></td></tr>
        <tr><th>Cố vấn học tập</th><td><mark>cần điền</mark></td></tr>
        <tr><th>Đoàn – Hội Viện</th><td><mark>fanpage – cần điền</mark></td></tr>
        <tr><th>Khẩn cấp</th><td>113 (công an) · 114 (cứu hỏa) · 115 (cấp cứu)</td></tr>
      </table>` }
  ]
};

/* ---------- Điều hướng: #trang-chu, #kham-pha, #hoc-tap, #doi-song, #tin-tuc, #tan-sinh-vien ---------- */
const PAGES = {
  'trang-chu': 'TRANG CHỦ', 'kham-pha': 'KHÁM PHÁ', 'hoc-tap': 'HỌC TẬP',
  'doi-song': 'ĐỜI SỐNG', 'tin-tuc': 'TIN TỨC', 'tan-sinh-vien': 'TÂN SINH VIÊN'
};
const home = document.getElementById('home'), sub = document.getElementById('sub');
function route() {
  const key = location.hash.slice(1);
  if (PAGES[key]) {
    sub.dataset.theme = key;
    document.getElementById('sTitleText').textContent = PAGES[key];
    document.getElementById('sTitle').style.fontSize = PAGES[key].length > 10 ? '34px' : '44px';
    sub.classList.remove('expanded');
    CONTENT[key].forEach((c, i) => items[i].querySelector('.txt').textContent = c.label);
    select(0);
    home.hidden = true; sub.hidden = false;
  } else {
    sub.hidden = true; home.hidden = false;
  }
}
addEventListener('hashchange', route);

// phóng to / thu nhỏ khung nội dung
document.getElementById('zoomBtn').addEventListener('click', () => {
  const on = sub.classList.toggle('expanded');
  document.getElementById('zoomBtn').setAttribute('aria-label', on ? 'Thu nhỏ' : 'Phóng to');
});
// chọn mục bên trái + nút trước/sau
const items = [...document.querySelectorAll('.item')];
let cur = 0;
const contentBody = document.getElementById('contentBody');

function refreshCardFilters(showcase) {
  const active = showcase.dataset.activeFilter || 'all';
  const search = (showcase.querySelector('[data-card-search]')?.value || '').trim().toLocaleLowerCase('vi');
  const cards = [...showcase.querySelectorAll('.showcase-grid .showcase-card[data-category]')];
  const matchingCards = cards.filter(card => {
    const categories = (card.dataset.category || '').split(/\s+/);
    const matchesCategory = active === 'all' || categories.includes(active);
    const matchesSearch = !search || card.textContent.toLocaleLowerCase('vi').includes(search);
    return matchesCategory && matchesSearch;
  });
  const pagination = showcase.querySelector('[data-card-pagination]');
  if (!pagination) {
    cards.forEach(card => { card.hidden = !matchingCards.includes(card); });
    return;
  }

  const pageSize = 3;
  const pageCount = Math.max(1, Math.ceil(matchingCards.length / pageSize));
  const page = Math.min(Number(showcase.dataset.cardPage || 1), pageCount);
  showcase.dataset.cardPage = String(page);
  const visibleCards = new Set(matchingCards.slice((page - 1) * pageSize, page * pageSize));
  cards.forEach(card => { card.hidden = !visibleCards.has(card); });
  pagination.innerHTML = `<button type="button" data-card-page="${Math.max(1, page - 1)}" aria-label="Trang trước" ${page === 1 ? 'disabled' : ''}>‹</button>` +
    Array.from({ length: pageCount }, (_, index) => {
    const pageNumber = index + 1;
    return `<button type="button" data-card-page="${pageNumber}" ${pageNumber === page ? 'aria-current="page"' : ''}>${pageNumber}</button>`;
  }).join('') +
    `<button type="button" data-card-page="${Math.min(pageCount, page + 1)}" aria-label="Trang sau" ${page === pageCount ? 'disabled' : ''}>›</button>`;
}

function refreshPlaceFilters(showcase) {
  const active = showcase.dataset.activeFilter || 'all';
  const search = (showcase.querySelector('[data-place-search]')?.value || '').trim().toLocaleLowerCase('vi');
  showcase.querySelectorAll('.place-row').forEach(row => {
    const matchesCategory = active === 'all' || row.dataset.category === active;
    const matchesSearch = !search || row.textContent.toLocaleLowerCase('vi').includes(search);
    row.hidden = !matchesCategory || !matchesSearch;
  });
  showcase.querySelectorAll('.map-pin').forEach(pin => {
    const row = showcase.querySelector(`.place-row[data-category="${pin.dataset.mapPlace}"]`);
    const matchesCategory = active === 'all' || pin.dataset.mapPlace === active;
    const matchesSearch = !search || (row && row.textContent.toLocaleLowerCase('vi').includes(search));
    pin.hidden = !matchesCategory || !matchesSearch;
  });
}

const EVENT_LIST = [
  { category: 'contest', title: 'Tên cuộc thi / Sự kiện', date: 15, description: 'Thông tin cuộc thi sẽ cập nhật theo thông báo chính thức.', icon: '▧' },
  { category: 'welcome', title: 'Chào tân sinh viên K47', date: 22, description: 'Lịch và địa điểm chương trình sẽ được cập nhật.', icon: '✦' },
  { category: 'academic', title: 'Hoạt động nghiệp vụ', date: 28, description: 'Thông tin hoạt động chuyên môn dành cho sinh viên.', icon: '▤' },
  { category: 'certificate', title: 'Lịch thi chứng chỉ', date: 15, description: 'Lịch đăng ký và dự thi sẽ được cập nhật.', icon: '✓' },
  { category: 'contest', title: 'Cuộc thi sinh viên IJC', date: 22, description: 'Theo dõi thể lệ và hạn đăng ký từ ban tổ chức.', icon: '▧' },
  { category: 'welcome', title: 'Sự kiện giao lưu sinh viên', date: 28, description: 'Thời gian và địa điểm sẽ được thông báo sau.', icon: '✦' }
];
const EVENT_PAGE_SIZE = 2;

function renderEventDashboard(showcase) {
  const active = showcase.dataset.activeFilter || 'all';
  const search = (showcase.querySelector('[data-event-search]')?.value || '').trim().toLocaleLowerCase('vi');
  const matches = event => (active === 'all' || event.category === active) &&
    (!search || `${event.title} ${event.description}`.toLocaleLowerCase('vi').includes(search));
  const events = EVENT_LIST.filter(matches);
  const featured = showcase.querySelector('[data-featured-event]');
  const featuredMatches = (active === 'all' || featured.dataset.eventCategory === active) &&
    (!search || featured.textContent.toLocaleLowerCase('vi').includes(search));
  featured.hidden = !featuredMatches;

  const pageCount = Math.max(1, Math.ceil(events.length / EVENT_PAGE_SIZE));
  const page = Math.min(Number(showcase.dataset.page || 1), pageCount);
  showcase.dataset.page = String(page);
  const start = (page - 1) * EVENT_PAGE_SIZE;
  const cards = showcase.querySelector('[data-event-cards]');
  cards.innerHTML = events.slice(start, start + EVENT_PAGE_SIZE).map(event => `
    <article class="showcase-card event-card" data-event-category="${event.category}">
      <div class="showcase-thumb" aria-hidden="true">${event.icon}</div>
      <h4>${event.title}</h4>
      <div class="showcase-meta"><span>${event.category === 'welcome' ? 'Chào tân' : event.category === 'contest' ? 'Cuộc thi' : event.category === 'academic' ? 'Nghiệp vụ' : 'Chứng chỉ'}</span></div>
      <p>${event.description}</p>
      <button type="button" data-event-details="${event.title}">Xem chi tiết</button>
    </article>
  `).join('') || '<p class="events-empty">Không tìm thấy sự kiện phù hợp.</p>';

  const pagination = showcase.querySelector('[data-event-pagination]');
  pagination.innerHTML = `<button type="button" data-event-page="${Math.max(1, page - 1)}" aria-label="Trang trước" ${page === 1 ? 'disabled' : ''}>‹</button>` +
    Array.from({ length: pageCount }, (_, index) => {
      const pageNumber = index + 1;
      return `<button type="button" data-event-page="${pageNumber}" ${pageNumber === page ? 'aria-current="page"' : ''}>${pageNumber}</button>`;
    }).join('') +
    `<button type="button" data-event-page="${Math.min(pageCount, page + 1)}" aria-label="Trang sau" ${page === pageCount ? 'disabled' : ''}>›</button>`;

  const calendar = showcase.querySelector('[data-calendar]');
  const month = Number(calendar.dataset.month.split('-')[1]);
  showcase.querySelector('[data-upcoming-events]').innerHTML = EVENT_LIST.slice(0, 3).map(event => `
    <div class="upcoming-row">
      <span class="upcoming-date">${String(event.date).padStart(2, '0')}/${String(month + 1).padStart(2, '0')}</span>
      <div><b>${event.title}</b><small>${event.category === 'contest' ? 'Cuộc thi' : event.category === 'welcome' ? 'Chào tân' : 'Nghiệp vụ'}</small></div>
      <button type="button" data-upcoming-day="${event.date}" aria-label="Xem ngày ${event.date}">›</button>
    </div>
  `).join('');
}

function renderCalendar(calendar, monthDate) {
  calendar.dataset.month = `${monthDate.getFullYear()}-${monthDate.getMonth()}`;
  calendar.querySelector('[data-calendar-title]').textContent =
    monthDate.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' });
  const days = calendar.querySelector('[data-calendar-days]');
  const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const offset = (new Date(monthDate.getFullYear(), monthDate.getMonth(), 1).getDay() + 6) % 7;
  const count = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
  const dateValue = calendar.dataset.selectedDate || '';
  days.innerHTML = weekdays.map(day => `<span class="weekday">${day}</span>`).join('') +
    '<span></span>'.repeat(offset) +
    Array.from({ length: count }, (_, i) => {
      const day = i + 1;
      const value = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const eventDays = (calendar.dataset.eventDays || '').split(',').map(Number);
      return `<button type="button" data-calendar-day="${value}" class="${dateValue === value ? 'selected' : ''} ${eventDays.includes(day) ? 'has-event' : ''}" aria-pressed="${dateValue === value}">${day}</button>`;
    }).join('');
}

function initializeArticleWidgets(root) {
  root.querySelectorAll('[data-card-pagination]').forEach(pagination => refreshCardFilters(pagination.closest('.showcase')));
  root.querySelectorAll('[data-calendar]').forEach(calendar => {
    const now = new Date();
    const initialMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    calendar.dataset.selectedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    calendar.dataset.eventDays = '15,22,28';
    renderCalendar(calendar, initialMonth);
  });
  root.querySelectorAll('[data-events]').forEach(showcase => {
    showcase.dataset.page = '1';
    renderEventDashboard(showcase);
  });
  root.querySelectorAll('[data-check-progress]').forEach(progress => updateChecklist(progress.closest('.showcase')));
}

function updateChecklist(showcase) {
  if (!showcase) return;
  const checks = [...showcase.querySelectorAll('.checklist-row input[type="checkbox"]')];
  const done = checks.filter(check => check.checked).length;
  const progress = showcase.querySelector('[data-check-progress]');
  if (progress) progress.value = done;
  const count = showcase.querySelector('[data-check-count]');
  if (count) count.textContent = `${done}/${checks.length} mục (${Math.round(done / checks.length * 100)}%)`;
}

function filterChecklist(showcase, category) {
  showcase.querySelectorAll('.checklist-row').forEach(row => {
    row.hidden = category !== 'all' && row.dataset.checkCategory !== category;
  });
}

contentBody.addEventListener('click', event => {
  const filterButton = event.target.closest('button[data-filter-group]');
  if (filterButton) {
    const group = filterButton.dataset.filterGroup;
    const root = filterButton.closest('.showcase') || filterButton.closest('.checklist-heading')?.parentElement;
    root.querySelectorAll(`[data-filter-group="${group}"]`).forEach(button => {
      button.setAttribute('aria-pressed', String(button === filterButton));
    });
    if (group === 'checklist') filterChecklist(root, filterButton.dataset.filterValue);
    else {
      const showcase = filterButton.closest('.showcase');
      showcase.dataset.activeFilter = filterButton.dataset.filterValue;
      if (group === 'places') refreshPlaceFilters(showcase);
      else if (group === 'events') {
        showcase.dataset.page = '1';
        renderEventDashboard(showcase);
      } else {
        showcase.dataset.cardPage = '1';
        refreshCardFilters(showcase);
      }
    }
    return;
  }

  const cardPageButton = event.target.closest('[data-card-page]');
  if (cardPageButton) {
    const showcase = cardPageButton.closest('.showcase');
    showcase.dataset.cardPage = cardPageButton.dataset.cardPage;
    refreshCardFilters(showcase);
    return;
  }

  const mapPin = event.target.closest('.map-pin');
  if (mapPin) {
    const showcase = mapPin.closest('.showcase');
    const filter = mapPin.dataset.mapPlace;
    showcase.dataset.activeFilter = filter;
    showcase.querySelectorAll('[data-filter-group="places"]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filterValue === filter));
    });
    showcase.querySelectorAll('.map-pin').forEach(pin => pin.classList.toggle('selected', pin === mapPin));
    refreshPlaceFilters(showcase);
    return;
  }

  const dayButton = event.target.closest('[data-calendar-day]');
  if (dayButton) {
    const calendar = dayButton.closest('[data-calendar]');
    calendar.dataset.selectedDate = dayButton.dataset.calendarDay;
    calendar.querySelectorAll('[data-calendar-day]').forEach(day => {
      const selected = day === dayButton;
      day.classList.toggle('selected', selected);
      day.setAttribute('aria-pressed', String(selected));
    });
    const date = new Date(`${dayButton.dataset.calendarDay}T12:00:00`);
    const heading = calendar.closest('[data-events]').querySelector('[data-selected-date]');
    if (heading) heading.textContent = date.toLocaleDateString('vi-VN', { day: 'numeric', month: 'long' });
    return;
  }

  const eventPageButton = event.target.closest('[data-event-page]');
  if (eventPageButton) {
    const showcase = eventPageButton.closest('[data-events]');
    showcase.dataset.page = eventPageButton.dataset.eventPage;
    renderEventDashboard(showcase);
    return;
  }

  const upcomingButton = event.target.closest('[data-upcoming-day]');
  if (upcomingButton) {
    const showcase = upcomingButton.closest('[data-events]');
    const calendar = showcase.querySelector('[data-calendar]');
    const [year, month] = calendar.dataset.month.split('-').map(Number);
    const day = Number(upcomingButton.dataset.upcomingDay);
    calendar.dataset.selectedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    renderCalendar(calendar, new Date(year, month, 1));
    return;
  }

  const monthButton = event.target.closest('[data-calendar-month]');
  if (monthButton) {
    const calendar = monthButton.closest('[data-calendar]');
    const [year, month] = calendar.dataset.month.split('-').map(Number);
    renderCalendar(calendar, new Date(year, month + Number(monthButton.dataset.calendarMonth), 1));
    renderEventDashboard(calendar.closest('[data-events]'));
    return;
  }

  if (event.target.closest('[data-check-reset]')) {
    const showcase = event.target.closest('.showcase');
    showcase.querySelectorAll('.checklist-row input[type="checkbox"]').forEach(check => { check.checked = false; });
    updateChecklist(showcase);
  }
});

contentBody.addEventListener('input', event => {
  const input = event.target;
  if (input.matches('[data-place-search]')) refreshPlaceFilters(input.closest('.showcase'));
  if (input.matches('[data-event-search]')) {
    const showcase = input.closest('[data-events]');
    showcase.dataset.page = '1';
    renderEventDashboard(showcase);
  }
  if (input.matches('[data-card-search]')) {
    const showcase = input.closest('.showcase');
    showcase.dataset.cardPage = '1';
    refreshCardFilters(showcase);
  }
});

contentBody.addEventListener('change', event => {
  if (event.target.matches('.checklist-row input[type="checkbox"]')) {
    updateChecklist(event.target.closest('.showcase'));
  }
});

const select = i => {
  cur = (i + items.length) % items.length;
  items.forEach((el, k) => el.classList.toggle('active', k === cur));
  const key = sub.dataset.theme, body = document.getElementById('contentBody');
  if (CONTENT[key]) {
    body.innerHTML = CONTENT[key][cur].html;
    body.scrollTop = 0;
    initializeArticleWidgets(body);
  }
};
items.forEach((el, i) => el.addEventListener('click', () => select(i)));
document.getElementById('prevBtn').addEventListener('click', () => select(cur - 1));
document.getElementById('nextBtn').addEventListener('click', () => select(cur + 1));
document.querySelector('.back').addEventListener('click', e => { e.preventDefault(); history.pushState('', '', location.pathname + location.search); route(); });

buildScene();
paintSprites();
buildPanels();
route();
fit();
addEventListener('resize', fit);