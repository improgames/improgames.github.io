const $ = s => document.querySelector(s);
const c = $('#c'), g = c.getContext('2d');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mem = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('contar10.' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('contar10.' + k, JSON.stringify(v)) } catch {} }
};
const entre = (a, b) => a + Math.random() * (b - a), lim = (x, a, b) => Math.max(a, Math.min(b, x));
const NUM = 'um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove vinte vinte_e_um'.split(' ').map(x => x.replace(/_/g, ' '));
/* ---------- ajustes de dificuldade: uma linha por roda ---------- */
// quem = vozes (índices de VOZES); ate = número final; voce = vezes que você precisa falar
// sinal = ms entre a linha se mexer e a voz falar; forca = tamanho do sinal; pausa = silêncio até o próximo sinal
// emenda = chance de uma linha já se mexer enquanto outra voz fala; blefe = chance de uma linha se mexer e desistir
// graca = se você falar nos primeiros ms do sinal, a outra voz engole o número em vez de atropelar
// cinza = as vozes só mostram a cor depois de falar; anda = as vozes passeiam pela linha
const RODAS = [
  { nome: 'Aquecimento', quem: [0, 1, 2], demo: [0, 1, 2], ate: 10, voce: 3, sinal: 1150, forca: 1, pausa: [900, 2600], emenda: .2, blefe: 0, graca: 330 },
  { nome: 'Mais uma voz', quem: [0, 3, 1, 2], demo: [3], ate: 10, voce: 3, sinal: 950, forca: .85, pausa: [700, 2300], emenda: .32, blefe: 0, graca: 300,
    txt: 'Entrou a voz laranja. Ela não treme: antes de falar, ela estufa.' },
  { nome: 'Tem voz que finge', quem: [0, 3, 1, 4, 2], demo: [4], ate: 10, voce: 3, sinal: 820, forca: .75, pausa: [600, 2100], emenda: .38, blefe: .4, graca: 280,
    txt: 'A verde afunda antes de falar. E agora algumas vozes se mexem e desistem.' },
  { nome: 'Sem cor', quem: [0, 3, 1, 5, 4, 2], demo: [5], ate: 10, voce: 4, sinal: 780, forca: .7, pausa: [500, 1900], emenda: .42, blefe: .45, graca: 260, cinza: true,
    txt: 'A lilás engrossa antes de falar. As vozes ficam cinza e só mostram a cor quando falam. Você precisa falar 4 vezes.' },
  { nome: 'Até o 21', quem: [0, 3, 1, 5, 4, 2], demo: [0, 3, 4, 5], ate: 21, voce: 6, sinal: 760, forca: .68, pausa: [450, 1700], emenda: .45, blefe: .45, graca: 250, anda: true,
    txt: 'As seis vozes, até o 21, e elas não param no lugar. Você precisa falar 6 vezes.' }];
// o que cada roda ensina, dito quando o desenho fica pronto
const LICAO = ['Escutar é metade da cena. Quem fica preparando a própria fala não percebe a do outro.',
  'Respirar tira a pressa. Com calma, você percebe quem está entrando antes da pessoa falar.',
  'Presença é responder ao que está acontecendo agora, e não ao que você achou que ia acontecer.',
  'O silêncio também faz parte da cena. Nem todo espaço vazio precisa ser preenchido.'];
const FALA = 520;        // duração de um número

/* ---------- som ---------- */
let ac, mudo = mem.get('mudo', false), chiado;
function pronto() { try { ac ??= new (window.AudioContext || webkitAudioContext)(); if (ac.state == 'suspended') ac.resume(); return !mudo } catch { return false } }
function nota(f, d = .12, t = 0, tipo = 'triangle', v = .12, pan = 0) {
  if (!pronto()) return;
  const o = ac.createOscillator(), a = ac.createGain(), q = ac.currentTime + t; let s = a;
  o.type = tipo; o.frequency.value = f; a.gain.setValueAtTime(.0001, q); a.gain.linearRampToValueAtTime(v, q + .015); a.gain.exponentialRampToValueAtTime(.0001, q + d);
  o.connect(a); if (ac.createStereoPanner) { s = ac.createStereoPanner(); s.pan.value = pan; a.connect(s) }
  s.connect(ac.destination); o.start(q); o.stop(q + d);
}
function ruido(d, f0, f1, v, t = 0, pan = 0, sobe = false) {
  if (!pronto()) return;
  if (!chiado) { chiado = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const x = chiado.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1 }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(), q = ac.currentTime + t; let u = a;
  s.buffer = chiado; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(f0, q); f.frequency.linearRampToValueAtTime(f1, q + d);
  a.gain.setValueAtTime(sobe ? .0001 : v, q); if (sobe) a.gain.linearRampToValueAtTime(v, q + d * .8); a.gain.linearRampToValueAtTime(.0001, q + d);
  s.connect(f).connect(a); if (ac.createStereoPanner) { u = ac.createStereoPanner(); u.pan.value = pan; a.connect(u) }
  u.connect(ac.destination); s.start(q, Math.random()); s.stop(q + d);
}
const PENTA = [0, 2, 4, 7, 9], TOM = [1, .5, .5, .5, 1, .5];
const alt = n => 262 * 2 ** ((PENTA[n % 5] + 12 * (n / 5 | 0)) / 12) / (n > 10 ? 2 : 1);   // a contagem sobe como uma escala
const som = {
  numero: (n, i, pan) => { const f = alt(n - 1) * (i < 0 ? 1 : TOM[i]); nota(f, .42, 0, 'triangle', .17, pan); nota(f * 2, .2, 0, 'square', .018, pan) },
  ar: (d, f, pan) => ruido(d, 500, 1500, .05 * f, 0, pan, true),
  batida: n => { nota(alt(n - 1), .5, 0, 'sawtooth', .07); nota(alt(n - 1) * 1.06, .5, 0, 'sawtooth', .07); ruido(.5, 300, 900, .12) },
  festa: n => { for (let i = 0; i < n; i++) nota(alt(i), .5, i * .045, 'triangle', .11); [0, 4, 7, 12].forEach(x => nota(262 * 2 ** (x / 12), 1.3, n * .045 + .05, 'triangle', .08)) }, ok: () => { nota(520, .09); nota(780, .14, .07) }
};
function botaoSom() {
  $('#som').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l5 4v-13l-5 4z" fill="currentColor"/>${mudo ? '<path d="M16.500 9.500l5 5m0-5l-5 5"/>' : '<path d="M16 9a4.500 4.500 0 0 1 0 6M18.500 6a8.500 8.500 0 0 1 0 12"/>'}</svg>`;
  $('#som').setAttribute('aria-label', mudo ? 'Ligar o som' : 'Desligar o som');
}
$('#som').onclick = () => { mudo = !mudo; mem.set('mudo', mudo); botaoSom(); som.ok() };

/* ---------- o desenho ---------- */
let T = 0, W, H, D, R = {}, roda = [], modo = 'capa', J = null;
function monta(quem) {                   // as vozes se espalham pela linha; o lugar de baixo é seu
  const n = quem.length + 1;
  roda = quem.map((i, k) => { const b = BAIXO + (k + 1) / n * VOLTA; return { i, b, ang: b, pan: Math.cos(b) * .7, fase: k * 1.7 } });
}
function medidas() {
  W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2.5); c.width = W * D; c.height = H * D;
  const baixo = H <= 560, pe = $('.pe'), tf = Math.min(W * .19, H * .12, 130); document.documentElement.style.setProperty('--tf', tf + 'px');
  const topo = baixo ? 46 : modo == 'capa' ? 50 + tf * 1.72 + 6 : 54, base = baixo ? H - 8 : H - (modo == 'jogo' ? 202 : pe ? pe.offsetHeight : 200);
  const larg = baixo ? W * .5 : W;
  R = { cx: larg / 2, cy: (topo + base) / 2, r: Math.max(40, Math.min(larg / 2 - 16, (base - topo) / 2 - 6, 330)) };
}
// S = o que está acontecendo na roda, na capa ou no jogo
let S;
const novaCena = () => S = { sinais: [], falas: [], num: 0, festa: 0, salto: 0, aneis: [], raio: null };
S = novaCena();
const treme = t => (Math.sin(t * 58 + T * .045) + Math.sin(t * 87 - T * .06)) / 2;
function mexe(i, t, d, v, amp) {         // quanto a linha da voz i sai do lugar, no ângulo t, a d do centro dela
  const j = VOZES[i].jeito, g = sino(d, 16);
  return j == 'treme' ? treme(t) * amp * v * g * 1.25 : j == 'estufa' ? amp * 1.7 * v * g : j == 'afunda' ? -amp * 1.7 * v * g : treme(t) * amp * .16 * v * g;
}
function desenha() {
  g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = FUNDO; g.fillRect(0, 0, W, H);
  const lv = modo == 'capa' ? LVCAPA : J?.lv; if (!lv) return;
  const m = medida(R.r, lv.ate), n = S.aneis.length, { cx, cy } = R, larg = lim(m.st * .4, 2.4, 6), amp = lim(R.r * .085, 9, 22);
  for (const a of roda) a.ang = a.b + (lv.anda ? .3 * Math.sin(T / 2300 + a.fase) : 0);
  const calma = calmo ? 1 : 1 + .012 * Math.sin(T / 1500), no = S.no ? lim((T - S.no.t) / 1500, 0, 1) : 0, some = S.no ? 1 - suave(lim((T - S.no.t - 950) / 450, 0, 1)) : 1;
  const festa = S.festa && T >= S.festa ? T - S.festa : -1;
  g.save(); g.translate(cx, cy); 
  // a câmera começa perto e se afasta conforme o desenho cresce
  const alvoZ = J?.respira || modo == 'cartao' ? 1 : lim(.76 * R.r / (m.r0 + (n + 1.6) * m.st), 1, 1.6); S.zoom = S.zoom && !calmo ? S.zoom + (alvoZ - S.zoom) * .08 : alvoZ;
  g.scale(some * calma * S.zoom, some * calma * S.zoom); if (S.no && !calmo) g.translate(Math.sin(T / 17) * 5 * (1 - no), 0); g.translate(-cx, -cy);
  // anéis já falados
  S.aneis.forEach((a, i) => {
    const idade = T - a.t, viva = idade < 1100;
    let l = larg, ex = null;
    if (viva) { const f = Math.exp(-idade / 230), o = Math.cos(idade / 62) * f * amp * 2.6; l = larg * (1 + 1.6 * f); ex = t => o * sino(dist(t, a.b), 7) }
    if (festa >= 0) { const q = Math.sin(lim((festa - i * 45) / 420, 0, 1) * Math.PI); l = larg * (1 + .8 * q); if (!calmo) ex = () => q * m.st * .8 }
    g.globalAlpha = S.no ? 1 - .75 * lim(no * 4, 0, 1) : 1;
    tracaAnel(g, a, i, cx, cy, m, l, ex);
  });
  g.globalAlpha = 1;
  // a linha viva: é nela que as vozes dão o sinal
  if (!S.no && n < lv.ate && modo != 'cartao') {
    const resp = J?.respira, ar = resp ? (T - resp.t < resp.entra ? suave((T - resp.t) / resp.entra) : 1 - suave(lim((T - resp.t - resp.entra) / resp.solta, 0, 1))) : 0;
    const alvo = m.r0 + (n + .6) * m.st + m.st * .35 + ar * (R.r * .92 - m.r0 - m.st); S.raio = S.raio === null || calmo ? alvo : S.raio + (alvo - S.raio) * (resp ? 1 : .16);
    const ult = S.aneis.at(-1)?.off, sinais = roda.map(a => ({ a, v: sinalDe(a.i) }));
    const ponto = t => {
      const k = ((t / VOLTA % 1 + 1) % 1) * PASSOS | 0; let q = S.raio + (ult ? ult[k] * .7 * m.st : 0) + (calmo ? 0 : Math.sin(t * 4 + T / 900) * 1.3);
      for (const { a, v } of sinais) if (v > .01) q += mexe(a.i, t, dist(t, a.ang), v, amp);
      return [cx + q * Math.cos(t), cy + q * Math.sin(t)];
    };
    const arco = (de, ate, cor, l) => { g.beginPath(); for (let t = de, k = 0; t <= ate + .001; t += .012, k++) g[k ? 'lineTo' : 'moveTo'](...ponto(t)); g.strokeStyle = cor; g.lineWidth = l; g.lineCap = g.lineJoin = 'round'; g.stroke() };
    arco(0, VOLTA, '#5a4e49', 2);
    const abre = roda.length > 4 ? .27 : .34, la = lim(R.r * .028, 4.5, 8);
    for (const { a, v } of sinais) arco(a.ang - abre, a.ang + abre, lv.cinza ? '#a99c94' : corDe(a.i), la * (VOZES[a.i].jeito == 'engrossa' ? 1 + 2.6 * v : 1));
    if (modo == 'jogo') { const pode = J.ultimo != -1; g.globalAlpha = pode ? 1 : .3; arco(BAIXO - abre, BAIXO + abre, VOCE, la * (pode ? 1.5 : 1)); g.globalAlpha = 1 }
  }
  // duas vozes juntas: um nó
  if (S.no) for (const [k, ps] of S.no.fios.entries()) {
    const q = Math.min(ps.length - 2, 2 + (calmo ? 1 : lim((T - S.no.t) / 620, 0, 1)) * (ps.length - 2) | 0), e = R.r * .92;
    g.beginPath(); g.moveTo(cx + ps[0][0] * e, cy + ps[0][1] * e);
    for (let i = 1; i < q; i++) g.quadraticCurveTo(cx + ps[i][0] * e, cy + ps[i][1] * e, cx + (ps[i][0] + ps[i + 1][0]) / 2 * e, cy + (ps[i][1] + ps[i + 1][1]) / 2 * e);
    g.strokeStyle = corDe(S.no.quem[k]); g.lineWidth = larg * 1.3; g.lineCap = g.lineJoin = 'round'; g.stroke();
  }
  g.restore();
  if (J?.respira && modo == 'jogo') {
    const a = T - J.respira.t; g.globalAlpha = lim(Math.min(a, Math.abs(a - J.respira.entra)) / 350, 0, 1); g.fillStyle = VOCE; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `400 ${R.r * .15}px "Lilita One",sans-serif`; g.fillText(a < J.respira.entra ? 'Puxe o ar' : 'Solte', cx, cy); g.globalAlpha = 1;
  }
  // o número
  if (S.num) {
    const p = calmo ? 1 : lim((T - S.salto) / 200, 0, 1), e = R.r * .37 * S.zoom * (1 + .35 * (1 - p)) * (S.num > 9 ? .86 : 1);
    if (S.no) { g.fillStyle = FUNDO; g.beginPath(); g.arc(cx, cy, R.r * .29 * S.zoom, 0, 7); g.fill() }
    g.font = `400 ${e}px "Lilita One",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = S.no ? VOCE : corDe(S.aneis.at(-1)?.q ?? -1); g.fillText(S.num, cx, cy + e * .05);
  }
}
const suave = x => x * x * (3 - 2 * x);
function sinalDe(i) {                    // quanto do sinal a voz está mostrando agora
  let v = 0;
  for (const z of S.sinais) if (z.i == i && T >= z.ini) {
    let p = (T - z.ini) / z.dur;
    if (z.para) p = Math.min(p, z.para) - Math.max(0, (T - z.ini) / z.dur - z.para) * 3;
    v = Math.max(v, suave(lim(p * 1.25, 0, 1)) * z.f);
  }
  return v;
}
function novelo() {
  const ps = []; let a = Math.random() * 7;
  for (let i = 0; i < 44; i++) { a += entre(.7, 2.9); const q = entre(.36, .98); ps.push([q * Math.cos(a), q * Math.sin(a)]) }
  return ps;
}

/* ---------- regras ---------- */
function agenda(lv, ultimo, t0) {       // sorteia quem fala depois e quando puxa o ar
  const pode = roda.map(a => a.i).filter(i => i != ultimo), peso = i => 1 + Math.min(4, (S.num - (S.vez?.[i] ?? -2)));
  let x = Math.random() * pode.reduce((s, i) => s + peso(i), 0), quem = pode[0]; for (const i of pode) if ((x -= peso(i)) < 0) { quem = i; break }
  const emenda = S.num && Math.random() < lv.emenda;
  let ini = emenda ? t0 + FALA - entre(60, 300) : t0 + FALA + entre(...lv.pausa);
  if (J && !emenda && J.r < 3 && J.lv.voce - J.meus >= Math.floor((lv.ate - S.num) / 2)) ini += 900;   // folga quando está apertado para você
  if (Math.random() < lv.blefe) {
    const f = pode.filter(i => i != quem), b = f[Math.random() * f.length | 0], bi = t0 + FALA + entre(-150, 700);
    if (b !== undefined) S.sinais.push({ i: b, ini: bi, dur: lv.sinal, f: lv.forca, para: entre(.55, .8) });
  }
  S.sinais.push({ i: quem, ini, dur: lv.sinal, f: lv.forca, fala: true });
}
function diz(i, lv) {
  S.num++; S.salto = T; (S.vez ??= {})[i] = S.num; S.falas.push({ i, n: S.num, ate: T + FALA });
  S.sinais = S.sinais.filter(z => z.i != i && !z.fala);
  novoAnel(S.aneis, i, i < 0 ? BAIXO : roda.find(a => a.i == i).ang).t = T;
  som.numero(S.num, i, roda.find(a => a.i == i)?.pan || 0);
  if (S.num < lv.ate) agenda(lv, i, T);
}
function passo() {
  const lv = modo == 'capa' ? LVCAPA : J?.lv; if (!lv || modo == 'capa' && !roda.length) return;
  for (const z of S.sinais) if (!z.som && T >= z.ini) { z.som = 1; if (modo == 'jogo') som.ar(z.dur / 1000 * (z.para || 1), z.f, roda.find(a => a.i == z.i)?.pan || 0) }
  S.sinais = S.sinais.filter(z => T < z.ini + z.dur * 1.6); S.falas = S.falas.filter(f => T < f.ate + 100);
  const z = S.sinais.find(z => z.fala && T >= z.ini + z.dur);
  if (modo == 'capa') {
    if (z) { const m = mudo; mudo = true; diz(z.i, lv); mudo = m; if (S.num == 10) { S.festa = T + 500; S.fimCapa = T + 3200 } }
    if (S.fimCapa && T > S.fimCapa) { novaCena(); agenda(lv, null, T) }
    return;
  }
  if (modo != 'jogo') return;
  if (J.depois && T >= J.depois.t) { const f = J.depois.f; J.depois = null; f(); return }
  if (J.parado) return;
  if (z) { diz(z.i, lv); J.donos.push(z.i); J.ultimo = z.i; botao(); confere() }
}
function falar() {
  if (modo != 'jogo') return;
  if (J.respira && T - J.respira.t > 900) return valendo();            // quem já respirou pode tocar e começar
  if (J.parado) return;
  if (J.ultimo == -1) return;                                         // nunca duas vezes seguidas
  const f = S.falas.find(f => T < f.ate - 90), z = S.sinais.find(z => z.fala && T - z.ini > J.lv.graca);
  if (f || z) return atropelo((f || z).i, !f);
  S.sinais = S.sinais.filter(z => !z.fala || T < z.ini); S.sinais = S.sinais.filter(z => !z.fala);
  J.meus++; J.ultimo = -1; J.donos.push(-1); diz(-1, J.lv); botao(); confere();
}
function atropelo(i, novo) {
  const n = Math.min(novo ? S.num + 1 : S.num, J.lv.ate); J.parado = true; J.voltas++; J.vitimas[i] = (J.vitimas[i] || 0) + 1; som.batida(n);
  S.sinais = []; S.falas = []; S.num = n; S.salto = T; S.no = { t: T, quem: [i, -1], fios: [novelo(), novelo()] };
  $('#falar').className = 'trava'; $('#falar').textContent = maiusc(NUM[n - 1]) + '?!';
  avisa(`Você falou junto com a ${VOZES[i].n}. Volta para o 1!`);
  J.depois = { t: T + 1500, f: recomeca };
}
function confere() {
  if (S.num < J.lv.ate) return;
  J.parado = true; const falta = J.lv.voce - J.meus;
  if (falta > 0) {
    J.voltas++; J.sem++; S.no = { t: T + 900, quem: [], fios: [] }; avisa(`Chegou no ${J.lv.ate}, mas faltou você falar ${falta > 1 ? `mais ${falta} vezes` : 'mais uma vez'}. Volta para o 1!`);
    J.depois = { t: T + 2900, f: recomeca };
  } else { avisa(''); J.depois = { t: T + 700, f: () => { S.festa = T; som.festa(J.lv.ate); J.depois = { t: T + 1700, f: passou } } } }
}
function recomeca() {                    // toda contagem começa com uma respiração: longa na primeira vez, curta depois de um nó
  novaCena(); Object.assign(J, { meus: 0, ultimo: null, donos: [], parado: true }); avisa(''); botao();
  const gira = entre(-.15, .15); roda.forEach((a, k) => a.b = BAIXO + (k + 1) / (roda.length + 1) * VOLTA + gira);
  const [entra, solta] = J.voltas ? [1700, 2300] : [3000, 4000];
  J.respira = { t: T, entra, solta }; $('#falar').className = 'trava'; $('#falar').textContent = 'Respire com a linha';
  if (modo == 'jogo') { ruido(entra / 1000, 260, 620, .05, 0, 0, true); ruido(solta / 1000, 560, 200, .045, entra / 1000) }
  J.depois = { t: T + entra + solta, f: valendo };
}
function valendo() { J.respira = null; J.depois = null; J.parado = false; botao(); agenda(J.lv, null, T + 300) }

/* ---------- interface ---------- */
const maiusc = s => s[0].toUpperCase() + s.slice(1);
const avisa = t => { $('#aviso').textContent = t };
function botao() {
  const b = $('#falar'), falta = Math.max(0, J.lv.voce - J.meus), trava = J.ultimo == -1 || S.num >= J.lv.ate;
  b.className = trava ? 'trava' : ''; b.textContent = S.num >= J.lv.ate ? maiusc(NUM[S.num - 1]) + '!' : trava ? 'Agora é outra voz' : `Falar “${NUM[S.num]}”`;
  $('#vz').innerHTML = `<span>${falta ? `Falta você falar ${falta} ${falta > 1 ? 'vezes' : 'vez'}` : 'Você já falou o suficiente'}</span>` + Array.from({ length: J.lv.voce }, (_, k) => `<i class="${k < J.meus ? 'v' : ''}"></i>`).join('');
}
$('#falar').onpointerdown = e => { e.preventDefault(); falar() };
$('#falar').onclick = e => { if (!e.detail) falar() };               // leitor de tela
c.onpointerdown = e => { if (modo == 'jogo') { e.preventDefault(); falar() } };
addEventListener('keydown', e => { if (modo == 'jogo' && (e.key == ' ' || e.key == 'Enter') && !/^(sair|som)$/.test(document.activeElement?.id)) { e.preventDefault(); if (!e.repeat) falar() } });
function tela(html, m) {
  modo = m; $('#tela').innerHTML = html; $('#hud').hidden = m == 'capa' || m == 'fim'; $('#dock').hidden = m != 'jogo'; if (m != 'jogo') avisa('');
}
const LVCAPA = { ate: 10, sinal: 900, forca: 1, pausa: [200, 900], emenda: .3, blefe: 0 };
let demos = [];
const desenhos = () => mem.get('desenhos', {});
function capa() {
  const max = Math.min(mem.get('max', 0), RODAS.length - 1), ds = desenhos(), algum = max || ds[0]; J = null; demos = [];
  tela(`<div class="capa"><h1>Contar<br>até 10</h1><div class="pe"><div><p>Um exercício de escuta e presença. Várias vozes contam juntas, sem combinar a ordem. Respire, escute e sinta a hora de falar. Se duas falam juntas, volta para o 1.</p>
${algum ? `<div class="rd" role="group" aria-label="Escolher a roda">${RODAS.map((_, i) => `<button data-r="${i}" class="${ds[i] ? 'd' : ''}" ${i > max ? 'disabled' : ''} aria-label="Roda ${i + 1}">${ds[i] ? '<canvas></canvas>' : i + 1}</button>`).join('')}</div>` : ''}
<button class="bt" id="jogar">${max ? `Continuar na roda ${max + 1}` : 'Jogar sozinho'}</button></div></div></div>`, 'capa');
  monta([0, 3, 1, 4, 2]); novaCena(); medidas(); agenda(LVCAPA, null, T);
  $('#jogar').onclick = () => { som.ok(); comeca(max) };
  if (algum) { $('.rd').onclick = e => { const b = e.target.closest('button'); if (b) { som.ok(); comeca(+b.dataset.r) } }; $('.rd').querySelectorAll('canvas').forEach(cv => { const r = cv.parentNode.dataset.r; miniatura(cv, ds[r], RODAS[r].ate) }) }
}
function comeca(r) {
  if (!J || !J.jogo) J = { jogo: { voltas: 0, vitimas: {}, rodas: 0 } };
  const lv = RODAS[r]; J = { jogo: J.jogo, r, lv, meus: 0, ultimo: null, donos: [], voltas: 0, sem: 0, vitimas: {}, parado: true };
  $('#cn').textContent = `Roda ${r + 1}: ${lv.nome}`; avisa('');
  tela(`<div class="pe"><div><h2>${r ? lv.nome : 'Olhe as linhas'}</h2>
${lv.demo.length ? '<canvas aria-hidden="true"></canvas>' : ''}
<p>${r ? lv.txt : 'Cada cor é uma voz. Quando a linha dela treme, ela vai falar. Tudo quieto? A hora é sua.'}</p>
${r ? '' : '<p>Cada número vira um anel do desenho. Para completar, a contagem chega no 10 e você fala pelo menos 3 vezes, nunca duas seguidas.</p>'}
<button class="bt" id="vai">Começar</button></div></div>`, 'cartao');
  demos = lv.demo.length ? [{ cv: $('.pe canvas'), quem: lv.demo }] : [];
  monta(lv.quem); novaCena(); const ds = desenhos(); if (ds[r]) S.aneis = refaz(ds[r]).map(a => (a.t = -1e9, a)); else if (r && ds[r - 1] && RODAS[r - 1].ate == lv.ate) S.aneis = []; medidas();
  $('#vai').onclick = () => { som.ok(); demos = []; tela('', 'jogo'); medidas(); recomeca() };
}
function passou() {
  const r = J.r, v = J.voltas; J.jogo.voltas += v; J.jogo.rodas++; for (const i in J.vitimas) J.jogo.vitimas[i] = (J.jogo.vitimas[i] || 0) + J.vitimas[i];
  const arr = x => Math.round(x * 100) / 100, ds = desenhos(); ds[r] = S.aneis.map(a => [a.q, arr(a.b), arr(a.s)]); mem.set('desenhos', ds);
  mem.set('max', Math.max(mem.get('max', 0), Math.min(r + 1, RODAS.length - 1)));
  if (r == RODAS.length - 1) return fim(ds);
  tela(`<div class="pe"><div><h2>${v ? 'Desenho completo!' : 'De primeira!'}</h2><p>${v ? `Foi preciso recomeçar ${v} ${v > 1 ? 'vezes' : 'vez'} até dar certo.` : 'A contagem chegou no 10 sem nenhum nó.'} Os anéis brancos são os seus.</p><p class="li">${LICAO[r]}</p><button class="bt" id="prox">Próxima roda</button></div></div>`, 'cartao');
  medidas(); $('#prox').onclick = () => { som.ok(); comeca(r + 1) };
}
function fim(ds) {
  const { voltas, vitimas, rodas } = J.jogo, v = Object.keys(vitimas).sort((a, b) => vitimas[b] - vitimas[a])[0];
  const inteiro = rodas == RODAS.length, rec = mem.get('rec', null), novo = inteiro && (rec === null || voltas < rec); if (novo) mem.set('rec', voltas);
  const l = Object.keys(ds).sort();
  tela(`<div class="fim"><div><h2>Vocês contaram até 21!</h2><p class="li">Ninguém combinou nada. Vocês respiraram, escutaram e estavam presentes.</p><div class="ob">${l.map(() => '<canvas></canvas>').join('')}</div>
<p>${voltas ? `Foi preciso recomeçar ${voltas} ${voltas > 1 ? 'vezes' : 'vez'}` : 'Nenhum recomeço'}${rodas > 1 ? `, somando ${rodas} rodas` : ''}.${novo && rec !== null ? ' É o seu recorde!' : inteiro && rec !== null ? ` Seu recorde é ${rec}.` : ''}${v !== undefined ? ` A voz que você mais atropelou foi a ${VOZES[v].n}, ${vitimas[v]} ${vitimas[v] > 1 ? 'vezes' : 'vez'}.` : ''}</p>
<div class="bts"><button class="bt" id="dnv">Jogar tudo de novo</button><button class="bt cl" id="ini">Voltar ao início</button></div></div></div>`, 'fim');
  $('.ob').querySelectorAll('canvas').forEach((cv, k) => miniatura(cv, ds[l[k]], RODAS[l[k]].ate));
  $('#dnv').onclick = () => { J = null; comeca(0) }; $('#ini').onclick = capa;
}
function desenhaDemos() {                // uma linha esticada mostrando o jeito da voz nova
  for (const { cv, quem } of demos) {
    const w = cv.clientWidth, h = cv.clientHeight, x = cv.getContext('2d'); if (cv.width != Math.round(w * D)) { cv.width = w * D; cv.height = h * D }
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round';
    const n = T / 2300 | 0, i = quem[n % quem.length], t = T % 2300 / 2300, v = suave(lim(t < .62 ? t / .45 : 0, 0, 1)), fala = t >= .62 ? T % 2300 - .62 * 2300 : -1;
    const y = d => h * .62 + -mexe(i, d * 3, d, v, h * .19) - (fala >= 0 ? Math.cos(fala / 62) * Math.exp(-fala / 230) * h * .34 * sino(d, 7) : 0);
    const linha = (a, b, cor, l) => { x.beginPath(); for (let d = a, k = 0; d <= b; d += .01, k++) x[k ? 'lineTo' : 'moveTo'](w / 2 + d * w * .42, y(d)); x.strokeStyle = cor; x.lineWidth = l; x.stroke() };
    linha(-1.15, 1.15, '#5a4e49', 2.5); linha(-.62, .62, corDe(i), 7 * (VOZES[i].jeito == 'engrossa' ? 1 + 2.6 * v : 1));
  }
}
$('#sair').onclick = capa;

/* ---------- relógio: para quando a aba some ---------- */
let ant = 0;
function quadro(t) { T += lim(t - ant, 0, 60); ant = t; passo(); if (modo != 'fim') desenha(); desenhaDemos(); requestAnimationFrame(quadro) }
addEventListener('resize', medidas); botaoSom();
const hot = window.impro?.hot;
hot?.snapshot?.(() => J ? { r: J.r, jogo: J.jogo } : {});
const inicio = d => { if (d?.r >= 0) { J = { jogo: d.jogo }; comeca(d.r) } else capa(); requestAnimationFrame(quadro) };
hot?.ready ? hot.ready(inicio) : inicio(hot?.data);
document.fonts?.load('40px "Lilita One"');
