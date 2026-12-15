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
   Mỗi trang có 4 mục. Chỗ nào đánh dấu <mark>…</mark> là thông tin chưa tìm được nguồn chính thức, cần điền/xác nhận.
   Số liệu, ngày tháng lấy từ ajc.hcma.vn / ajc.edu.vn (Học viện), truyenthongtre.vn (trang của Viện),
   daotaoajc.edu.vn (Ban Quản lý Đào tạo) và báo chí — cập nhật đến 15/12/2026.
   Lưu ý: các mốc thời gian chi tiết hiện là của khóa K46 (nhập học 2026); cần cập nhật khi có lịch của K47. */
const L = (href, text) => `<a class="ext" href="${href}" target="_blank" rel="noopener">${text}</a>`;
const SRC = {
  ajc: 'https://ajc.hcma.vn/',
  fb: 'https://www.facebook.com/ajc.edu.vn',
  ttt: 'https://truyenthongtre.vn/',
  daotao: 'https://daotaoajc.edu.vn/',
  tkb: 'https://daotaoajc.edu.vn/thoi-khoa-bieu-va-lich-thi-c153.html',
  hocvu: 'https://daotaoajc.edu.vn/thong-bao-hoc-vu-c158.html',
  hocbong: 'https://daotaoajc.edu.vn/hoc-bong-che-do-chinh-sach-c168.html',
  ctsv: 'https://daotaoajc.edu.vn/site/ctctsv',
  maudon: 'https://ajc.edu.vn/cac-mau-don-danh-cho-sinh-vien-cua-phong-cong-tac-chinh-tri-va-ho-tro-sinh-vien-580.htm',
  hoidap: 'https://ajc.edu.vn/pages/hoi-dap-truc-tuyen.aspx',
  thuvienso: 'http://thuvien.ajc.edu.vn:8080/dspace/',
  thuvienmo: 'https://truyenthongtre.vn/hoc-vien-bao-chi-va-tuyen-truyen-chinh-thuc-khai-truong-thu-vien-mo-265.html',
  daihoc: 'https://ajc.edu.vn/chuyen-muc/chuyen-muc-tin-tuc-205.htm',
  tuyensinh: 'https://ajc.hcma.vn/chuyen-muc/tuyen-sinh-47.htm',
  shcd: 'https://ajc.hcma.vn/hoc-vien-bao-chi-va-tuyen-truyen-khai-mac-tuan-sinh-hoat-cong-dan-dau-khoa-cho-sinh-vien-k46-15285.htm',
  sapnhap: 'https://ajc.edu.vn/Pages/chi-tiet-tin-tuc.aspx?ItemID=12831',
  vienbaochi2019: 'https://giaoduc.net.vn/chung-toi-tham-gia-hoi-bao-voi-vi-the-moi-post196542.gd',
  sauMuoiNam: 'https://www.vietnamplus.vn/vien-bao-chi-60-nam-dat-nen-mong-ly-luan-phat-trien-bao-chi-post826219.vnp',
  dienVan60: 'https://thuonghieucongluan.com.vn/toan-van-dien-van-ky-niem-60-nam-ngay-truyen-thong-vien-bao-chi-a182141.html',
  daiHoiChiBo: 'https://ajc.hcma.vn/dai-hoi-chi-bo-vien-bao-chi--truyen-thong-nhiem-ky-20252027-doan-ket-dan-chu-phat-trien-doi-ngu-vung-manh-13409.htm',
  svTieuBieu: 'https://ajc.hcma.vn/SMPT_Publishing_UC/TinTuc/pInTinTuc.aspx?ItemID=15069&amp;UrlList=',
  hocPhi: 'https://vietnamnet.vn/hoc-vien-bao-chi-va-tuyen-truyen-cong-bo-diem-chuan-tuyen-sinh-dai-hoc-nam-2026-2543626.html',
  diemChuan: 'https://vov.vn/xa-hoi/diem-chuan-hoc-vien-bao-chi-va-tuyen-truyen-2026-nhieu-nhom-nganh-giam-3-6-diem-post1322634.vov',
  chiTieu: 'https://tuyensinhso.vn/school/hoc-vien-bao-chi-va-tuyen-truyen.html',
  quyChe: 'https://ajc.edu.vn/dai-hoc-chinh-quy-tap-trung/quyet-dinh-ve-viec-ban-hanh-quy-che-dao-tao-trinh-do-dai-hoc-theo-tin-chi-15556.htm',
  dieuChinhLich: 'https://ajc.edu.vn/dai-hoc-chinh-quy-tap-trung/thong-bao-ve-viec-dieu-chinh-lich-hoc-tu-ngay-10112026-den-ngay-13112026-15623.htm',
  noHocPhi: 'https://ajc.edu.vn/dai-hoc-chinh-quy-tap-trung/quyet-dinh-dung-hoc-doi-voi-sinh-vien-no-hoc-phi-nam-2026-15509.htm',
  tetDuongLich: 'https://ajc.edu.vn/thong-bao-lich-nghi-tet-duong-lich-nam-2027-15742.htm',
  clubsDay: 'https://songtre.com.vn/tan-sinh-vien-k46-tim-kiem-ngoi-sao-cua-rieng-minh-tai-club%E2%80%99s-day-2026-p35611.html',
  ijcFest: 'https://tienphong.vn/ijc-festival-2026-danh-thuc-nhung-vi-sao-k46-post1885798.tpo',
  welcomeAjc: 'https://daibieunhandan.vn/dem-nhac-hoi-welcome-to-ajc-2026-ban-hoa-ca-cua-tuoi-tre-truong-bao-10433341.html',
  jobFair: 'https://baoquocte.vn/ajc-job-fair-2026-diem-hen-ket-noi-sinh-vien-va-thi-truong-lao-dong-394397.html',
  songTre11: 'https://baoquocte.vn/sinh-vien-bao-chi-tich-cuc-tranh-tai-tai-giai-bao-chi-song-tre-lan-thu-xi-447541.html',
  ktx: 'https://tuyensinhso.vn/ban-tin/tan-sinh-vien-soc-vi-gia-phong-tro-c341316.html',
  dacSan: 'https://truyenthongtre.vn/gioi-thieu/dac-san-bao-chi-tre'
};
const CTDT = {
  baoIn: 'https://ajc.hcma.vn/noidung/Lists/ListTinTuc/Attachments/13489/Chuy%C3%AAn%20ng%C3%A0nh%20B%C3%A1o%20in.pdf',
  phatThanh: 'https://ajc.hcma.vn/noidung/Lists/ListTinTuc/Attachments/13491/Chuy%C3%AAn%20ng%C3%A0nh%20B%C3%A1o%20ph%C3%A1t%20thanhQ%C4%90.pdf',
  truyenHinh: 'https://ajc.hcma.vn/noidung/Lists/ListTinTuc/Attachments/13492/Chuy%C3%AAn%20ng%C3%A0nh%20B%C3%A1o%20truy%E1%BB%81n%20h%C3%ACnh.pdf',
  quayPhim: 'https://ajc.edu.vn/noidung/Lists/ListTinTuc/Attachments/13493/Chuy%C3%AAn%20ng%C3%A0nh%20Quay%20phim%20truy%E1%BB%81n%20h%C3%ACnh.pdf',
  bmdt: 'https://ajc.hcma.vn/noidung/Lists/ListTinTuc/Attachments/13536/Chuy%C3%AAn%20ng%C3%A0nh%20B%C3%A1o%20m%E1%BA%A1ng%20%C4%91i%E1%BB%87n%20t%E1%BB%AD.pdf',
  ttdpt: 'https://ajc.edu.vn/noidung/Lists/ListTinTuc/Attachments/13494/Ng%C3%A0nh%20Truy%E1%BB%81n%20th%C3%B4ng%20%C4%90PT.pdf',
  ttdc: 'https://ajc.hcma.vn/noidung/Lists/ListTinTuc/Attachments/13495/Ng%C3%A0nh%20Truy%E1%BB%81n%20th%C3%B4ng%20%C4%91%E1%BA%A1i%20ch%C3%BAng.pdf'
};
const majorCard = (cat, thumb, name, code, desc, tags, detail, career, ctdt) => `
          <article class="showcase-card" data-category="${cat}"><div class="showcase-thumb">${thumb}</div><h4>${name}</h4><p>${code}</p><p>${desc}</p><div class="showcase-meta">${tags.map(t => `<span>${t}</span>`).join('')}</div><div class="major-actions"><details><summary>Xem chi tiết</summary><p>${detail}${ctdt ? ` ${L(ctdt, 'Bản mô tả CTĐT (PDF)')}` : ''}</p></details><details><summary>Định hướng nghề nghiệp</summary><p>${career}</p></details></div></article>`;
const productCard = (cat, thumb, tag, title, desc, href) => `
          <article class="showcase-card product-card" data-category="${cat}"><div class="showcase-thumb">${thumb}</div><div class="showcase-meta"><span>${tag}</span></div><h4>${title}</h4><p>${desc}</p><a class="btn" href="${href}" target="_blank" rel="noopener">Xem trên Truyền thông trẻ</a></article>`;

const CONTENT = {
  'trang-chu': [
    { label: 'Lời chào K47', html: `
      <h2>Chào mừng tân sinh viên K47!</h2>
      <p class="lead">Từ hôm nay, bạn chính thức là một thành viên của gia đình <b>Viện Báo chí – Truyền thông (IJC)</b>, Học viện Báo chí và Tuyên truyền (AJC).</p>
      <p>Trang này là "bản đồ nhỏ" giúp bạn làm quen nhanh với IJC: Viện mình là ai, học hành ra sao, sống thế nào ở Hà Nội và cần chuẩn bị gì cho những ngày đầu.</p>
      <div class="note">✦ Thông điệp mùa nhập học: <b>"Từ người lạ thành người nhà"</b>.</div>
      <p class="small">Thông tin tổng hợp từ website Học viện (${L(SRC.ajc, 'ajc.hcma.vn')}), trang Truyền thông trẻ của Viện (${L(SRC.ttt, 'truyenthongtre.vn')}) và báo chí; cập nhật 15/12/2026. Mốc thời gian chi tiết đang lấy theo khóa K46 (nhập học 2026) để tham khảo.</p>` },
    { label: 'Giới thiệu IJC', html: `
      <h2>IJC là ai?</h2>
      <p><b>Viện Báo chí – Truyền thông</b> (Institute of Journalism and Communication – IJC) là đơn vị đào tạo báo chí – truyền thông của Học viện Báo chí và Tuyên truyền, đơn vị cấp Viện duy nhất của Học viện.</p>
      <ul>
        <li>Tiền thân là <b>Khoa Báo chí</b>, ra đời ngày <b>16/01/1962</b> theo Nghị quyết số 36-NQ/TW của Ban Bí thư (${L(SRC.sauMuoiNam, 'Vietnam+')}).</li>
        <li>Tháng <b>01/2019</b>, <b>Viện Báo chí</b> được thành lập trên cơ sở hợp nhất Khoa Báo chí và Viện Nghiên cứu Báo chí Truyền thông (${L(SRC.vienbaochi2019, 'nguồn')}).</li>
        <li>Từ <b>01/01/2024</b>, Viện Báo chí và Khoa Phát thanh – Truyền hình sáp nhập thành <b>Viện Báo chí – Truyền thông</b> (${L(SRC.sapnhap, 'ajc.edu.vn')}).</li>
        <li>Đào tạo cử nhân <b>4 năm, 130 tín chỉ</b>: ngành Báo chí (6 chuyên ngành), Truyền thông đại chúng, Truyền thông đa phương tiện.</li>
        <li>Khóa K46 (nhập học 2026) có <b>13 lớp</b> thuộc Viện.</li>
      </ul>` },
    { label: 'Cách dùng trang', html: `
      <h2>Dùng trang này thế nào?</h2>
      <ul>
        <li><b>4 thẻ thư mục</b> ở trang chủ: Trang chủ, Khám phá IJC, Học tập, Đời sống sinh viên.</li>
        <li><b>Thanh dưới cùng</b>: Sự kiện và tin tức, Góc tân sinh viên.</li>
        <li>Chọn mục ở <b>cột bên trái</b>, hoặc bấm ◁ ▷ để chuyển qua lại.</li>
        <li>Bấm biểu tượng <b>2 góc</b> ở góc phải để phóng to khung đọc, bấm lần nữa để thu nhỏ.</li>
        <li>Mũi tên <b>quay lại</b> ở góc trên bên phải đưa bạn về trang chủ.</li>
        <li>Chữ <a class="ext" href="#trang-chu">gạch chân</a> là liên kết tới nguồn chính thức; chữ <mark>tô vàng</mark> là thông tin đang chờ cập nhật.</li>
      </ul>` },
    { label: 'Liên hệ', html: `
      <h2>Liên hệ</h2>
      <table class="info">
        <tr><th>Địa chỉ</th><td>Học viện Báo chí và Tuyên truyền, 36 Xuân Thủy, Cầu Giấy, Hà Nội</td></tr>
        <tr><th>Văn phòng Viện</th><td>Nhà A1 – <mark>số tầng / phòng cần xác nhận</mark><br><span class="small">Tòa soạn Truyền thông trẻ của Viện: tầng 8, nhà A1</span></td></tr>
        <tr><th>Điện thoại</th><td>(024) 37.546.963 (tổng đài Học viện)</td></tr>
        <tr><th>Email</th><td><mark>email Văn phòng Viện – cần điền</mark><br><span class="small">Truyền thông trẻ: truyenthongtreioj@gmail.com</span></td></tr>
        <tr><th>Website</th><td>${L(SRC.ttt, 'truyenthongtre.vn')} (Viện) · ${L(SRC.ajc, 'ajc.hcma.vn')} (Học viện)</td></tr>
        <tr><th>Fanpage</th><td>${L(SRC.fb, 'facebook.com/ajc.edu.vn')} (Học viện) · <mark>fanpage Viện – cần điền</mark></td></tr>
      </table>` }
  ],
  'kham-pha': [
    { label: 'Lịch sử hình thành', html: `
      <h2>Hành trình hơn 60 năm</h2>
      <div class="timeline">
        <div><span>16/01/1962</span>Khoa Báo chí ra đời, cùng ngày thành lập Học viện.</div>
        <div><span>01/2019</span>Hợp nhất Khoa Báo chí và Viện Nghiên cứu Báo chí Truyền thông, thành lập Viện Báo chí.</div>
        <div><span>29/10/2022</span>Kỷ niệm 60 năm ngày truyền thống. Trong sáu thập kỷ, Khoa Báo chí – Viện Báo chí đào tạo gần 5.000 cử nhân báo chí, khoảng 1.200 thạc sĩ và gần 100 tiến sĩ (${L(SRC.dienVan60, 'diễn văn kỷ niệm')}).</div>
        <div><span>01/01/2024</span>Viện Báo chí sáp nhập với Khoa Phát thanh – Truyền hình thành Viện Báo chí – Truyền thông.</div>
        <div><span>2026</span>IJC Festival mùa thứ ba "Starise" chào đón tân sinh viên K46.</div>
        <div><span>16/01/2027</span>Kỷ niệm 65 năm thành lập Học viện (1962–2027).</div>
      </div>` },
    { label: 'Sứ mạng & tầm nhìn', html: `
      <h2>Sứ mạng &amp; tầm nhìn</h2>
      <p><b>Sứ mạng:</b> là đơn vị cấp Viện duy nhất của Học viện; đào tạo, nghiên cứu, tư vấn và ứng dụng phát triển báo chí – truyền thông, với lịch sử lâu đời và quy mô lớn trong cả nước.</p>
      <p><b>Tầm nhìn:</b> trở thành <b>đơn vị hàng đầu Việt Nam</b> trong lĩnh vực báo chí – truyền thông, không ngừng phấn đấu có uy tín học thuật trong khu vực và trên thế giới.</p>
      <div class="chips"><span>Đoàn kết</span><span>Đổi mới</span><span>Sáng tạo</span></div>
      <p class="small">Giá trị cốt lõi của Viện, theo bản mô tả chương trình đào tạo ${L(CTDT.baoIn, 'chuyên ngành Báo in (2024)')}.</p>` },
    { label: 'Đội ngũ giảng viên', html: `
      <h2>Đội ngũ giảng viên IJC</h2>
      <p><b>Viện Báo chí – Truyền thông</b> quy tụ đội ngũ giảng viên và chuyên gia trong lĩnh vực báo chí, truyền thông.</p>
      <section class="showcase staff-showcase" data-directory>
        <div class="showcase-head"><div><h3>Gặp gỡ đội ngũ IJC</h3><p class="small">Chức danh theo tin của Học viện và báo chí, 2024–2026.</p></div><span class="showcase-stat">Ban lãnh đạo Viện</span></div>
        <div class="showcase-tools">
          <div class="showcase-filters">
            <button type="button" data-filter-group="staff" data-filter-value="all" aria-pressed="true">Tất cả</button>
            <button type="button" data-filter-group="staff" data-filter-value="management" aria-pressed="false">Ban lãnh đạo</button>
            <button type="button" data-filter-group="staff" data-filter-value="lecturer" aria-pressed="false">Giảng viên</button>
          </div>
          <input type="search" data-card-search placeholder="Tìm giảng viên..." aria-label="Tìm giảng viên">
        </div>
        <div class="showcase-grid">
          <article class="showcase-card" data-category="management"><div class="showcase-avatar">TH</div><h4>PGS,TS. Đinh Thị Thu Hằng</h4><p>Viện trưởng · Bí thư Chi bộ Viện nhiệm kỳ 2025–2027</p><div class="showcase-meta"><span>Ban lãnh đạo</span></div></article>
          <article class="showcase-card" data-category="management"><div class="showcase-avatar">XH</div><h4>TS. Đinh Thị Xuân Hòa</h4><p>Phó Viện trưởng · Phó Bí thư Chi bộ Viện</p><div class="showcase-meta"><span>Ban lãnh đạo</span></div></article>
          <article class="showcase-card" data-category="management"><div class="showcase-avatar">LH</div><h4>TS. Lê Thu Hà</h4><p>Phó Viện trưởng</p><div class="showcase-meta"><span>Ban lãnh đạo</span></div></article>
          <article class="showcase-card" data-category="lecturer"><div class="showcase-avatar">PD</div><h4>TS. Lương Thị Phương Diệp</h4><p>Tổng Biên tập trang Truyền thông trẻ của Viện</p><div class="showcase-meta"><span>Truyền thông trẻ</span></div></article>
          <article class="showcase-card" data-category="lecturer"><div class="showcase-avatar">IJC</div><h4><mark>Trưởng bộ môn – cần điền</mark></h4><p>Chức vụ / Bộ môn</p><div class="showcase-meta"><span>Giảng viên</span></div></article>
          <article class="showcase-card" data-category="lecturer"><div class="showcase-avatar">IJC</div><h4><mark>Giảng viên – cần điền</mark></h4><p>Lĩnh vực chuyên môn</p><div class="showcase-meta"><span>Giảng viên</span></div></article>
        </div>
        <div class="profile-feature">
          <details class="profile-video"><summary>▶<br><b>Video chia sẻ</b></summary><p class="small"><mark>Video sẽ được bổ sung khi có nội dung chính thức.</mark></p></details>
          <div class="note"><b>Sinh viên tiêu biểu</b><br>Ngày 16/6/2026, Giám đốc Học viện gặp mặt và trao học bổng cho 16 sinh viên tiêu biểu của Viện nhân Ngày Báo chí Cách mạng Việt Nam (${L(SRC.svTieuBieu, 'ajc.hcma.vn')}).</div>
          <nav class="showcase-pagination" data-card-pagination aria-label="Trang đội ngũ"></nav>
        </div>
      </section>
      <p class="small">Nguồn: ${L(SRC.daiHoiChiBo, 'Đại hội Chi bộ Viện (03/2025)')}, ${L(SRC.svTieuBieu, 'tin ngày 16/6/2026')}, ${L(SRC.ttt, 'truyenthongtre.vn')}.</p>` },
    { label: 'Khuôn viên', html: `
      <h2>Khuôn viên Học viện</h2>
      <p>Học viện nằm tại <b>36 Xuân Thủy, Cầu Giấy, Hà Nội</b> – khu vực tập trung nhiều trường đại học, rất tiện đi lại.</p>
      <ul>
        <li><b>Giảng đường &amp; phòng học:</b> nhà A1 (11 tầng, khu hành chính – văn phòng khoa/viện), A2, A3 và các giảng đường B1, B3, B8, B9. <b>Hội trường lớn</b> (khoảng 800 chỗ) là nơi diễn ra sinh hoạt công dân, đêm nhạc chào tân.</li>
        <li><b>Thư viện mở:</b> tầng 4–5 nhà A2, khai trương 26/11/2025; mở cửa <b>thứ Hai – thứ Sáu, 8:00–17:00</b>; có phòng đọc quốc tế, phòng thảo luận nhóm, phòng tra cứu điện tử (${L(SRC.thuvienmo, 'chi tiết')}). Thư viện số: ${L(SRC.thuvienso, 'thuvien.ajc.edu.vn')}.</li>
        <li><b>Phòng thực hành:</b> Học viện có studio truyền hình, studio phát thanh và phòng dựng phục vụ thực hành nghiệp vụ; năm 2026 Học viện đẩy mạnh chuyển đổi số tòa soạn mô phỏng. Vị trí cụ thể: <mark>cần điền</mark></li>
      </ul>` }
  ],
  'hoc-tap': [
    { label: 'Ngành học & tín chỉ', html: `
      <h2>Ngành học &amp; chương trình</h2>
      <p>Viện quản lý <b>ngành Báo chí</b> (mã 7320101, 6 chuyên ngành), <b>Truyền thông đại chúng</b> (7320105) và <b>Truyền thông đa phương tiện</b> (7320104). Chỉ tiêu dưới đây là của năm tuyển sinh 2026.</p>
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
        <div class="showcase-grid major-grid">${[
          majorCard('journalism', 'B', 'Báo in', 'Mã xét tuyển BC602 · 50 chỉ tiêu', 'Chuyên ngành của ngành Báo chí, chương trình 130 tín chỉ.', ['Báo chí', 'Báo in'],
            'Sáng tạo tác phẩm thông tấn, chính luận; tổ chức sản xuất sản phẩm báo in và thiết kế dự án báo chí – truyền thông.',
            'Phóng viên, biên tập viên tại báo, tạp chí, hãng tin; cán bộ truyền thông tại cơ quan, tổ chức; nghiên cứu, giảng dạy.', CTDT.baoIn),
          majorCard('journalism', '◉', 'Ảnh báo chí', 'Mã xét tuyển BC603 · 50 chỉ tiêu', 'Điểm chuẩn 2026: 28,1 (thang 40).', ['Báo chí', 'Ảnh'],
            'Chuyên ngành ảnh của ngành Báo chí: tác nghiệp, sáng tác và biên tập ảnh báo chí.',
            'Phóng viên ảnh, biên tập ảnh tại cơ quan báo chí, hãng tin và đơn vị truyền thông.', ''),
          majorCard('journalism', '♪', 'Báo phát thanh', 'Mã xét tuyển BC604 · 50 chỉ tiêu', 'Chương trình mới áp dụng từ khóa tuyển sinh 2024–2025.', ['Báo chí', 'Phát thanh'],
            'Sáng tạo và tổ chức sản xuất chương trình, sản phẩm phát thanh, podcast.',
            'Phóng viên, biên tập viên, người dẫn chương trình tại đài phát thanh và cơ quan báo chí.', CTDT.phatThanh),
          majorCard('journalism', '▶', 'Báo truyền hình', 'Mã xét tuyển BC605 · 100 chỉ tiêu', 'Điểm chuẩn 2026: 32,83 (thang 40).', ['Báo chí', 'Truyền hình'],
            'Phát hiện đề tài, xây dựng kịch bản, tổ chức thông tin – hình ảnh và sản xuất tác phẩm truyền hình.',
            'Phóng viên, biên tập viên tại đài truyền hình, cơ quan báo chí, bộ phận truyền thông của tổ chức, doanh nghiệp.', CTDT.truyenHinh),
          majorCard('journalism', '▣', 'Quay phim truyền hình', 'Mã xét tuyển BC606 · 50 chỉ tiêu', 'Yêu cầu sức khỏe tốt, không dị tật về mắt; nam cao từ 1m62, nữ từ 1m58.', ['Báo chí', 'Quay phim'],
            'Tư duy hình ảnh, quy trình và phương pháp sáng tạo sản phẩm quay phim truyền hình.',
            'Quay phim tin tức, phóng sự, MV, TVC; quay phim tại đài truyền hình, cơ quan báo chí, công ty truyền thông.', CTDT.quayPhim),
          majorCard('journalism', '@', 'Báo mạng điện tử', 'Mã xét tuyển BC607 · 100 chỉ tiêu', 'Điểm chuẩn 2026: khoảng 32 (thang 40).', ['Báo chí', 'Báo điện tử'],
            'Tổ chức sản xuất sản phẩm báo mạng điện tử, chương trình tương tác, báo chí dữ liệu.',
            'Phóng viên, biên tập viên báo điện tử; quản trị nội dung số tại cơ quan báo chí, tổ chức, doanh nghiệp.', CTDT.bmdt),
          majorCard('communication', 'T', 'Truyền thông đại chúng', 'Mã ngành 7320105 · 100 chỉ tiêu', 'Sử dụng máy quay, máy ảnh, phần mềm dựng và lựa chọn kênh truyền thông phù hợp.', ['Truyền thông'],
            'Lý luận và thực hành truyền thông đại chúng; tổ chức sản xuất sản phẩm truyền thông.',
            'Chuyên viên sáng tạo nội dung (copywriter, kịch bản), quản lý hình ảnh – thương hiệu, phụ trách dự án truyền thông.', CTDT.ttdc),
          majorCard('communication', '✦', 'Truyền thông đa phương tiện', 'Mã ngành 7320104 · 150 chỉ tiêu', 'Điểm chuẩn 2026: 27,23 (thang 30) – cao nhất trong các ngành xét thang 30.', ['Truyền thông', 'Đa phương tiện'],
            'Quy trình sáng tạo và tổ chức sản xuất sản phẩm truyền thông đa phương tiện: kịch bản, chụp ảnh, quay, dựng, thiết kế.',
            'Sáng tạo nội dung đa phương tiện, quản lý chiến dịch – dự án truyền thông, khởi nghiệp trong lĩnh vực truyền thông số.', CTDT.ttdpt)
        ].join('')}
        </div>
        <nav class="showcase-pagination" data-card-pagination aria-label="Trang ngành học"></nav>
      </section>
      <p class="small">Nguồn: ${L(SRC.chiTieu, 'chỉ tiêu 2026')}, ${L(SRC.diemChuan, 'điểm chuẩn 2026 (VOV)')}. Quan hệ công chúng thuộc Khoa Quan hệ công chúng và Quảng cáo, không thuộc Viện.</p>
      <h3>Học theo tín chỉ là gì?</h3>
      <ul>
        <li>Mỗi môn học (học phần) có số <b>tín chỉ</b> nhất định; chương trình của Viện gồm <b>130 tín chỉ</b>, tích lũy đủ thì được xét tốt nghiệp.</li>
        <li>Học phí tính theo tín chỉ: với K46, dự kiến <b>558.800 đ/tín chỉ</b> (chương trình chuẩn) và <b>1.175.400 đ/tín chỉ</b> (chương trình đã kiểm định), chưa gồm 13 tín chỉ GDTC, GDQP-AN (${L(SRC.hocPhi, 'nguồn')}).</li>
        <li>Điểm học phần thường gồm điểm chuyên cần, giữa kỳ và cuối kỳ – xem kỹ <b>đề cương</b> ngay buổi đầu.</li>
        <li>Quyết định ban hành Quy chế đào tạo trình độ đại học theo tín chỉ được Học viện đăng ngày 21/10/2026 – ${L(SRC.quyChe, 'đọc quy chế')}.</li>
      </ul>` },
    { label: 'Đăng ký học phần', html: `
      <h2>Đăng ký học phần</h2>
      <div class="steps">
        <div><b>1</b>Theo dõi ${L(SRC.hocvu, 'Thông báo học vụ')} và ${L(SRC.tkb, 'Thời khóa biểu – lịch thi')} trên chuyên trang đào tạo ${L(SRC.daotao, 'daotaoajc.edu.vn')}</div>
        <div><b>2</b>Đăng nhập cổng đăng ký bằng tài khoản sinh viên: <mark>link cổng – cần xác nhận</mark></div>
        <div><b>3</b>Chọn lớp học phần, kiểm tra trùng lịch</div>
        <div><b>4</b>Xác nhận và chụp lại kết quả đăng ký</div>
      </div>
      <p class="small">Năm nhất thường được xếp sẵn lịch học – hỏi lớp trưởng / cố vấn học tập nếu chưa rõ. Ban Quản lý Đào tạo (bộ phận Đại học) làm việc tại tầng 3, nhà A1.</p>` },
    { label: 'Tài liệu & sản phẩm', html: `
      <h2>Tài liệu &amp; sản phẩm sinh viên</h2>
      <ul>
        <li>Làm quen <b>Thư viện mở</b> (tầng 4–5 nhà A2) và ${L(SRC.thuvienso, 'Thư viện số')} để mượn, tra cứu giáo trình.</li>
        <li>Đọc báo mỗi ngày – với dân báo chí, đây là "bài tập về nhà" quan trọng nhất.</li>
        <li>Lưu tài liệu theo từng môn trên Drive, đặt tên file rõ ràng.</li>
      </ul>
      <section class="showcase">
        <div class="showcase-head"><div><h3>Sản phẩm trên Truyền thông trẻ</h3><p class="small">Tác phẩm đăng trên ${L(SRC.ttt, 'truyenthongtre.vn')} – trang tin của Viện.</p></div><span class="showcase-stat">Tác phẩm 2026</span></div>
        <div class="showcase-tools product-toolbar">
          <div class="showcase-filters">
            <button type="button" data-filter-group="products" data-filter-value="all" aria-pressed="true">Tất cả</button>
            <button type="button" data-filter-group="products" data-filter-value="megastory" aria-pressed="false">Megastory</button>
            <button type="button" data-filter-group="products" data-filter-value="reportage" aria-pressed="false">Phóng sự</button>
            <button type="button" data-filter-group="products" data-filter-value="mv" aria-pressed="false">MV</button>
            <button type="button" data-filter-group="products" data-filter-value="project" aria-pressed="false">Dự án</button>
          </div>
          <input type="search" data-card-search placeholder="Tìm sản phẩm..." aria-label="Tìm sản phẩm">
        </div>
        <div class="showcase-grid">${[
          productCard('megastory', '✦', 'Megastory', 'Khi mắt có thể bị lừa (3 kỳ)', '23/09/2026 · Deepfake, kiểm chứng thông tin và niềm tin vào hình ảnh.', 'https://truyenthongtre.vn/khi-mat-co-the-bi-lua-khi-bang-chung-cung-co-the-bi-lam-gia-ky-1-2731.html'),
          productCard('megastory', '✦', 'Megastory', 'Nguyễn Thế Nghị: Hơn 20 năm giữ lửa rối nước Đào Thục', '24/08/2026 · Chân dung người hồi sinh phường rối nước quê hương.', 'https://truyenthongtre.vn/nguyen-the-nghi-hon-20-nam-giu-lua-roi-nuoc-dao-thuc-2708.html'),
          productCard('megastory', '✦', 'Megastory', 'Tổ ấm nhỏ ôm trọn mảnh đời cô đơn – Kỳ 1', '24/09/2026 · Trạm cứu hộ chó mèo bị bỏ rơi ở Hà Nội.', 'https://truyenthongtre.vn/to-am-nho-om-tron-manh-doi-co-don-ky-1-noi-nhung-manh-doi-bi-lang-quen-nhat-nhanh-lai-anh-sang-2736.html'),
          productCard('reportage', '▶', 'Phóng sự', 'Lớp học đặc biệt trên đỉnh Suối Giàng', '25/09/2026 · Lớp học miễn phí duy trì hơn 5 năm ở vùng cao.', 'https://truyenthongtre.vn/lop-hoc-dac-biet-tren-dinh-suoi-giang-2748.html'),
          productCard('reportage', '▶', 'Phóng sự', 'Phép màu tại Thụy An', '24/09/2026 · Những người chăm sóc người khuyết tật tại Ba Vì.', 'https://truyenthongtre.vn/phep-mau-tai-thuy-an-2740.html'),
          productCard('reportage', '▶', 'Phóng sự', 'TAGOM – Từ "tái sinh" rác thải đến lối sống xanh', '24/09/2026 · Phân loại rác thành thói quen trong cộng đồng.', 'https://truyenthongtre.vn/tagom-tu-tai-sinh-rac-thai-den-lan-toa-loi-song-xanh-trong-cong-dong-2739.html'),
          productCard('mv', '♪', 'MV', 'Official MV Remake "Cha Già Rồi Đúng Không?"', 'Câu chuyện cha con và những yêu thương khó nói.', 'https://truyenthongtre.vn/official-mv-remake-cha-gia-roi-dung-khong-2751.html'),
          productCard('mv', '♪', 'MV', 'MV Viral "Đâu Còn Lẻ Loi"', 'MV về sự kiên cường và những gắn kết bền chặt.', 'https://truyenthongtre.vn/mv-viral-dau-con-le-loi-2744.html'),
          productCard('project', '▤', 'Dự án', 'Phố cổ Hà Nội – nơi thời gian lắng lại', 'Dự án báo chí – truyền thông về nhịp sống phố cổ.', 'https://truyenthongtre.vn/pho-co-ha-noi-noi-thoi-gian-lang-lai-trong-nhip-song-voi-va-2661.html')
        ].join('')}
        </div>
        <nav class="showcase-pagination" data-card-pagination aria-label="Trang sản phẩm"></nav>
      </section>` },
    { label: 'Bí kíp học tốt', html: `
      <h2>Bí kíp năm nhất</h2>
      <ul>
        <li><b>Đi học đầy đủ</b>: điểm chuyên cần là điểm dễ lấy nhất.</li>
        <li><b>Viết thật nhiều</b>: tin, bài, caption, kịch bản… viết càng nhiều càng lên tay – thử gửi bài cho Truyền thông trẻ hoặc ${L(SRC.dacSan, 'Đặc san Báo chí Trẻ')}.</li>
        <li><b>Hỏi anh chị khóa trên</b>: kinh nghiệm môn học, giảng viên, tài liệu.</li>
        <li><b>Làm nhóm có kế hoạch</b>: chia việc rõ, đặt hạn sớm hơn hạn nộp.</li>
        <li><b>Lo sớm chuẩn đầu ra</b>: ngoại ngữ và tin học là điều kiện tốt nghiệp – Học viện tổ chức thi định kỳ tại trường.</li>
      </ul>` }
  ],
  'doi-song': [
    { label: 'Câu lạc bộ', html: `
      <h2>Câu lạc bộ &amp; đội nhóm</h2>
      <p>Tham gia CLB là cách nhanh nhất để có bạn mới và rèn kỹ năng nghề. Viện có <b>5 CLB nghiệp vụ</b>:</p>
      <div class="chips"><span>Sóng Trẻ News</span><span>Phát thanh Sóng trẻ</span><span>Báo chí – Truyền thông</span><span>Truyền hình sinh viên</span><span>Đặc san Báo chí Trẻ</span></div>
      <p>Mùa tuyển thành viên thường mở đầu năm học: năm 2026, ngày hội <b>Club's Day "STARLIGHT"</b> (21/9) trong khuôn khổ IJC Festival là nơi K46 gặp gỡ các CLB (${L(SRC.clubsDay, 'Sóng trẻ')}).</p>
      <p class="small"><mark>Lịch tuyển thành viên năm 2027 và fanpage từng CLB – cần điền</mark></p>` },
    { label: 'Chỗ ở', html: `
      <h2>Ký túc xá &amp; nhà trọ</h2>
      <ul>
        <li><b>Ký túc xá</b> nằm trong khuôn viên Học viện, do Phòng Quản trị và Quản lý ký túc xá phụ trách. Nhu cầu rất cao – năm 2024 KTX đã kín chỗ từ tháng 8 (${L(SRC.ktx, 'nguồn')}), nên hãy đăng ký ngay khi có thông báo nhập học.</li>
        <li>Hồ sơ, mức phí KTX năm học 2027–2028: <mark>cần điền khi có thông báo</mark></li>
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
            <span class="map-school">Học viện AJC</span>
            <button class="map-pin" type="button" data-map-place="food" aria-label="Ăn uống">•</button>
            <button class="map-pin" type="button" data-map-place="coffee" aria-label="Cà phê">•</button>
            <button class="map-pin" type="button" data-map-place="print" aria-label="In ấn">•</button>
            <button class="map-pin" type="button" data-map-place="study" aria-label="Học nhóm">•</button>
          </div>
          <div class="place-list">
            <article class="place-row" data-category="food"><span class="place-icon">Ă</span><div><b>Ăn uống gần trường</b><p class="small"><mark>Gợi ý khu vực — cập nhật địa điểm cụ thể</mark></p></div></article>
            <article class="place-row" data-category="coffee"><span class="place-icon">C</span><div><b>Cà phê</b><p class="small"><mark>Không gian nghỉ ngơi, học tập — cần điền</mark></p></div></article>
            <article class="place-row" data-category="print"><span class="place-icon">I</span><div><b>In ấn &amp; photocopy</b><p class="small"><mark>Tra cứu cơ sở gần bạn — cần điền</mark></p></div></article>
            <article class="place-row" data-category="study"><span class="place-icon">H</span><div><b>Thư viện mở (nhà A2)</b><p class="small">Tầng 4–5 nhà A2 · phòng thảo luận nhóm · T2–T6, 8:00–17:00</p></div></article>
          </div>
        </div>
      </section>` }
  ],
  'tin-tuc': [
    { label: 'Tin mới nhất', html: `
      <h2>Tin mới nhất</h2>
      <div class="news"><span class="date">14/12</span><div><b>${L('https://truyenthongtre.vn/nhung-tro-ngai-cua-sinh-vien-khiem-thi-sau-canh-cua-giang-duong-2896.html', 'Những trở ngại của sinh viên khiếm thị sau cánh cửa giảng đường')}</b><p>Loạt bài mới trên Truyền thông trẻ – trang tin của Viện.</p></div></div>
      <div class="news"><span class="date">12/12</span><div><b>${L('https://ajc.edu.vn/hoc-vien-bao-chi-va-tuyen-truyen-khai-giangcac-lop-cao-hoc-nghien-cuu-sinh-khoa-32-dot-2-nam-2026-15748.htm', 'Khai giảng các lớp cao học, nghiên cứu sinh khóa 32 đợt 2')}</b><p>Lễ khai giảng tại Hội trường lớn với 440 tân học viên cao học.</p></div></div>
      <div class="news"><span class="date">09/12</span><div><b>${L(SRC.tetDuongLich, 'Thông báo lịch nghỉ Tết Dương lịch năm 2027')}</b><p>Xem chi tiết trong văn bản đính kèm trên website Học viện.</p></div></div>
      <div class="news"><span class="date">16/10</span><div><b>${L(SRC.ijcFest, 'IJC Festival 2026: Đánh thức những vì sao K46')}</b><p>Sự kiện chào tân thường niên của Viện trở lại mùa thứ ba với chủ đề "Starise".</p></div></div>
      <div class="news"><span class="date">09/10</span><div><b>${L(SRC.welcomeAjc, 'Welcome to AJC 2026: Festivia')}</b><p>Đêm nhạc chào tân sinh viên K46 mùa thứ 16 tại Hội trường lớn.</p></div></div>` },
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
              <button type="button" data-filter-group="events" data-filter-value="milestone" aria-pressed="false">Dấu mốc</button>
            </div>
            <input type="search" data-event-search placeholder="Tìm sự kiện..." aria-label="Tìm sự kiện">
          </div>
        </div>
        <div class="events-layout">
          <div class="events-main">
            <article class="event-feature" data-featured-event data-event-category="welcome">
              <div class="event-feature-art" aria-hidden="true">★</div>
              <div>
                <span class="event-badge">Mùa thứ 3 · 2026</span>
                <h3>IJC Festival 2026: STARISE</h3>
                <p>Chuỗi chào tân thường niên của Viện: Club's Day, cuộc thi ảnh – video theo lớp, Giải Báo chí Sóng trẻ lần thứ XI và đêm đại nhạc hội ngày 13/10.</p>
                <div class="event-feature-actions"><a class="btn" href="${SRC.ijcFest}" target="_blank" rel="noopener">Xem chi tiết</a><a class="btn" href="${SRC.clubsDay}" target="_blank" rel="noopener">Club's Day</a></div>
              </div>
            </article>
            <div class="events-grid" data-event-cards></div>
            <div class="events-footer">
              <span>Nguồn: ajc.hcma.vn, truyenthongtre.vn &amp; báo chí · Cập nhật: 15/12/2026</span>
              <nav class="events-pagination" aria-label="Trang sự kiện" data-event-pagination></nav>
            </div>
          </div>
          <aside class="events-side">
            <div class="calendar events-calendar" data-calendar>
              <div class="calendar-header"><button type="button" data-calendar-month="-1" aria-label="Tháng trước">‹</button><b data-calendar-title></b><button type="button" data-calendar-month="1" aria-label="Tháng sau">›</button></div>
              <div class="calendar-days" data-calendar-days></div>
            </div>
            <section class="calendar-upcoming">
              <h3>Sắp diễn ra &amp; gần đây</h3>
              <div data-upcoming-events></div>
            </section>
          </aside>
        </div>
      </section>` },
    { label: 'Thông báo', html: `
      <h2>Thông báo</h2>
      <ul>
        <li><b>Lịch học:</b> K46 bắt đầu kế hoạch học tập năm học 2026–2027 từ 24/8/2026; Học viện từng ${L(SRC.dieuChinhLich, 'điều chỉnh lịch học 10–13/11/2026')} và đã có ${L(SRC.tetDuongLich, 'lịch nghỉ Tết Dương lịch 2027')}. Lịch học kỳ I của K47: <mark>cần điền</mark></li>
        <li><b>Học phí:</b> K46 dự kiến 558.800 đ/tín chỉ (chương trình chuẩn), 1.175.400 đ/tín chỉ (chương trình đã kiểm định); các ngành lý luận chính trị được miễn học phí (${L(SRC.hocPhi, 'nguồn')}). Nộp đúng hạn – Học viện đã ${L(SRC.noHocPhi, 'ra quyết định dừng học với sinh viên nợ học phí năm 2026')}.</li>
        <li><b>Khám sức khỏe:</b> Học viện ban hành kế hoạch khám sức khỏe cho sinh viên K46 – theo dõi mục ${L(SRC.daihoc, 'Đại học chính quy tập trung')}.</li>
        <li><b>Bảo hiểm y tế sinh viên:</b> <mark>thông báo BHYT – cần điền</mark></li>
        <li><b>Học bổng, chế độ chính sách:</b> xem ${L(SRC.hocbong, 'daotaoajc.edu.vn')}.</li>
      </ul>` },
    { label: 'Đoàn – Hội', html: `
      <h2>Hoạt động Đoàn – Hội</h2>
      <p>Đoàn Thanh niên và Hội Sinh viên thường tổ chức các hoạt động tình nguyện, văn nghệ, thể thao và các cuộc thi chuyên môn. Một số hoạt động năm 2026:</p>
      <ul>
        <li><b>IJC Festival</b> – chuỗi chào tân của Viện (Club's Day, STORIA, đêm đại nhạc hội 13/10).</li>
        <li><b>Giải Báo chí Sóng trẻ lần thứ XI</b> – sân chơi tác phẩm báo chí, phim trẻ, dự án truyền thông (${L(SRC.songTre11, 'nguồn')}).</li>
        <li><b>Welcome to AJC</b> – đêm nhạc chào tân của Học viện, mùa thứ 16 diễn ra ngày 8/10/2026.</li>
        <li><b>AJC Job Fair</b> – ngày hội việc làm 16/5/2026, chủ đề "Mảnh ghép của tương lai" (${L(SRC.jobFair, 'nguồn')}).</li>
      </ul>
      <p class="small"><mark>Fanpage Liên chi đoàn – Liên chi hội Viện và link đăng ký – cần điền</mark></p>` }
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
            <div class="checklist-row" data-check-category="paperwork"><input id="check-documents" type="checkbox"><label class="checklist-task" for="check-documents">Xác nhận nhập học &amp; chuẩn bị hồ sơ</label><span class="pill">Giấy tờ</span><details class="checklist-expand"><summary aria-label="Thông tin hồ sơ nhập học"></summary><p>Xác nhận nhập học trực tuyến trên cổng của Bộ GD&amp;ĐT đúng hạn (năm 2026: trước 17h ngày 21/8), rồi đối chiếu giấy tờ với hướng dẫn nhập học của Học viện. K46 làm thủ tục tại trường ngày 22/8/2026.</p></details></div>
            <div class="checklist-row" data-check-category="academic"><input id="check-account" type="checkbox"><label class="checklist-task" for="check-account">Kích hoạt tài khoản &amp; email sinh viên</label><span class="pill">Học vụ</span><details class="checklist-expand"><summary aria-label="Thông tin tài khoản sinh viên"></summary><p>Kiểm tra hướng dẫn cấp tài khoản, đăng nhập cổng sinh viên và xác nhận có thể truy cập email trường. <mark>Đường dẫn cổng sinh viên – cần điền</mark></p></details></div>
            <div class="checklist-row" data-check-category="first-week"><input id="check-schedule" type="checkbox"><label class="checklist-task" for="check-schedule">Tra cứu lịch học &amp; tìm phòng học</label><span class="pill">Tuần đầu</span><details class="checklist-expand"><summary aria-label="Thông tin lịch học"></summary><p>Xem mục Thời khóa biểu – lịch thi trên daotaoajc.edu.vn, ghi lại mã phòng (A1, A2, A3, B1, B3, B8, B9…) và đi thử một vòng trước buổi học.</p></details></div>
            <div class="checklist-row" data-check-category="paperwork"><input id="check-student-card" type="checkbox"><label class="checklist-task" for="check-student-card">Làm thẻ sinh viên, khám sức khỏe &amp; BHYT</label><span class="pill">Giấy tờ</span><details class="checklist-expand"><summary aria-label="Thông tin thẻ sinh viên và BHYT"></summary><p>Theo dõi thông báo của Học viện về ảnh thẻ, kế hoạch khám sức khỏe đầu khóa và quy trình xác nhận bảo hiểm y tế.</p></details></div>
            <div class="checklist-row" data-check-category="first-week"><input id="check-advisor" type="checkbox"><label class="checklist-task" for="check-advisor">Dự Tuần sinh hoạt công dân &amp; vào nhóm lớp</label><span class="pill">Tuần đầu</span><details class="checklist-expand"><summary aria-label="Thông tin cố vấn học tập"></summary><p>Tuần sinh hoạt công dân là bắt buộc. Lưu liên hệ cố vấn học tập và tham gia nhóm lớp qua kênh do Viện hoặc lớp cung cấp.</p></details></div>
          </div>
          <aside>
            <div class="showcase-card"><h4>Mẹo tuần đầu năm nhất</h4><p>Đọc kỹ hướng dẫn nhập học của Học viện, kiểm tra email, thời khóa biểu và các thông báo học vụ mỗi ngày.</p><details><summary>Xem FAQ chi tiết</summary><p>Có thể gửi câu hỏi qua mục ${L(SRC.hoidap, 'Hỏi – đáp trực tuyến')} của Học viện nếu thông tin hồ sơ hoặc lịch học chưa rõ.</p></details></div>
            <div class="showcase-card"><h4>Liên kết &amp; hỗ trợ nhanh</h4>
              <div class="support-links">
                <details class="support-item"><summary>Ban Quản lý Đào tạo</summary><p>Bộ phận Đại học: tầng 3, nhà A1. Thông báo học vụ, thời khóa biểu, lịch thi tại ${L(SRC.daotao, 'daotaoajc.edu.vn')}.</p></details>
                <details class="support-item"><summary>Công tác sinh viên</summary><p>Phòng Công tác chính trị và Hỗ trợ sinh viên: ${L(SRC.maudon, 'các mẫu đơn')}, ${L(SRC.ctsv, 'tin công tác sinh viên')}, ${L(SRC.hocbong, 'học bổng – chế độ chính sách')}.</p></details>
                <details class="support-item"><summary>Cổng thông tin &amp; Thư viện</summary><p>Tin tức tại ${L(SRC.ajc, 'ajc.hcma.vn')}; Thư viện mở tầng 4–5 nhà A2; ${L(SRC.thuvienso, 'Thư viện số')}.</p></details>
              </div>
            </div>
          </aside>
        </div>
      </section>` },
    { label: 'Sinh hoạt công dân', html: `
      <h2>Tuần sinh hoạt công dân</h2>
      <p>Đây là đợt sinh hoạt đầu khóa bắt buộc: phổ biến quy chế đào tạo, công tác sinh viên, quyền lợi và nghĩa vụ, khen thưởng – kỷ luật, cùng các kỹ năng học tập.</p>
      <table class="info">
        <tr><th>Thời gian</th><td>K47: <mark>cần điền</mark><br><span class="small">Tham khảo K46: 24/8 – 11/9/2026, khai mạc sáng 24/8 (${L(SRC.shcd, 'ajc.hcma.vn')})</span></td></tr>
        <tr><th>Địa điểm</th><td>Hội trường lớn, Học viện Báo chí và Tuyên truyền</td></tr>
        <tr><th>Nội dung</th><td>Lịch sử – truyền thống Học viện; quy chế đào tạo, công tác sinh viên, chế độ chính sách, ngoại trú; tư tưởng Hồ Chí Minh, an ninh mạng; phương pháp học, chuẩn đầu ra ngoại ngữ – tin học; kỹ năng giao tiếp, làm việc nhóm, ứng dụng AI; Đoàn – Hội, CLB, thư viện số.</td></tr>
        <tr><th>Lưu ý</th><td>Đi đúng giờ, mang theo sổ bút; có điểm danh.</td></tr>
      </table>` },
    { label: 'Hỏi đáp nhanh', html: `
      <h2>Hỏi đáp nhanh</h2>
      <details open><summary>Không biết lớp mình học ở đâu?</summary><p>Xem ${L(SRC.tkb, 'Thời khóa biểu – lịch thi')} trên daotaoajc.edu.vn, hoặc hỏi lớp trưởng / cố vấn học tập.</p></details>
      <details><summary>Bỏ lỡ buổi sinh hoạt công dân thì sao?</summary><p>Liên hệ ngay văn phòng Viện để được hướng dẫn học bù.</p></details>
      <details><summary>Muốn vào CLB thì làm thế nào?</summary><p>Đến Club's Day trong IJC Festival (thường vào tháng 9) và theo dõi fanpage các CLB trong mùa tuyển thành viên.</p></details>
      <details><summary>Thư viện mở cửa khi nào?</summary><p>Thư viện mở ở tầng 4–5 nhà A2, thứ Hai – thứ Sáu, 8:00–17:00.</p></details>
      <details><summary>Cần mẫu đơn (giấy xác nhận sinh viên, miễn giảm…) ở đâu?</summary><p>Tải tại trang ${L(SRC.maudon, 'mẫu đơn dành cho sinh viên')} của Phòng Công tác chính trị và Hỗ trợ sinh viên.</p></details>` },
    { label: 'Danh bạ hỗ trợ', html: `
      <h2>Danh bạ hỗ trợ</h2>
      <table class="info">
        <tr><th>Tổng đài Học viện</th><td>(024) 37.546.963</td></tr>
        <tr><th>Văn phòng Viện</th><td>Nhà A1 – <mark>SĐT / email – cần điền</mark></td></tr>
        <tr><th>Ban QL Đào tạo</th><td>Bộ phận Đại học, tầng 3 nhà A1 · ${L(SRC.daotao, 'daotaoajc.edu.vn')}</td></tr>
        <tr><th>Truyền thông trẻ</th><td>Tầng 8 nhà A1 · truyenthongtreioj@gmail.com</td></tr>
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
  // Hỗ trợ cả dạng #trang và #trang/số-mục (vd: #tan-sinh-vien/1 mở thẳng mục "Sinh hoạt công dân")
  const [key, itemIndex] = location.hash.slice(1).split('/');
  if (PAGES[key]) {
    sub.dataset.theme = key;
    document.getElementById('sTitleText').textContent = PAGES[key];
    document.getElementById('sTitle').style.fontSize = PAGES[key].length > 10 ? '34px' : '44px';
    sub.classList.remove('expanded');
    CONTENT[key].forEach((c, i) => items[i].querySelector('.txt').textContent = c.label);
    select(Math.min(Math.max(Number(itemIndex) || 0, 0), CONTENT[key].length - 1));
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

/* Sự kiện: date = ngày chính xác (YYYY-MM-DD, hiện trên lịch); when = mô tả thời gian khi chưa có ngày cụ thể;
   sort = ngày dùng để sắp xếp khi chỉ có "when". url = nguồn tin để bấm "Xem chi tiết". */
const EVENT_LIST = [
  { category: 'milestone', title: 'Kỷ niệm 65 năm thành lập Học viện', date: '2027-01-16', description: 'Học viện và Khoa Báo chí cùng ra đời ngày 16/01/1962.', icon: '★' },
  { category: 'certificate', title: 'Thi đánh giá năng lực ngoại ngữ (khung 6 bậc)', date: '2026-12-12', description: 'Kỳ thi 12–13/12/2026 tại Học viện; đã có thông báo tra cứu điểm và phúc khảo.', icon: '✓', url: 'https://ajc.edu.vn/thong-bao-ve-viec-tra-cuu-diem-thi-ky-thi-danh-gia-nang-luc-ngoai-ngu-theo-khung-nang-luc-ngoai-ngu-dung-cho-viet-nam-ky-thi-ngay-1213122026-va-phuc-khao-bai-thi-15756.htm' },
  { category: 'welcome', title: 'Đêm đại nhạc hội IJC Festival 2026', date: '2026-10-13', description: 'Mùa thứ ba của sự kiện chào tân thường niên của Viện, chủ đề "Starise".', icon: '♪', url: SRC.ijcFest },
  { category: 'welcome', title: 'Welcome to AJC 2026: Festivia', date: '2026-10-08', description: 'Đêm nhạc chào tân sinh viên K46 của Học viện, mùa thứ 16, tại Hội trường lớn.', icon: '✦', url: SRC.welcomeAjc },
  { category: 'contest', title: 'Giải Báo chí Sóng trẻ lần thứ XI', when: '2026', sort: '2026-09-23', description: 'Hạng mục tác phẩm báo chí, phim trẻ, dự án báo chí – truyền thông.', icon: '▧', url: SRC.songTre11 },
  { category: 'welcome', title: "Club's Day 2026: STARLIGHT", date: '2026-09-21', description: '5 CLB nghiệp vụ của Viện giao lưu, tuyển thành viên K46.', icon: '✦', url: SRC.clubsDay },
  { category: 'contest', title: 'Cuộc thi Video Online "STORIA"', when: 'Tháng 9/2026', sort: '2026-09-18', description: 'Dành cho 13 lớp K46 của Viện; bình chọn trên fanpage IJC Festival.', icon: '▶', url: 'https://vietbao.vn/storia-tan-binh-truong-bao-thap-sang-mang-xa-hoi-bang-nhung-thuoc-phim-sang-tao-607815.html' },
  { category: 'welcome', title: 'Khai mạc Tuần sinh hoạt công dân K46', date: '2026-08-24', description: 'Hội trường lớn; đợt sinh hoạt kéo dài đến 11/9/2026.', icon: '✦', url: SRC.shcd },
  { category: 'welcome', title: 'Ngày hội Tiếp sinh K46', date: '2026-08-22', description: 'Tân sinh viên K46 làm thủ tục nhập học tại Học viện.', icon: '✦', url: 'https://songtre.com.vn/ngay-dau-nhap-hoc-cua-tan-sinh-vien-k46-hoc-vien-bao-chi-va-tuyen-truyen-p35250.html' },
  { category: 'academic', title: 'AJC Job Fair 2026', date: '2026-05-16', description: 'Ngày hội việc làm "Mảnh ghép của tương lai" kết nối sinh viên với doanh nghiệp.', icon: '▤', url: SRC.jobFair }
];
const EVENT_PAGE_SIZE = 2;
const EVENT_LABELS = { welcome: 'Chào tân', contest: 'Cuộc thi', academic: 'Nghiệp vụ', certificate: 'Chứng chỉ', milestone: 'Dấu mốc' };
const formatEventDate = iso => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
const todayISO = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };
const eventsOn = iso => EVENT_LIST.filter(event => event.date === iso);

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
      <div class="showcase-meta"><span>${EVENT_LABELS[event.category]}</span><span>${event.date ? formatEventDate(event.date) : event.when}</span></div>
      <p>${event.description}</p>
      ${event.url ? `<a class="btn" href="${event.url}" target="_blank" rel="noopener">Xem chi tiết</a>` : ''}
    </article>
  `).join('') || '<p class="events-empty">Không tìm thấy sự kiện phù hợp.</p>';

  const pagination = showcase.querySelector('[data-event-pagination]');
  pagination.innerHTML = `<button type="button" data-event-page="${Math.max(1, page - 1)}" aria-label="Trang trước" ${page === 1 ? 'disabled' : ''}>‹</button>` +
    Array.from({ length: pageCount }, (_, index) => {
      const pageNumber = index + 1;
      return `<button type="button" data-event-page="${pageNumber}" ${pageNumber === page ? 'aria-current="page"' : ''}>${pageNumber}</button>`;
    }).join('') +
    `<button type="button" data-event-page="${Math.min(pageCount, page + 1)}" aria-label="Trang sau" ${page === pageCount ? 'disabled' : ''}>›</button>`;

  // Cột "Sắp diễn ra & gần đây": ưu tiên sự kiện sắp tới, sau đó là sự kiện vừa diễn ra
  const today = todayISO();
  const dated = EVENT_LIST.filter(event => event.date);
  const upcoming = dated.filter(event => event.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const recent = dated.filter(event => event.date < today).sort((a, b) => b.date.localeCompare(a.date));
  showcase.querySelector('[data-upcoming-events]').innerHTML = [...upcoming, ...recent].slice(0, 3).map(event => `
    <div class="upcoming-row">
      <span class="upcoming-date">${event.date.slice(8, 10)}/${event.date.slice(5, 7)}</span>
      <div><b>${event.title}</b><small>${event.date >= today ? 'Sắp diễn ra' : 'Đã diễn ra'} · ${EVENT_LABELS[event.category]}</small></div>
      <button type="button" data-upcoming-date="${event.date}" aria-label="Xem ngày ${formatEventDate(event.date)} trên lịch">›</button>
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
      const dayEvents = eventsOn(value);
      const title = dayEvents.length ? ` title="${dayEvents.map(event => event.title.replace(/"/g, '&quot;')).join(' · ')}"` : '';
      return `<button type="button" data-calendar-day="${value}" class="${dateValue === value ? 'selected' : ''} ${dayEvents.length ? 'has-event' : ''}" aria-pressed="${dateValue === value}"${title}>${day}</button>`;
    }).join('');
}

function initializeArticleWidgets(root) {
  root.querySelectorAll('[data-card-pagination]').forEach(pagination => refreshCardFilters(pagination.closest('.showcase')));
  root.querySelectorAll('[data-calendar]').forEach(calendar => {
    const now = new Date();
    const initialMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    calendar.dataset.selectedDate = todayISO();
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

  const upcomingButton = event.target.closest('[data-upcoming-date]');
  if (upcomingButton) {
    const showcase = upcomingButton.closest('[data-events]');
    const calendar = showcase.querySelector('[data-calendar]');
    const [year, month] = upcomingButton.dataset.upcomingDate.split('-').map(Number);
    calendar.dataset.selectedDate = upcomingButton.dataset.upcomingDate;
    renderCalendar(calendar, new Date(year, month - 1, 1));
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