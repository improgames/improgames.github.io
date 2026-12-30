const $ = s => document.querySelector(s);
const c = $('#c'), g = c.getContext('2d');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mem = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('entraesai.' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('entraesai.' + k, JSON.stringify(v)) } catch {} }
};
const sorteia = a => a[Math.random() * a.length | 0];
const mistura = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
const esc = s => String(s).replace(/[&<>"]/g, x => '&#' + x.charCodeAt() + ';');

/* ---------- ajustes de dificuldade: uma linha por cena da partida ---------- */
// n = professores, pal = ms por palavra, folga = ms depois da frase
const NIVEL = [
  { n: 3, pal: 150, folga: 3000, ensaio: true },
  { n: 4, pal: 130, folga: 2400 },
  { n: 5, pal: 115, folga: 1900 }];
// ensaio: a placa de cada um só some depois do primeiro acerto; até lá a cena espera por ele e errar não custa chance
const VIDAS = 3;

/* ---------- som ---------- */
let ac, mudo = mem.get('mudo', false);
function pronto() { try { ac ??= new (window.AudioContext || webkitAudioContext)(); if (ac.state == 'suspended') ac.resume(); return !mudo } catch { return false } }
function nota(f, d = .12, t = 0, tipo = 'square', v = .06) {
  if (!pronto()) return;
  const o = ac.createOscillator(), a = ac.createGain(), q = ac.currentTime + t;
  o.type = tipo; o.frequency.value = f; a.gain.setValueAtTime(v, q); a.gain.exponentialRampToValueAtTime(.0001, q + d);
  o.connect(a).connect(ac.destination); o.start(q); o.stop(q + d);
}
let chiado;
function palma(t, v) {
  if (!chiado) { chiado = ac.createBuffer(1, ac.sampleRate * .06, ac.sampleRate); const d = chiado.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2 }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = chiado;
  f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 1500; a.gain.value = v;
  s.connect(f).connect(a).connect(ac.destination); s.start(ac.currentTime + t);
}
const VOZ = [330, 165, 196, 147, 294, 175];
const som = {
  fala: i => nota(VOZ[i] * (.94 + Math.random() * .16), .07, 0, 'triangle', .1),
  certo: () => { nota(660, .09); nota(990, .16, .07) },
  errado: () => { nota(190, .16, 0, 'sawtooth', .05); nota(130, .3, .13, 'sawtooth', .05) },
  palmas: () => { if (pronto()) for (let i = 0; i < 80; i++) palma(Math.random() * 2, .22 * (1 - i / 110)) },
  comeca: () => [0, .28, .56].forEach(t => nota(110, .16, t, 'triangle', .22))
};
function botaoSom() {
  $('#som').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l5 4v-13l-5 4z" fill="currentColor"/>${mudo ? '<path d="M16.500 9.500l5 5m0-5l-5 5"/>' : '<path d="M16 9a4.500 4.500 0 0 1 0 6M18.500 6a8.500 8.500 0 0 1 0 12"/>'}</svg>`;
  $('#som').setAttribute('aria-label', mudo ? 'Ligar o som' : 'Desligar o som');
}
$('#som').onclick = () => { mudo = !mudo; mem.set('mudo', mudo); botaoSom(); som.certo() };

/* ---------- relógio do jogo: para quando a aba some ---------- */
let T = 0, sessao = 0, espera = [];
class Parou extends Error {}
const ate = (cond, max = 1e9) => new Promise((ok, no) => espera.push({ cond, fim: T + max, ok, no, s: sessao }));
const dorme = ms => ate(() => false, ms);
function relogio() {
  const l = espera; espera = [];
  for (const e of l) e.s != sessao ? e.no(new Parou) : e.cond() || T >= e.fim ? e.ok() : espera.push(e);
}

/* ---------- elenco e lugares ---------- */
let W, H, D, L = {}, atores = [], cortina = 1, cortinaAlvo = 1, modo = 'capa', J = null, numeros = [];
const el = i => atores.find(a => a.i == i);
function medidas() {
  W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2.5);
  c.width = W * D; c.height = H * D;
  const n = atores.length || 6, hud = H <= 560 ? 46 : 54, pw = Math.min(W, 1120), capa = modo == 'capa';
  const pe = $('.pe'), base = modo == 'jogo' ? Math.max(84, Math.min(H * .22, 178)) : pe ? pe.offsetHeight : 200;
  const chao = H - base, col = pw >= 720 || n < 4 ? n : Math.ceil(n / 2), fil = Math.ceil(n / col), vao = .8;
  const topo = capa ? hud + Math.min(W * .4, H * .24) : hud + (H <= 560 ? 78 : W >= 900 ? 150 : 138);
  const s = Math.max(.42, Math.min(pw / col / 112, (chao - 14 - topo) / (152 * (1 + vao * (fil - 1))), 2.3));
  L = { hud, pw, px: (W - pw) / 2, chao, base, s, s2: Math.min(pw / n / 114, (base - (H <= 560 ? 24 : 38)) / 156, 1.3), prof: 152 * s * vao * (fil - 1) + 46 * Math.min(1, s) + 14 };
  atores.forEach((a, k) => {
    const frente = k < col, nl = frente ? col : n - col, j = frente ? k : k - col;
    a.px = L.px + (j + .5) / nl * pw; a.py = chao - 14 - (frente ? 0 : 152 * s * vao);
    a.cx = L.px + (k + .5) / n * pw; a.cy = H - (H <= 560 ? 22 : 34);
    lugar(a, true);
  });
  const r = document.documentElement.style; r.setProperty('--ty', hud + H * .022 + 'px'); r.setProperty('--tf', Math.min(W * .21, H * .125, 150) + 'px');
  $('#b').style.top = hud + 10 + 'px'; $('#cx').style.width = pw + 'px'; $('#cx').style.height = base + 'px';
  figuras(); cenario();
}
function lugar(a, ja) {
  const p = a.on ? [a.px, a.py, L.s] : modo == 'capa' ? [a.cx < W / 2 ? -90 * L.s : W + 90 * L.s, a.py, L.s] : [a.cx, a.cy, L.s2];
  if (ja) { [a.x, a.y, a.s] = p; a.mov = null } else a.mov = { de: [a.x, a.y, a.s], pa: p, t: 0, d: calmo ? 1 : modo == 'capa' ? 1100 : 430 };
}
function monta(ids, dentro) {
  atores = ids.map((i, k) => ({ i, on: dentro.includes(k), pose: 0, x: 0, y: 0, s: 1, t0: Math.random() * 9 }));
}
// cada boneco vira imagem uma vez só; "vulto" é a sombra de quem saiu da coxia
let FIG = {};
function figuras() {
  FIG = {}; const k = Math.min(L.s * D, 4);
  const faz = f => { const v = document.createElement('canvas'); v.width = 128 * k; v.height = 162 * k; const x = v.getContext('2d'); x.scale(k, k); x.translate(0, 4); f(x); return v };
  for (const a of atores) for (const p of [0, 1, 2, 3, 4, 5]) FIG[a.i + '' + p] = faz(x => boneco(x, PROFES[a.i], p));
  for (const a of atores) FIG[a.i + 'v'] = faz(x => { boneco(x, PROFES[a.i], 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#453a3a'; x.fillRect(0, -4, 128, 170) });
}
const figura = (n, x, y, s) => g.drawImage(FIG[n], x - 64 * s, y - 156 * s, 128 * s, 162 * s);

/* ---------- o palco do Improclube ---------- */
let fundo;
function cenario() {
  fundo = document.createElement('canvas'); fundo.width = c.width; fundo.height = c.height;
  const f = fundo.getContext('2d'); f.scale(D, D);
  const { px, pw, chao, prof, hud } = L, tras = chao - prof, mad = Math.min(px, 90) * .8;
  f.fillStyle = '#f26f26'; f.fillRect(0, 0, W, H);
  f.fillStyle = '#262020'; f.fillRect(px - (px > 20 ? 20 : 0), 0, pw + (px > 20 ? 40 : 0), H);
  f.fillRect(0, 0, W, hud);
  f.fillStyle = '#d45a17'; if (px > 20) { f.fillRect(0, tras + 14, px - 20, H); f.fillRect(px + pw + 20, tras + 14, W, H) }
  pano(f, px, hud, pw, tras - hud + 3, 15, '#a5103c', '#84092d', '#bf2350');
  // chão: madeira laranja com a caixa pintada no meio
  f.fillStyle = '#e07a2c'; f.strokeStyle = '#262020'; f.lineWidth = 4;
  f.beginPath(); f.moveTo(px, tras); f.lineTo(px + pw, tras); f.lineTo(px + pw + mad, chao); f.lineTo(px - mad, chao); f.closePath(); f.fill();
  f.save(); f.clip();
  f.strokeStyle = '#b95a19'; f.lineWidth = 2;
  for (let i = -9; i <= 9; i++) { f.beginPath(); f.moveTo(W / 2 + i * pw / 14, tras); f.lineTo(W / 2 + i * pw / 11, chao); f.stroke() }
  f.fillStyle = '#4d5a5e'; f.beginPath(); f.moveTo(W / 2 - pw * .22, tras); f.lineTo(W / 2 + pw * .22, tras); f.lineTo(W / 2 + pw * .29, chao); f.lineTo(W / 2 - pw * .29, chao); f.fill();
  f.fillStyle = '#ffffff22'; for (let i = 0; i < 60; i++) { const y = tras + ((i * 37) % 100) / 100 * prof; f.fillRect(W / 2 + (((i * 53) % 100) / 100 - .5) * pw * .42, y, 5 + i % 4 * 7, 2) }
  f.restore();
  f.strokeStyle = '#262020'; f.lineWidth = 4; f.beginPath(); f.moveTo(px - 4, tras); f.lineTo(px + pw + 4, tras); f.stroke();
  // frente do palco: é a coxia
  f.fillStyle = '#262020'; f.fillRect(px - mad, chao, pw + mad * 2, H);
  f.fillStyle = '#ffb27a'; f.fillRect(px - mad, chao, pw + mad * 2, 4);
}
function pano(f, x, y, w, h, n, a, b, d) {
  const q = Math.max(6, Math.round(w / 34)), l = w / q;
  f.fillStyle = a; f.fillRect(x, y, w, h);
  for (let i = 0; i < q; i++) { f.fillStyle = b; f.fillRect(x + i * l, y, l * .3, h); f.fillStyle = d; f.fillRect(x + i * l + l * .56, y, l * .18, h) }
}
function desenha() {
  g.setTransform(D, 0, 0, D, 0, 0); g.drawImage(fundo, 0, 0, W, H);
  const { px, pw, hud, chao, prof } = L;
  // luz
  for (const [k, cor] of [[.2, '#ff7be022'], [.5, '#fff2a030'], [.8, '#ffb06022']]) {
    const x = px + pw * k; g.fillStyle = cor; g.beginPath(); g.moveTo(x - 12, hud); g.lineTo(x + 12, hud); g.lineTo(x + pw * .2, chao); g.lineTo(x - pw * .2, chao); g.fill();
  }
  const dentro = [], fora = [];
  for (const a of atores) (a.on || a.mov || modo == 'capa' ? dentro : fora).push(a);
  if (modo == 'jogo') for (const a of atores) if (!fora.includes(a)) figura(a.i + 'v', a.cx, a.cy, L.s2);
  if (modo == 'jogo') fora.forEach(boneca);
  // cortina da frente fecha entre as cenas, atrás de quem está sendo apresentado
  if (cortina > 0) { const w = pw / 2 * cortina, h = chao - prof * .55 - hud; g.save(); g.beginPath(); g.rect(px, hud, pw, h); g.clip(); pano(g, px + w - pw / 2, hud, pw / 2, h, 9, '#d01a4c', '#a90f39', '#e8406d'); pano(g, px + pw - w, hud, pw / 2, h, 9, '#d01a4c', '#a90f39', '#e8406d'); g.restore(); g.fillStyle = '#ffd23f'; if (cortina > .02) { g.fillRect(px, hud + h - 7, w, 7); g.fillRect(px + pw - w, hud + h - 7, w, 7) } }
  dentro.sort((a, b) => (a.mov ? 1e4 : 0) + a.y - (b.mov ? 1e4 : 0) - b.y).forEach(a => {
    if (a.on || modo == 'capa') { g.fillStyle = '#0004'; g.beginPath(); g.ellipse(a.x, a.y, 32 * a.s, 7 * a.s, 0, 0, 7); g.fill() }
    boneca(a);
  });
  if (modo != 'capa') atores.forEach(placa);
  g.textAlign = 'center';
  numeros = numeros.filter(n => T - n.t < 1000);
  for (const n of numeros) { const k = (T - n.t) / 1000; g.globalAlpha = 1 - k * k; letra(n.txt, n.x, n.y - 46 * k, 30, n.cor); g.globalAlpha = 1 }
}
function letra(t, x, y, z, cor) { g.font = `${z}px "Lilita One",Figtree,sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = z / 4.500; g.strokeStyle = '#262020'; g.strokeText(t, x, y); g.fillStyle = cor; g.fillText(t, x, y) }
function boneca(a) {
  let p = a.pose, y = a.y;
  if (a.mov) { p = 1 + (T / 95 & 1); y -= Math.abs(Math.sin(T / 95 * 1.57)) * 9 * a.s }
  else if (p == 3) { p = T / 130 & 1 ? 3 : 0; y -= T / 130 & 1 ? 2 * a.s : 0 }
  else if (p == 4) y -= calmo ? 0 : Math.abs(Math.sin(T / 130)) * 12 * a.s;
  else if (!calmo) y -= (Math.sin(T / 480 + a.t0) + 1) * 1.1 * a.s;
  figura(a.i + '' + p, a.x, y, a.s);
}
// a palavra de cada um: aparece na hora de decorar e quando alguém erra
function placa(a) {
  if (!a.placa) return;
  const t = a.p, na = a.on, y = na ? a.y - (a.py < L.chao - 20 ? 44 : 34) * a.s : a.y - 40 * a.s, max = (na ? L.pw / Math.min(atores.length, L.pw >= 720 ? 6 : 3) : L.pw / atores.length) - 6;
  let z = Math.max(16, Math.min(30, 24 * L.s)); g.font = `${z}px "Lilita One",Figtree,sans-serif`;
  let w = g.measureText(t).width; if (w + 18 > max) { z *= (max - 18) / w; g.font = `${z}px "Lilita One",Figtree,sans-serif`; w = g.measureText(t).width }
  g.fillStyle = '#fff'; g.strokeStyle = '#262020'; g.lineWidth = 3.500; g.beginPath(); g.roundRect(a.x - w / 2 - 9, y - z * .82, w + 18, z * 1.64, 8); g.fill(); g.stroke();
  g.fillStyle = '#262020'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, a.x, y + z * .04); g.textBaseline = 'alphabetic';
}
let ult;
function quadro(t) {
  requestAnimationFrame(quadro);
  const dt = Math.min(60, t - (ult ?? t)); ult = t; T += dt;
  const v = dt / (calmo ? 1 : 650); cortina += Math.max(-v, Math.min(v, cortinaAlvo - cortina));
  for (const a of atores) if (a.mov) {
    const m = a.mov; m.t += dt; const k = Math.min(1, m.t / m.d), e = modo == 'capa' ? k : 1 - (1 - k) ** 2;
    [a.x, a.y, a.s] = m.de.map((d, i) => d + (m.pa[i] - d) * e); if (k == 1) a.mov = null;
  }
  relogio(); desenha();
}

/* ---------- balão ---------- */
const limpa = w => w.toLowerCase().replace(/[^a-zà-ÿ-]/g, '');
function balao(a, txt, tipo = '') {
  const b = $('#b'); b.hidden = false; b.className = tipo;
  $('#b small').textContent = PROFES[a.i].n + (tipo == 'f' ? ', da coxia' : '');
  $('#b p').innerHTML = txt.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ');
  const r = b.getBoundingClientRect(), x = tipo == 'f' ? a.cx : a.on ? a.px : a.x;
  b.style.setProperty('--x', Math.max(30, Math.min(r.width - 30, x - r.left)) + 'px');
  $('#fala').textContent = PROFES[a.i].n + ': ' + txt;
  return [...b.querySelectorAll('p span')];
}
async function justifica(a, txt) {
  const s = balao(a, txt, 'j'); a.pose = 3; s.forEach((x, i) => i % 2 || setTimeout(() => sessao && a.pose == 3 && som.fala(a.i), i * 60)); s.forEach(x => x.classList.add('v'));
  await dorme(750 + s.length * 145); a.pose = 0;
}

/* ---------- a partida ---------- */
function vidas() {
  $('#vd').innerHTML = Array.from({ length: VIDAS }, (_, i) => `<svg viewBox="4 6 94 122"><path d="M50 26V126H94V26Z" fill="${i < J.vidas ? '#fff' : 'none'}" stroke="${i < J.vidas ? '#fff' : '#7d7070'}" stroke-width="6"/><path d="M8 45L50 10V84L8 126Z" fill="${i < J.vidas ? '#f26f26' : 'none'}" stroke="${i < J.vidas ? '#f26f26' : '#7d7070'}" stroke-width="6" stroke-linejoin="round"/></svg>`).join('');
  $('#vd').setAttribute('aria-label', J.vidas + ' de ' + VIDAS + ' chances');
}
function perde(a, linha, certa) {
  som.errado(); if (atores.some(b => b.novo)) return;
  J.vidas--; vidas(); J.erros.push({ linha, i: a.i, p: a.p, certa });
}
function toca(k) {
  const a = atores[k];
  if (!J || !J.ouvindo || !a || a.ocup || a.mov) return;
  const q = J.pend.find(x => x.a == a && !x.ok);
  a.ocup = true;
  if (q) {
    q.ok = true; a.novo = a.placa = false;
    const v = 100 + Math.round(100 * Math.max(0, 1 - (T - q.t) / q.janela)); J.pontos += v; J.certos++; $('#pt').textContent = J.pontos;
    numeros.push({ txt: '+' + v, x: a.px, y: a.py - 152 * L.s, t: T, cor: '#ffd23f' }); som.certo();
    q.span.classList.add('k');
    J.fila.push({ a, txt: PAL(a)[a.on ? 1 : 0] });
  } else {
    perde(a, J.linha, false); a.placa = true;
    J.fila.push({ a, txt: sorteia(a.on ? ERROU.s : ERROU.e), erro: 1 });
  }
  // quem entra já corre; quem sai avisa antes de ir
  a.vai = a.on;
  if (!a.on) { a.on = true; a.pose = 0; lugar(a) } else a.pose = q ? 4 : 5;
}
const PAL = a => J.cena.p[a.p];
async function fila() {
  while (J.fila.length) {
    const { a, txt } = J.fila.shift(), sai = a.vai;
    await ate(() => !a.mov);
    await justifica(a, txt);
    if (sai) { a.on = false; lugar(a); await ate(() => !a.mov, 600) }
    a.vai = a.ocup = false; a.placa = a.novo;
  }
}
async function fala(txt) {
  const N = J.nivel, dono = w => atores.find(a => a.p == w);
  const alvos = txt.split(' ').map(w => dono(limpa(w))).filter(Boolean);
  const pode = atores.filter(a => !alvos.includes(a));
  // ninguém responde a si mesmo: se só sobrou quem acabou de falar, responde alguém da coxia
  const quem = [pode.filter(a => a.on && a != J.ultimo), pode.filter(a => a != J.ultimo), pode].find(l => l.length), a = sorteia(quem);
  // só chama pelo nome quem está em cena, de preferência quem acabou de falar; sem ninguém, a frase vai sem nome
  const outros = atores.filter(b => b.on && b != a), o = outros.includes(J.ultimo) ? J.ultimo : sorteia(outros);
  txt = o ? txt.replace('{o}', PROFES[o.i].n) : txt.replace(', {o}', '');
  J.ultimo = a; J.linha = txt; J.pend = []; J.ouvindo = true;
  const s = balao(a, txt, a.on ? '' : 'f'); a.pose = 3;
  for (let i = 0; i < s.length; i++) {
    s[i].classList.add('v'); som.fala(a.i);
    const d = dono(limpa(s[i].textContent));
    if (d) J.pend.push({ a: d, t: T, janela: (s.length - i) * N.pal + N.folga, span: s[i], ok: false });
    await dorme(N.pal);
  }
  if (!a.ocup) a.pose = 0;
  const feito = () => J.pend.length && J.pend.every(q => q.ok) || J.vidas <= 0;
  // sem deixa na frase, não precisa esperar tanto
  await ate(feito, J.pend.length ? N.folga : N.folga * .6);
  const novos = J.pend.filter(q => !q.ok && q.a.novo);
  if (novos.length) { novos.forEach(q => q.span.classList.add('k')); await ate(() => novos.every(q => q.ok || q.a.ocup)) }
  J.ouvindo = false;
  for (const q of J.pend) if (!q.ok) {
    if (q.a.ocup) continue;                       // já tinha se mexido por engano nesta frase
    const b = q.a; b.ocup = true; q.span.classList.add('k'); perde(b, txt, true); b.placa = true;
    const dentro = b.on; if (!dentro) { b.on = true; lugar(b) } else b.pose = 5; b.vai = dentro;
    J.fila.push({ a: b, txt: sorteia(ERROU.t) }); await dorme(500);
  }
  await dorme(J.fila.length ? 260 : 0);
  await fila();
}
// escolhe as palavras e quem começa em cena de um jeito que o palco quase nunca fique com menos de dois
function escala(C, n) {
  const W = Object.keys(C.p), r = [], soma = a => a.reduce((x, y) => x + y, 0);
  for (let m = 0; m < 64; m++) {
    const ps = W.filter((_, i) => m >> i & 1); if (ps.length != n) continue;
    for (let d = 0; d < 1 << n; d++) {
      const on = ps.map((_, i) => d >> i & 1); if (soma(on) < 2 || soma(on) == n) continue;
      const comeco = [...on]; let vazio = 0;
      for (const l of C.l) { if (soma(on) < 2) vazio++; for (const w of l.split(' ')) { const j = ps.indexOf(limpa(w)); if (j >= 0) on[j] ^= 1 } }
      r.push({ vazio, ps, comeco });
    }
  }
  const min = Math.min(...r.map(x => x.vazio)), e = sorteia(r.filter(x => x.vazio <= min + 1));
  return mistura(e.ps.map((p, i) => [p, e.comeco[i]]));
}
async function cena(k) {
  const N = J.nivel = NIVEL[k], C = J.cena = J.cenas[k];
  $('#cn').textContent = C.t; $('#b').hidden = true; cortinaAlvo = 1;
  const ids = mistura([0, 1, 2, 3, 4, 5]).slice(0, N.n), pal = escala(C, N.n);
  modo = 'jogo'; monta(ids, ids.map((_, j) => j)); atores.forEach((a, j) => { a.p = pal[j][0]; a.placa = true; a.novo = !!N.ensaio });
  J.pend = []; J.fila = []; J.ultimo = null; J.ouvindo = false;
  $('#cx').innerHTML = atores.map(a => `<button>${PROFES[a.i].n}</button>`).join('');
  medidas();
  // decorar
  const tempo = N.ensaio ? 1e9 : N.n * 3500; let ja = false;
  $('#tela').innerHTML = `<div class="pe"><div><h2>Cena ${k + 1}: ${C.t}</h2><p>${k ? 'Agora são ' + N.n + ' professores. Decore as palavras novas.' : 'Ouviu a palavra, toque no dono dela. A placa de cada um só some depois do seu primeiro acerto, então vá decorando.'}</p><button class="bt" id="ja"><i></i><span>${N.ensaio ? 'Começar' : 'Já decorei'}</span></button></div></div>`;
  $('#ja').onclick = () => ja = true; $('#ja').focus({ preventScroll: true });
  // enquanto decora, o rodapé cobre a coxia: o palco sobe para não ficar escondido
  modo = 'decora'; medidas();
  const t0 = T, barra = $('#ja i'); await ate(() => { barra.style.transform = `scaleX(${Math.min(1, (T - t0) / tempo)})`; return ja || T - t0 >= tempo });
  $('#tela').innerHTML = ''; modo = 'jogo'; medidas();
  atores.forEach((a, j) => { a.placa = a.novo; if (!pal[j][1]) { a.on = false; lugar(a) } });
  som.comeca(); cortinaAlvo = 0; await dorme(1100);
  for (const l of C.l) { await fala(l); if (J.vidas <= 0) return false }
  // blecaute, palmas
  $('#b').hidden = true; for (const a of atores) { if (!a.on) { a.on = true; lugar(a) } a.pose = 4 }
  som.palmas(); await dorme(500); atores.forEach(a => a.pose = 4); if (J.vidas < VIDAS) { J.vidas++; vidas() }
  await dorme(1900); return true;
}
async function partida() {
  sessao++; relogio();
  let vistas = mem.get('vistas', []).filter(t => CENAS.some(x => x.t == t)); if (CENAS.length - vistas.length < 3) vistas = [];
  const cs = mistura(CENAS.filter(x => !vistas.includes(x.t))).slice(0, 3);
  mem.set('vistas', [...vistas, ...cs.map(x => x.t)]);
  J = { vidas: VIDAS, pontos: 0, certos: 0, erros: [], cenas: cs };
  $('#hud').hidden = false; $('#pt').textContent = 0; vidas();
  try {
    let k = 0, ok = true; while (k < 3 && (ok = await cena(k))) k++;
    if (!ok) { cortinaAlvo = 1; $('#b').hidden = true; atores.forEach(a => a.pose = 5); await dorme(1100) }
    fim(ok, k);
  } catch (e) { if (!(e instanceof Parou)) throw e }
}
function marca(e) { return e.certa ? esc(e.linha).split(' ').map(w => limpa(w) == e.p ? `<mark>${w}</mark>` : w).join(' ') : esc(e.linha) }
function fim(ok, k) {
  sessao++; const J0 = J, rec = mem.get('recorde', 0), novo = J0.pontos > rec; if (novo) mem.set('recorde', J0.pontos); J = null;
  $('#hud').hidden = true; $('#b').hidden = true; $('#cx').innerHTML = '';
  if (ok) som.palmas();
  $('#tela').innerHTML = `<div class="fim"><div><h2>${ok ? 'Aplausos!' : 'Fecha a cortina!'}</h2><div class="n">${J0.pontos}</div>
<p>${novo && rec ? 'Novo recorde! O anterior era ' + rec + '. ' : !novo && rec ? 'Seu recorde é ' + rec + '. ' : ''}${ok ? 'Você segurou as três cenas.' : 'A peça parou na cena ' + (k + 1) + ' de 3.'} ${J0.certos == 1 ? '1 deixa certa.' : J0.certos + ' deixas certas.'}</p>
${J0.erros.length ? `<h2 style="font-size:28px;margin-top:8px">O que passou batido</h2><ul>${J0.erros.map(e => `<li><b>“${marca(e)}”</b>${e.certa ? 'Era a deixa de ' + PROFES[e.i].n + '.' : 'Ninguém chamou ' + PROFES[e.i].n + '. A palavra era “' + e.p + '”.'}</li>`).join('')}</ul>` : ok ? '<p>E sem errar nenhuma.</p>' : ''}
<div class="bts"><button class="bt" id="dnv">Jogar de novo</button><button class="lk" id="ini">Voltar ao começo</button></div></div></div>`;
  $('#dnv').onclick = partida; $('#ini').onclick = capa;
}

/* ---------- capa: os professores entrando e saindo ---------- */
async function capa() {
  sessao++; relogio(); J = null; modo = 'capa'; cortina = cortinaAlvo = 0; $('#hud').hidden = $('#b').hidden = true; $('#cx').innerHTML = '';
  const rec = mem.get('recorde', 0);
  $('#tela').innerHTML = `<div class="capa"><h1>Entra<br>e Sai</h1></div><div class="pe"><div><p>Cada professor tem uma palavra. Quando alguém disser a palavra, toque no dono dela: se está fora, entra; se está em cena, sai.</p><p class="r">Só vale a palavra igualzinha. “Dúvida” não chama quem tem “dívida”.${rec ? ' Seu recorde: ' + rec + '.' : ''}</p><button class="bt" id="jogar">Jogar sozinho</button></div></div>`;
  $('#jogar').onclick = partida;
  monta([0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5]); medidas();
  try { for (;;) { await dorme(700); const a = sorteia(atores); if (a.mov || a.on && atores.filter(b => b.on).length < 5) continue; a.on = !a.on; lugar(a) } } catch (e) { if (!(e instanceof Parou)) throw e }
}

/* ---------- toques ---------- */
c.addEventListener('pointerdown', e => {
  if (modo != 'jogo' || !J) return;
  let m, md = 1e9;
  atores.forEach((a, k) => { if (!a.on) return; const dx = Math.abs(e.clientX - a.x), dy = e.clientY - (a.y - 76 * a.s); if (dx < 56 * a.s && Math.abs(dy) < 84 * a.s) { const d = dx + Math.abs(dy) * .8 - a.y * .02; if (d < md) { md = d; m = k } } });
  if (m != null) toca(m);
});
$('#cx').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) toca([...b.parentNode.children].indexOf(b)) });
$('#cx').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !e.detail) toca([...b.parentNode.children].indexOf(b)) });
addEventListener('keydown', e => { if (/^[1-6]$/.test(e.key) && !e.repeat) toca(e.key - 1) });
$('#sair').onclick = capa;
addEventListener('resize', medidas);
botaoSom(); capa(); requestAnimationFrame(quadro);
document.fonts?.load('20px "Lilita One"').then(medidas);
