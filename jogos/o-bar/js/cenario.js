'use strict';
// O bar: tudo desenhado em código, na mesma escala dos personagens.
const MW = 1120, MH = 512, CHAO = 196, FIM = 470;
const MESAS = [{ x: 430, y: 330, rx: 44, ry: 17 }, { x: 660, y: 412, rx: 44, ry: 17 }, { x: 800, y: 292, rx: 44, ry: 17 }];
const BALCAO = { x: 312, y: 250 }, FUMO = { x: 1010, y: 330, rx: 84, ry: 92 };
const tela2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const acaso = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

function desenhaFundo(nomeBar, drink) {
  const c = tela2(MW, MH), g = c.getContext('2d'), q = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, rnd = acaso(77);
  // parede de tijolo
  q(0, 0, MW, CHAO, '#431421');
  for (let y = 14, l = 0; y < 150; y += 10, l++) for (let x = -(l % 2) * 11; x < MW; x += 22) { const t = rnd(), k = t < .12 ? '#94433a' : t < .5 ? '#7a2f33' : t < .8 ? '#6c2830' : '#5b1f2b'; q(x, y, 20, 8, k); q(x, y, 20, 1, '#a35646'); q(x, y + 7, 20, 1, '#4d1a27'); }
  q(0, 0, MW, 14, '#2b0e1a'); q(0, 12, MW, 3, '#7a4526'); q(0, 15, MW, 1, '#1a0812');
  // lambri
  q(0, 146, MW, 50, '#6d3a22'); q(0, 144, MW, 4, '#a8653a'); q(0, 148, MW, 1, '#3a1a14');
  for (let x = 6; x < MW; x += 34) { q(x, 154, 26, 32, '#5a2d1d'); q(x, 154, 26, 1, '#3a1a14'); q(x, 154, 1, 32, '#3a1a14'); q(x + 1, 185, 25, 1, '#a8653a'); q(x + 25, 155, 1, 30, '#8d5130'); }
  q(0, 189, MW, 7, '#3a1a14'); q(0, 189, MW, 1, '#8d5130');
  // piso
  for (let y = CHAO, i = 0; y < MH; i++) { const h = 9 + i * 1.6 | 0; for (let x = -((i * 97) % 140); x < MW; x += 140) { const t = rnd(), k = t < .3 ? '#a4633a' : t < .65 ? '#96582f' : '#8a4f2c'; q(x, y, 139, h, k); q(x, y, 139, 1, '#b97749'); q(x + 139, y, 1, h, '#5b2f20'); for (let n = 0; n < 5; n++) q(x + rnd() * 110, y + 2 + rnd() * (h - 3), 8 + rnd() * 22, 1, rnd() < .5 ? '#7f4727' : '#ad6b40'); } q(0, y + h - 1, MW, 1, '#5b2f20'); y += h; }
  q(0, CHAO, MW, 5, 'rgba(40,10,24,.55)'); q(0, CHAO + 5, MW, 5, 'rgba(40,10,24,.28)');
  // colunas
  for (const x of [344, 890]) { q(x - 1, 14, 28, 182, '#1f0b14'); q(x, 14, 26, 182, '#5a2d1d'); q(x + 2, 14, 5, 182, '#8d5130'); q(x + 20, 14, 6, 182, '#3a1a14'); q(x - 5, 184, 36, 12, '#1f0b14'); q(x - 4, 185, 34, 10, '#6d3a22'); q(x - 4, 185, 34, 2, '#a8653a'); q(x - 5, 14, 36, 9, '#6d3a22'); q(x - 5, 22, 36, 2, '#1f0b14'); }
  // estante de garrafas
  q(66, 34, 232, 108, '#1f0b14'); q(68, 36, 228, 104, '#3d1b1c'); const gar = ['#2f9a63', '#d99a2b', '#c23b3b', '#e9dfc8', '#3b6fb8', '#8a4aa8', '#e36f2b'];
  for (const y of [70, 104, 138]) { for (let x = 74; x < 288; x += 13) { const k = gar[rnd() * 7 | 0], h = 17 + (rnd() * 8 | 0); if (rnd() < .1) continue; q(x - 1, y - h, 10, h, '#1f0b14'); q(x, y - h + 1, 8, h - 1, k); q(x + 2, y - h - 6, 4, 7, '#1f0b14'); q(x + 3, y - h - 5, 2, 7, k); q(x + 1, y - h + 2, 2, h - 5, 'rgba(255,255,255,.45)'); q(x, y - 9, 8, 5, '#f3e6c4'); q(x + 6, y - h + 1, 2, h - 1, 'rgba(40,0,30,.3)'); } q(66, y, 232, 5, '#8d5130'); q(66, y, 232, 1, '#d08a55'); q(66, y + 4, 232, 1, '#1f0b14'); }
  // letreiro com o nome do bar
  const L = 392, T = 30, LW = 236, LH = 62; q(L + 40, 14, 3, 20, '#1f0b14'); q(L + LW - 43, 14, 3, 20, '#1f0b14'); q(L - 2, T - 2, LW + 4, LH + 4, '#1f0b14'); q(L, T, LW, LH, '#d9a52e'); q(L + 6, T + 6, LW - 12, LH - 12, '#2a0b1a'); q(L, T, LW, 2, '#fff0b0');
  for (let x = L + 5; x < L + LW - 3; x += 12) { q(x, T + 2, 3, 3, '#fff7d0'); q(x, T + LH - 5, 3, 3, '#fff7d0'); } for (let y = T + 14; y < T + LH - 8; y += 12) { q(L + 2, y, 3, 3, '#fff7d0'); q(L + LW - 5, y, 3, 3, '#fff7d0'); }
  let nf = 24; g.textAlign = 'center'; g.textBaseline = 'middle'; do { nf -= 2; g.font = `${nf}px "Press Start 2P", monospace`; } while (nf > 8 && g.measureText(nomeBar).width > LW - 22);
  g.fillStyle = '#b3122f'; g.fillText(nomeBar, L + LW / 2 + 2, T + LH / 2 + 3); g.fillStyle = '#ffd34d'; g.fillText(nomeBar, L + LW / 2, T + LH / 2 + 1);
  // lousa do drink do dia
  q(700, 36, 128, 74, '#1f0b14'); q(702, 38, 124, 70, '#a8653a'); q(706, 42, 116, 62, '#1d2b28'); g.fillStyle = '#f3e6c4'; g.font = '16px "Jersey 20", monospace'; g.fillText('drink do dia', 764, 54); g.fillStyle = drink.cor; g.font = '18px "Jersey 20", monospace';
  drink.nome.split(' ').forEach((p, i, a) => g.fillText(p, 764, 78 + (i - (a.length - 1) / 2) * 16));
  q(660, 104, 26, 32, '#1f0b14'); q(661, 105, 24, 30, '#f3e6c4'); q(664, 109, 18, 2, '#b3122f'); q(664, 114, 14, 2, '#6d3a22'); q(664, 119, 16, 2, '#6d3a22'); q(664, 125, 18, 5, '#b3122f');
  // fumódromo: saída para a noite
  q(936, 34, 150, 162, '#1f0b14'); q(940, 38, 142, 158, '#1b2145'); for (let i = 0; i < 30; i++) q(944 + rnd() * 132, 42 + rnd() * 70, 1, 1, '#ffe9b8'); g.fillStyle = '#ffe9b8'; g.beginPath(); g.arc(1052, 66, 11, 0, 7); g.fill(); g.fillStyle = '#1b2145'; g.beginPath(); g.arc(1047, 63, 10, 0, 7); g.fill();
  for (let x = 940, i = 0; x < 1082; i++) { const w = 16 + (i * 7) % 13, h = 30 + (i * 23) % 40; q(x, 176 - h, w, h + 20, i % 2 ? '#121633' : '#0e1129'); for (let y = 182 - h; y < 172; y += 9) for (let a = x + 3; a < x + w - 3; a += 6) if (rnd() < .4) q(a, y, 2, 3, '#ffcf5a'); x += w; }
  q(936, 34, 5, 162, '#6d3a22'); q(1081, 34, 5, 162, '#6d3a22'); q(936, 34, 150, 6, '#a8653a');
  q(958, 16, 106, 24, '#1f0b14'); q(960, 18, 102, 20, '#2a5fc0'); q(960, 18, 102, 2, '#8db8ff'); g.fillStyle = '#fff'; g.font = '18px "Jersey 20", monospace'; g.fillText('FUMÓDROMO', 1011, 29);
  g.fillStyle = '#b3122f'; g.beginPath(); g.moveTo(912, CHAO); g.lineTo(919, CHAO); g.lineTo(899, FIM + 4); g.lineTo(889, FIM + 4); g.fill();
  g.fillStyle = 'rgba(24,28,66,.3)'; g.beginPath(); g.moveTo(919, CHAO); g.lineTo(MW, CHAO); g.lineTo(MW, FIM + 4); g.lineTo(899, FIM + 4); g.fill();
  // poças de luz no chão
  for (const [x, y, rx, ry] of [...MESAS.map(m => [m.x, m.y + 6, 118, 46]), [190, 290, 150, 42], [1010, 330, 86, 60]]) for (let i = 0; i < 3; i++) { g.fillStyle = x > 950 ? 'rgba(140,190,255,.05)' : 'rgba(255,206,110,.11)'; g.beginPath(); g.ellipse(x, y, rx - i * rx * .26, ry - i * ry * .26, 0, 0, 7); g.fill(); }
  // cortina de veludo nas pontas e boca de cena
  for (const [x0, s] of [[0, 1], [MW, -1]]) for (let i = 0; i < 46; i++) { const k = ['#7c0f22', '#a5152c', '#c91f38', '#a5152c', '#7c0f22', '#5a0a1a'][(i / 3 | 0) % 6], y1 = 470 - Math.abs(Math.sin(i * .35)) * 6; q(x0 + s * i - (s < 0 ? 1 : 0), 0, 1, y1, k); }
  for (let x = 0; x < MW; x++) { const k = Math.sin(x * .16), h = 16 + Math.abs(Math.sin(x * Math.PI / 80)) * 9; q(x, 0, 1, h, k > .4 ? '#c91f38' : k > -.3 ? '#a5152c' : '#7c0f22'); q(x, h, 1, 2, '#e8b93c'); }
  q(0, FIM, MW, 3, '#d08a55'); q(0, FIM + 3, MW, 9, '#5b2f20'); q(0, FIM + 12, MW, MH - FIM, '#14060d'); for (let x = 30; x < MW; x += 90) { q(x, FIM + 3, 14, 5, '#1f0b14'); q(x + 2, FIM + 4, 10, 2, '#ffe28a'); }
  return c;
}
function desenhaBalcao() {
  const c = tela2(BALCAO.x + 6, 84), g = c.getContext('2d'), q = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, w = BALCAO.x - 8;
  q(44, 12, w - 42, 66, '#1f0b14'); q(44, 14, w - 44, 62, '#b3202f'); for (let x = 50; x < w - 10; x += 42) { q(x, 26, 34, 42, '#8d1526'); q(x, 26, 34, 1, '#5a0a1a'); q(x, 26, 1, 42, '#5a0a1a'); q(x + 1, 67, 33, 1, '#ea4a55'); }
  q(44, 8, w - 38, 9, '#1f0b14'); q(44, 9, w - 39, 6, '#d08a55'); q(44, 9, w - 39, 2, '#ffc88c'); q(44, 72, w - 44, 5, '#5a0a1a'); q(w - 5, 14, 5, 62, '#8d1526');
  const copo = x => { q(x, -0, 9, 10, '#1f0b14'); q(x + 1, 3, 7, 6, '#f6a821'); q(x + 1, 1, 7, 3, '#fffaf0'); }; copo(90); copo(104); copo(236); q(150, 3, 26, 6, '#1f0b14'); q(151, 4, 24, 4, '#e9dfc8'); for (let i = 0; i < 6; i++) q(153 + i * 4, 1, 3, 4, i % 2 ? '#e3a04a' : '#c97b32');
  return c;
}
function desenhaMesa() {
  const c = tela2(110, 74), g = c.getContext('2d'), e = (x, y, a, b, k) => { g.fillStyle = k; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }, q = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  e(55, 62, 42, 11, 'rgba(40,8,24,.4)'); q(50, 30, 11, 32, '#1f0b14'); q(52, 30, 7, 31, '#6d3a22'); q(52, 30, 2, 31, '#a8653a'); e(55, 62, 18, 5, '#1f0b14'); e(55, 61, 16, 4, '#6d3a22');
  g.fillStyle = '#1f0b14'; g.beginPath(); g.moveTo(8, 24); g.lineTo(5, 43); for (let i = 0; i <= 10; i++) g.lineTo(5 + i * 10, 43 + (i % 2 ? 5 : 0) + Math.sin(i / 10 * Math.PI) * 9); g.lineTo(102, 24); g.fill();
  const t = tela2(110, 74), h = t.getContext('2d'); h.fillStyle = '#000'; h.beginPath(); h.moveTo(9, 24); h.lineTo(7, 42); for (let i = 0; i <= 10; i++) h.lineTo(7 + i * 9.6, 42 + (i % 2 ? 4 : 0) + Math.sin(i / 10 * Math.PI) * 9); h.lineTo(101, 24); h.fill(); h.globalCompositeOperation = 'source-atop';
  for (let y = 0; y < 74; y += 6) for (let x = 0; x < 110; x += 6) { h.fillStyle = (x + y) / 6 % 2 ? '#f6ead6' : x / 6 % 2 ? '#e8505a' : '#c42236'; h.fillRect(x, y, 6, 6); } h.fillStyle = 'rgba(60,0,40,.3)'; h.fillRect(74, 0, 40, 74); g.drawImage(t, 0, 0);
  e(55, 24, 47, 14, '#1f0b14'); const m = tela2(110, 74), n = m.getContext('2d'); n.beginPath(); n.ellipse(55, 23.5, 46, 13, 0, 0, 7); n.fill(); n.globalCompositeOperation = 'source-atop'; for (let y = 8, i = 0; y < 40; y += 4, i++) for (let x = 0; x < 110; x += 8) { n.fillStyle = (x / 8 + i) % 2 ? '#fff6e6' : '#e23b4a'; n.fillRect(x, y, 8, 4); } g.drawImage(m, 0, 0);
  q(51, 8, 9, 14, '#1f0b14'); q(52, 9, 7, 12, '#e9dfc8'); q(54, 3, 3, 6, '#ffb52e'); q(55, 1, 1, 5, '#fff3b0'); for (const x of [26, 76]) { q(x, 12, 10, 14, '#1f0b14'); q(x + 1, 16, 8, 9, '#f6a821'); q(x + 1, 12, 8, 4, '#fffaf0'); q(x + 2, 17, 2, 6, '#ffd777'); }
  return c;
}
function desenhaLampada() { const c = tela2(30, 86), g = c.getContext('2d'), q = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; q(14, 0, 2, 58, '#1f0b14'); for (let i = 0; i < 11; i++) { q(14 - i - 1, 56 + i, i * 2 + 4, 1, '#1f0b14'); q(14 - i, 56 + i, i * 2 + 2, 1, i < 3 ? '#e8505a' : '#c42236'); q(14 - i, 56 + i, 2, 1, '#ff8a8a'); } q(2, 67, 26, 2, '#1f0b14'); q(10, 69, 10, 5, '#fff3b0'); q(12, 74, 6, 2, '#ffd34d'); return c; }
function desenhaCopo(tipo) {
  const c = tela2(26, 34), g = c.getContext('2d'), q = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  if (tipo === 'cerveja') { q(4, 6, 15, 26, '#5a260c'); q(19, 12, 5, 13, '#5a260c'); q(19, 15, 2, 7, '#00000000'); g.clearRect(19, 15, 2, 7); q(5, 9, 13, 22, '#f6a821'); q(6, 11, 3, 18, '#ffd777'); q(15, 10, 3, 21, '#d67a14'); q(11, 14, 2, 14, '#ffc04a'); q(3, 4, 17, 8, '#5a260c'); q(4, 5, 15, 6, '#fffaf0'); q(6, 2, 5, 4, '#5a260c'); q(7, 3, 4, 3, '#fffaf0'); q(12, 1, 6, 5, '#5a260c'); q(13, 2, 4, 4, '#fffaf0'); q(6, 11, 3, 3, '#fffaf0'); q(5, 9, 13, 1, '#e9d9bf'); }
  else { const k = tipo; for (let i = 0; i < 12; i++) { q(2 + i * .8 | 0, 6 + i, 22 - (i * 1.6 | 0), 1, '#250a20'); q(3 + (i * .8 | 0), 6 + i, 20 - (i * 1.6 | 0), 1, i < 3 ? '#e8f4ff' : k); q(4 + (i * .8 | 0), 6 + i, 3, 1, '#fff'); } q(11, 18, 4, 11, '#250a20'); q(12, 18, 2, 11, '#cfe6f5'); q(6, 29, 14, 4, '#250a20'); q(7, 30, 12, 2, '#cfe6f5'); q(18, 1, 2, 9, '#250a20'); q(14, 1, 5, 5, '#ff3f55'); q(15, 2, 1, 1, '#fff'); }
  return c;
}
