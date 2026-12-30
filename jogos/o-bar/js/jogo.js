'use strict';
{
const $ = i => document.getElementById(i), palco = $('palco'), cv = $('tela'), tx = $('texto'), g = cv.getContext('2d'), t2 = tx.getContext('2d');
const atlas = new Image(), logoI = new Image(), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PASSO = 1 / 60, VEL = 122, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), sorteia = l => l[Math.random() * l.length | 0];
const guarda = (k, v) => { try { localStorage.setItem('obar-' + k, JSON.stringify(v)); } catch (e) { } }, le = (k, d) => { try { return JSON.parse(localStorage.getItem('obar-' + k)) ?? d; } catch (e) { return d; } };
const op = Object.assign({ quem: 'zeca', bar: 'ROLL BAR', drink: 0 }, le('opcoes', {}));
let tela = 'start', S = null, cam = { x: 200, y: 120 }, vw = 400, vh = 300, esq = 1, dpr = 1, relogio = 0, tremor = 0, abre = 0;
let fundo, balcao, mesa, lampada, copoImg, drinkImg;

// ---------- entrada ----------
const tec = {}, dedo = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
let botVetor = null; // usado nos testes
function vetor() {
  if (botVetor) return botVetor;
  let x = (tec.arrowright || tec.d ? 1 : 0) - (tec.arrowleft || tec.a ? 1 : 0), y = (tec.arrowdown || tec.s ? 1 : 0) - (tec.arrowup || tec.w ? 1 : 0);
  if (dedo.id !== null) { x = dedo.dx; y = dedo.dy; }
  const n = Math.hypot(x, y); return n > 1 ? [x / n, y / n] : [x, y];
}
addEventListener('keydown', e => {
  if (e.target.matches?.('input')) return; const k = e.key.toLowerCase();
  if (tela === 'intro') { if (!e.repeat) { e.preventDefault(); fimAbertura(); } return; }
  if (tela === 'jogo') { if (k.startsWith('arrow') || k === ' ') e.preventDefault(); if ((k === ' ' || k === 'enter') && !e.repeat) { e.preventDefault(); acao(); } if ((k === 'escape' || k === 'p') && !e.repeat) pausa(true); }
  else if (tela === 'pausa' && (k === 'escape' || k === 'p') && !e.repeat) pausa(false);
  if (k === 'm' && !e.repeat) mudo(); tec[k] = true;
});
addEventListener('keyup', e => { tec[e.key.toLowerCase()] = false; }); addEventListener('blur', () => { for (const k in tec) tec[k] = false; });
const alavanca = $('alavanca'), bola = $('bola');
function solta() { dedo.id = null; dedo.dx = dedo.dy = 0; bola.style.transform = ''; alavanca.classList.remove('solta'); alavanca.style.left = alavanca.style.top = ''; }
$('jogo').addEventListener('pointerdown', e => {
  if (tela === 'jogo' && S.fase === 'palco' && !e.target.closest('button')) { acao(); return; }
  if (tela !== 'jogo' || e.pointerType === 'mouse' || e.target.closest('button') || dedo.id !== null) return; e.preventDefault();
  dedo.id = e.pointerId; dedo.x = e.clientX; dedo.y = e.clientY; const r = $('jogo').getBoundingClientRect(); alavanca.classList.add('solta'); alavanca.style.left = e.clientX - r.left + 'px'; alavanca.style.top = e.clientY - r.top + 'px';
});
addEventListener('pointermove', e => { if (e.pointerId !== dedo.id) return; let x = e.clientX - dedo.x, y = e.clientY - dedo.y; const d = Math.hypot(x, y), m = 44; if (d > m) { x *= m / d; y *= m / d; } bola.style.transform = `translate(${x}px,${y}px)`; dedo.dx = d < 7 ? 0 : x / m; dedo.dy = d < 7 ? 0 : y / m; const n = Math.hypot(dedo.dx, dedo.dy); if (n > .5) { dedo.dx /= n; dedo.dy /= n; } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === dedo.id) solta(); });
$('corte').addEventListener('pointerdown', e => { e.preventDefault(); acao(); }); $('corte').addEventListener('click', e => { if (e.detail === 0) acao(); });

// ---------- abertura: o logo do Improclube se montando em pixels ----------
const abC = $('abertura'), abG = abC.getContext('2d'), miudo = document.createElement('canvas'), miG = miudo.getContext('2d');
function comecaAbertura() { Som.liga(); Som.musica('tema'); abre = 0; mostra('intro'); desenhaAbertura(); }
function fimAbertura() { if (tela !== 'intro') return; mostra('menu'); }
function desenhaAbertura() {
  const r = abC.getBoundingClientRect(), d = window.devicePixelRatio || 1, w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w) return; if (abC.width !== w || abC.height !== h) { abC.width = w; abC.height = h; }
  const t = abre, k = clamp(t / 1.7, 0, 1), base = Math.max(1, Math.floor(Math.min(w / 190, h / 290))), z = base * (1 + (1 - k) ** 2 * (calmo ? 0 : 1.1)), bl = [90, 58, 38, 25, 16, 10, 6, 3, 1][Math.min(8, Math.floor(k * 9))] * base;
  const cols = Math.ceil(w / bl), rows = Math.ceil(h / bl); miudo.width = cols; miudo.height = rows; miG.fillStyle = '#e8661f'; miG.fillRect(0, 0, cols, rows); miG.imageSmoothingEnabled = bl > base; miG.imageSmoothingQuality = 'high'; const lw = 124 * z / bl, lh = 232 * z / bl; miG.drawImage(logoI, (cols - lw) / 2, (rows - lh) / 2, lw, lh);
  abG.imageSmoothingEnabled = false; abG.drawImage(miudo, 0, 0, cols * bl, rows * bl); const luz = Math.min(clamp(t / 1.1, 0, 1), clamp((4.05 - t) / .55, 0, 1)); abG.fillStyle = `rgba(0,0,0,${1 - Math.ceil(luz * 6) / 6})`; abG.fillRect(0, 0, w, h);
}
$('start').addEventListener('click', comecaAbertura); abC.addEventListener('click', fimAbertura);

// ---------- mundo ----------
function barra(o, r = 11) {
  for (const m of MESAS) { let dx = (o.x - m.x) / (m.rx + r), dy = (o.y - m.y) / (m.ry + r * .55); const d = Math.hypot(dx, dy) || .01; if (d < 1) { o.x = m.x + dx / d * (m.rx + r); o.y = m.y + dy / d * (m.ry + r * .55); } }
  if (o.x < BALCAO.x + r && o.y < BALCAO.y + 6) { const a = BALCAO.x + r - o.x, b = BALCAO.y + 6 - o.y; if (a < b) o.x += a; else o.y += b; }
  limites(o);
}
function limites(o) { o.x = clamp(o.x, 62, MW - 62); o.y = clamp(o.y, CHAO + 12, FIM - 6); }
const vira = (o, x, y) => { if (Math.abs(x) > .15) o.dir = x > 0 ? 1 : -1; o.olha = Math.abs(y) > Math.abs(x) * 1.2 ? (y > 0 ? 'frente' : 'costas') : 'corre'; };
function anda(o, tx, ty, v, dt) { // vai até o alvo contornando mesas
  let x = tx - o.x, y = (ty - o.y) * 1.25; const n = Math.hypot(x, y); if (n < 2) { o.mov = false; return n; } x /= n; y /= n;
  for (const m of MESAS) { const a = (m.x - o.x) / (m.rx + 14), b = (m.y - o.y) / (m.ry + 12), d = Math.hypot(a, b), nd = Math.hypot(m.x - o.x, m.y - o.y); if (d < 1.7 && nd < n + 10 && a * x + b * y > 0) { const c = -b, e = a, s = c * x + e * y >= 0 ? 1 : -1, f = (1.7 - d) * 1.9; x += c * s * f; y += e * s * f; const k = Math.hypot(x, y); x /= k; y /= k; } }
  if (o.y < BALCAO.y + 14 && tx < BALCAO.x + 10 && o.x > BALCAO.x) { x = -.15; y = 1; }
  o.x += x * v * dt; o.y += y * v * .8 * dt; barra(o); o.sx = (o.sx || 0) * .85 + x * .15; o.sy = (o.sy || 0) * .85 + y * .15;
  const dir = o.dir, olha = o.olha; vira(o, o.sx, o.sy); if (o.dir !== dir || o.olha !== olha) { if (relogio < (o.trava || 0)) { o.dir = dir; o.olha = olha; } else o.trava = relogio + .28; } // sem tremer de um lado para o outro
  o.mov = true; return n;
}
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.35);
function lugar(longe = [], min = 90) { let p; for (let i = 0; i < 60; i++) { p = { x: rand(84, 1036), y: rand(CHAO + 26, FIM - 14) }; const q = { ...p }; barra(q, 18); if (Math.hypot(q.x - p.x, q.y - p.y) > 1) continue; if (longe.every(o => dist(o, p) > min)) break; } barra(p, 18); return p; }
const POSTOS = [...MESAS.flatMap((m, i) => [{ x: m.x - 68, y: m.y - 3, dir: 1 }, { x: m.x + 68, y: m.y - 3, dir: -1 }]), { x: 112, y: 270, dir: 1 }, { x: 214, y: 272, dir: -1 }, { x: 984, y: 238, dir: 1, fuma: 1 }, { x: 1046, y: 242, dir: -1, fuma: 1 }];
function plateia(fora) { const l = ELENCO.filter(e => e.id !== fora).map(e => e.id).sort(() => Math.random() - .5); return l.slice(0, 10).map((id, i) => ({ id, ...POSTOS[i], posto: i, st: 'mesa', f: Math.random() * 9 })); }
const flut = (x, y, t, c = '#fff3c8', d = 1) => S.flut.push({ x, y, t, c, d });
const brilho = (x, y, c, n = 8, f = 70) => { for (let i = 0; i < n; i++) S.part.push({ x, y, z: rand(8, 34), vx: rand(-f, f), vy: rand(-f, f) * .5, vz: rand(20, 90), c: sorteia(c), d: rand(.35, .8) }); };
function faixa(a, b = '', d = 1.6) { $('faixa').innerHTML = ''; const h = document.createElement('b'), p = document.createElement('span'); h.textContent = a; p.textContent = b; $('faixa').append(h, p); $('faixa').classList.add('on'); S.faixa = d; }

let leva = null; // noite vencida: trocar de personagem continua a mesma sequência
function iniciar(modo, noite = 1, antes) {
  leva = null;
  const fiado = modo === 'fiado';
  S = { modo, noite, t: 0, fase: fiado ? 'corre' : 'expulsa', ft: 0, conta: antes?.conta || 0, it: antes?.it || { cerveja: 0, drink: 0, coragem: 0, cliente: 0 }, marcas: 0, copos: 0, carga: 0, seq: 0, seqT: 0, escuro: 0, escMax: 1, cervejas: [], drinks: [], prox: 9, flut: [], part: [], efeito: null, riso: 0, npcs: [], faixa: 0, tempo: 60 };
  S.p = { id: fiado ? op.quem : 'marcell', x: 600, y: 330, dir: 1, olha: 'frente', f: 0, inv: 1, z: 0 }; S.m = { id: 'marcell', x: 340, y: 285, dir: 1, olha: 'corre', f: 0, st: 'caca', t: 0, inv: 6, alvo: { x: 600, y: 300 } };
  refazFundo(); mostra('jogo'); $('jogo').dataset.modo = modo;
  if (fiado) { S.npcs = plateia(op.quem); for (let i = 0; i < 4; i++) poeCerveja(); faixa(noite > 1 ? 'Noite ' + noite : 'Beba fiado!', 'Não deixe o Marcell te pegar'); Som.musica('tema'); }
  else { S.p.x = 340; S.p.inv = 0; for (let i = 0; i < 5; i++) poeCliente(); faixa('Saideira!', 'Bote todo mundo pra fora'); Som.musica('saideira'); }
  cam.x = S.p.x - vw / 2; cam.y = S.p.y - vh * .6; placar();
}
function fase(f) { S.fase = f; S.ft = 0; }
const poeCerveja = () => S.cervejas.push({ ...lugar([S.p, ...S.cervejas, ...S.drinks], 85), t: 0 });
function poeCliente() {
  const usados = S.npcs.map(n => n.id), l = ELENCO.filter(e => !usados.includes(e.id)), vivos = S.npcs.filter(n => n.st !== 'fora');
  S.npcs.push({ id: sorteia(l).id, ...lugar([S.p, ...vivos], 210), dir: Math.random() < .5 ? 1 : -1, olha: 'frente', st: 'foge', f: rand(0, 6), folego: 1, inv: .6, medo: rand(125, 175), posto: rand(0, 40) | 0, passeio: rand(2, 6) });
}
// cada cliente foge para um canto só seu: longe do Marcell e longe dos outros
function refugio(n) {
  const p = S.p, fx = n.x - p.x, fy = n.y - p.y, fn = Math.hypot(fx, fy) || 1; let melhor = null, nota = -1e9;
  for (let i = 0; i < 18; i++) {
    const c = { x: rand(80, MW - 80), y: rand(CHAO + 22, FIM - 14) }; barra(c, 18); const cx = c.x - n.x, cy = c.y - n.y, cn = Math.hypot(cx, cy); if (cn < 90) continue;
    let v = Math.min(dist(c, p), 420) + 150 * (cx * fx + cy * fy) / (cn * fn) - cn * .3 + rand(0, 60); for (const o of S.npcs) if (o !== n && o.st !== 'fora') v -= Math.max(0, 230 - dist(c, o.vai || o)) * 1.5;
    if (v > nota) { nota = v; melhor = c; }
  }
  return melhor || lugar([p], 200);
}
function foge(n, d, dt) {
  const p = S.p, v = VEL * Math.min(1.12, .8 + S.it.cliente * .009); n.tv = (n.tv || 0) - dt; n.passeio -= dt; if (d < n.medo) n.susto = 1; else if (d > n.medo + 90 && n.susto) { n.susto = 0; n.vai = null; n.passeio = rand(1.5, 5); }
  if (n.susto) {
    n.folego = Math.max(0, n.folego - dt * .22); const vx = n.vai ? n.vai.x - n.x : 0, vy = n.vai ? n.vai.y - n.y : 0, vn = Math.hypot(vx, vy);
    if (!n.vai || n.lento || vn < 14 || (n.tv <= 0 && (vx * (p.x - n.x) + vy * (p.y - n.y)) / ((vn || 1) * (Math.hypot(p.x - n.x, p.y - n.y) || 1)) > .35)) { n.vai = refugio(n); n.tv = .6; n.lento = 0; }
    anda(n, n.vai.x, n.vai.y, v * (n.folego < .25 ? .55 : 1), dt);
  } else {
    n.folego = Math.min(1, n.folego + dt * .3); if (n.passeio <= 0) { n.vai = refugio(n); n.lento = 1; n.passeio = rand(5, 9); }
    if (n.vai && n.lento) { if (dist(n, n.vai) < 14) n.vai = null; else anda(n, n.vai.x, n.vai.y, VEL * .4, dt); }
  }
  for (const o of S.npcs) if (o !== n && o.st !== 'fora') { const e = dist(n, o); if (e < 72) { const f = (72 - e) * 1.6 * dt; n.x += (n.x - o.x || 1) / (e || 1) * f; n.y += (n.y - o.y) / (e || 1) * f; barra(n); } }
}

function acao() { // cortar a luz: o Marcell te perde
  if (tela !== 'jogo' || !S) return; if (S.fase === 'palco') { if (S.ft > 2) fim(true); return; }
  if (S.fase !== 'corre' || S.escuro > 0) return;
  if (S.carga < 5) { Som.fx('nao'); $('corte').classList.remove('nao'); void $('corte').offsetWidth; $('corte').classList.add('nao'); return; }
  S.carga = 0; S.escuro = S.escMax = 3.4; S.riso = 1.6; Som.fx('corte'); Som.fx('riso', .7); if (!calmo) tremor = .15;
  if (!S.efeito) { S.m.st = 'perdido'; S.m.t = 3.4; } placar();
}
function toma(d) { S.it.drink++; S.conta += PRECO.drink; Som.fx('drink'); S.efeito = { d, t: d.tempo, max: d.tempo }; brilho(S.p.x, S.p.y - 40, [d.cor, '#fff'], 18); if (d.id !== 'voa') S.m.st = d.id === 'coragem' ? 'foge' : 'esquece'; placar(); }
function marcou() {
  const p = S.p, m = S.m; S.marcas++; Som.fx('marca'); if (!calmo) tremor = .35; brilho(p.x, p.y - 30, ['#fff', '#ff5a6a'], 14); placar();
  if (S.marcas >= 3) { fase('pego'); Som.musica(''); Som.fx('pego'); m.st = 'cobra'; m.dir = p.x > m.x ? 1 : -1; return; }
  p.inv = 2.6; m.st = 'anota'; m.t = 1.7; flut(p.x, p.y - 104, 'Tá anotado!', '#ff8a8a', 1.3);
}

// ---------- passo da simulação ----------
function passo(dt) {
  relogio += dt; if (tremor > 0) tremor -= dt; if (!S) return; S.t += dt; S.ft += dt; if (S.faixa > 0 && (S.faixa -= dt) <= 0) $('faixa').classList.remove('on');
  for (const k of ['escuro', 'riso', 'seqT']) if (S[k] > 0) { S[k] -= dt; if (k === 'escuro' && S[k] <= 0) Som.fx('volta'); }
  S.flut = S.flut.filter(f => (f.d -= dt) > 0 && (f.y -= 18 * dt));
  S.part = S.part.filter(p => { p.d -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= 260 * dt; if (p.z < 0) { p.z = 0; p.vx *= .8; p.vz = 0; } return p.d > 0; });
  if (S.modo === 'saideira') return passoExpulsa(dt); S.p.f += dt; S.m.f += dt; for (const n of S.npcs) n.f += dt;
  if (S.fase === 'palco') { if (S.ft > 9) fim(true); return; } if (S.fase === 'pego') { if (S.ft > 2) fim(false); return; }
  if (S.fase === 'apaga') { S.escuro = Math.max(S.escuro, .1); if (S.ft > 1.4) { S.escuro = 0; Som.fx('volta'); if (S.veio === 'corre') comecaSaideira(); else { fase('palco'); Som.fx('palmas'); placar(); } } return; }
  jogador(dt); itens(dt); if (S.fase === 'corre') { marcell(dt); if (S.fase === 'corre' && S.copos >= META) apaga(); } else if (S.ft > 14) apaga();
}
function apaga() { S.veio = S.fase; fase('apaga'); S.escuro = S.escMax = 1.4; S.efeito = null; S.p.z = 0; S.cervejas = []; S.drinks = []; Som.fx('corte'); placar(); }
function comecaSaideira() { fase('saideira'); for (let i = 0; i < 7; i++) poeCerveja(); S.m.st = 'danca'; S.m.x = 340; S.m.y = 300; barra(S.m); S.npcs.forEach(n => { n.st = 'danca'; }); Som.musica('saideira'); faixa('Saideira!', 'Todo mundo dançando, beba à vontade', 1.8); placar(); }
function jogador(dt) {
  const p = S.p, e = S.efeito?.d.id, [x, y] = vetor(); if (p.inv > 0) p.inv -= dt;
  const v = VEL * (e === 'coragem' ? 1.22 : e === 'voa' ? 1.15 : 1); p.x += x * v * dt; p.y += y * v * .8 * dt; p.mov = Math.hypot(x, y) > .1; if (p.mov) vira(p, x, y);
  p.z += ((e === 'voa' ? 34 : 0) - p.z) * Math.min(1, dt * 6); if (e === 'voa') limites(p); else barra(p);
  if (S.efeito && (S.efeito.t -= dt) <= 0) { S.efeito = null; p.inv = Math.max(p.inv, 1.2); if (S.m.st !== 'tonto') { S.m.st = 'perdido'; S.m.t = .6; } placar(); }
}
function itens(dt) {
  const p = S.p;
  for (const c of S.cervejas) { c.t += dt; if (dist(c, p) < 28) { c.fora = 1; S.seq = S.seqT > 0 ? S.seq + 1 : 0; S.seqT = 3; S.it.cerveja++; if (S.fase === 'corre') { S.copos++; S.carga = Math.min(5, S.carga + 1); } S.conta += PRECO.cerveja; Som.fx('cerveja', S.seq); flut(c.x, c.y - 44, '+R$ ' + PRECO.cerveja); brilho(c.x, c.y, ['#fffaf0', '#f6a821'], 9); placar(); } }
  S.cervejas = S.cervejas.filter(c => !c.fora); const max = S.fase === 'saideira' ? 7 : 4; while (S.cervejas.length < max) poeCerveja();
  if (S.fase === 'corre' && !S.efeito && !S.drinks.length && (S.prox -= dt) <= 0) { S.prox = rand(13, 17); S.drinks.push({ ...lugar([p, ...S.cervejas], 100), d: DRINKS[op.drink], t: 0 }); }
  for (const d of S.drinks) { d.t += dt; if (dist(d, p) < 28 && !S.efeito) { d.t = 99; toma(d.d); } } S.drinks = S.drinks.filter(d => d.t < 11);
}
const velMarcell = () => VEL * Math.min(1.04, (.64 + S.copos * .0105) * (1 + (S.noite - 1) * .08));
function marcell(dt) {
  const m = S.m, p = S.p, d = dist(m, p), ef = S.efeito?.d.id; m.t -= dt; m.inv -= dt; m.mov = false; if (S.escuro <= 0) m.alvo = { x: p.x, y: p.y };
  if (m.st === 'tonto' || m.st === 'anota') { if (m.t <= 0) { m.st = 'caca'; m.inv = Math.max(m.inv, 2); } }
  else if (m.st === 'esquece') { if (!m.vai || dist(m, m.vai) < 12) m.vai = lugar([p], 120); anda(m, m.vai.x, m.vai.y, VEL * .4, dt); }
  else if (m.st === 'foge') { const a = { x: clamp(m.x + (m.x - p.x) * 2, 66, 1050), y: clamp(m.y + (m.y - p.y) * 2, CHAO + 14, FIM - 8) }; if (Math.abs(a.x - m.x) < 12) a.y = m.y > 330 ? CHAO + 20 : FIM - 10; anda(m, a.x, a.y, VEL * .82, dt); if (d < 30 && m.inv <= 0) { m.inv = 1.8; m.st = 'tonto'; m.t = 1.1; S.it.coragem++; S.conta += PRECO.coragem; Som.fx('bate'); flut(m.x, m.y - 104, '+R$ ' + PRECO.coragem, '#ffd34d'); brilho(m.x, m.y - 30, ['#fff', '#cfe0f0'], 14); placar(); } }
  else if (m.st === 'perdido') { if (dist(m, m.alvo) > 14) anda(m, m.alvo.x, m.alvo.y, velMarcell() * .5, dt); if (m.t <= 0 && S.escuro <= 0) { m.st = 'caca'; m.inv = Math.max(m.inv, 1); } }
  else if (m.st === 'aviso') { m.dir = p.x > m.x ? 1 : -1; if (m.t <= 0) { m.st = 'investe'; m.t = .5; const n = Math.hypot(p.x - m.x, p.y - m.y) || 1; m.ix = (p.x - m.x) / n; m.iy = (p.y - m.y) / n; } }
  else if (m.st === 'investe') { m.x += m.ix * VEL * 2.2 * dt; m.y += m.iy * VEL * 1.9 * dt; barra(m); if (m.t <= 0) { m.st = 'anota'; m.t = .55; m.inv = rand(3.5, 6); } }
  else { if (ef && ef !== 'voa') { m.st = ef === 'coragem' ? 'foge' : 'esquece'; return; } m.st = 'caca'; anda(m, m.alvo.x, m.alvo.y, velMarcell(), dt); m.cola = d < 75 ? (m.cola || 0) + dt : 0; if (m.inv <= 0 && (d > 62 || m.cola > 2.2) && d < 165 && ef !== 'voa' && p.inv <= 0) { m.cola = 0; m.st = 'aviso'; m.t = .55; Som.fx('alerta'); } }
  if (d < 25 && p.inv <= 0 && ['caca', 'investe'].includes(m.st) && ef !== 'voa' && p.z < 12) marcou();
}
function passoExpulsa(dt) {
  const p = S.p, [x, y] = vetor(); p.f += dt; if (S.ft > .6) S.tempo -= dt; p.x += x * VEL * 1.12 * dt; p.y += y * VEL * .9 * dt; p.mov = Math.hypot(x, y) > .1; if (p.mov) vira(p, x, y); barra(p); p.pega = (p.pega || 0) - dt;
  for (const n of S.npcs) {
    n.f += dt; n.inv -= dt; if (n.st === 'fora') { n.t += dt; n.x += n.vx * dt; n.z = Math.sin(Math.min(1, n.t / .9) * Math.PI) * 90; n.y -= 60 * dt; continue; }
    const d = dist(n, p); n.mov = false;
    foge(n, d, dt);
    if (d < 30 && n.inv <= 0) { n.st = 'fora'; n.t = 0; n.vx = (n.x > 560 ? 1 : -1) * 300; n.dir = n.vx > 0 ? 1 : -1; p.dir = n.x > p.x ? 1 : -1; p.pega = .35; S.it.cliente++; S.conta += 30; const b = Math.max(.8, 3.2 - S.it.cliente * .07); S.tempo = Math.min(60, S.tempo + b); Som.fx('bate'); Som.fx('cerveja', S.it.cliente % 12); flut(n.x, n.y - 90, `+${b.toFixed(1).replace('.', ',')} s`, '#ffd34d'); brilho(n.x, n.y - 20, ['#ffd34d', '#fff'], 12); placar(); }
  }
  S.npcs = S.npcs.filter(n => !(n.st === 'fora' && n.t > 1.1)); while (S.npcs.length < 5) poeCliente();
  if (Math.ceil(S.tempo) !== S.ult) { S.ult = Math.ceil(S.tempo); placar(); if (S.tempo < 6 && S.tempo > 0) Som.fx('nao'); } if (S.tempo <= 0) fim(true);
}

// ---------- desenho ----------
const FPS = { parado: 1.7, fparado: 1.7, corre: 9, frente: 9, costas: 9, bebe: 1, danca: 4.6, susto: 9, curva: 1, aponta: 1, mergulho: 1, coca: 1, caneca: 1.7, brinde: 1, ri: 5 };
function boneco(id, pose, f, x, y, dir = 1, alfa = 1, c = g) {
  const q = ATLAS.q[pose], l = id === 'marcell' && pose === 'corre' ? [q[0], q[1], q[2], q[1]] : q, k = l[Math.floor(f * FPS[pose]) % l.length]; let r = ATLAS.ids.indexOf(id), v = dir < 0 && !['frente', 'costas', 'fparado', 'danca', 'susto', 'coca'].includes(pose); if (id === 'marcell' && v) { r++; v = false; }
  c.save(); c.globalAlpha = alfa; c.translate(Math.round(x), Math.round(y)); if (v) c.scale(-1, 1); c.drawImage(atlas, k * ATLAS.W, r * ATLAS.H, ATLAS.W, ATLAS.H, -ATLAS.OX, -ATLAS.OY, ATLAS.W, ATLAS.H); c.restore();
}
const sombra = (x, y, r = 19, a = .36) => { g.fillStyle = `rgba(40,6,24,${a})`; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), r, r * .3, 0, 0, 7); g.fill(); };
const quieto = o => o.olha === 'corre' ? 'parado' : 'fparado';
function poseP() { const p = S.p; if (S.modo === 'saideira') return p.pega > 0 ? 'aponta' : p.mov ? p.olha : quieto(p); if (S.fase === 'pego') return 'susto'; if (S.efeito?.d.id === 'voa') return 'mergulho'; if (S.fase === 'saideira' && !p.mov) return 'danca'; return p.mov ? p.olha : S.seqT > 2.2 ? 'bebe' : quieto(p); }
function poseM() { const m = S.m; return { tonto: 'coca', anota: 'caneca', aviso: 'aponta', investe: 'mergulho', cobra: 'brinde', danca: 'danca' }[m.st] || (m.st === 'perdido' && !m.mov ? 'coca' : m.mov ? m.olha : 'fparado'); }
function poseN(n) { if (n.st === 'danca' || (S.riso > 0 && n.st === 'mesa')) return 'danca'; if (n.st === 'fora') return 'susto'; if (n.st === 'foge') return n.mov ? n.olha : n.susto ? 'fparado' : naMesa(n.f, n); return naMesa(n.f, n); }
const PAPO = ['caneca', 'caneca', 'bebe', 'caneca', 'brinde', 'ri', 'caneca', 'bebe', 'ri', 'parado'], naMesa = (f, n) => n.fuma ? (Math.sin(f * .5 + n.posto) > .7 ? 'ri' : 'parado') : PAPO[Math.floor(f / 1.7 + (n.posto >> 1) * 3 + (n.posto & 1) * 5) % PAPO.length];
function mundo() {
  const vx = Math.round(cam.x), vy = Math.round(cam.y); g.imageSmoothingEnabled = false; g.fillStyle = '#14060d'; g.fillRect(0, 0, vw, vh); g.save(); g.translate(-vx, -vy); g.drawImage(fundo, 0, 0);
  if (!S) { menuVivo(); g.restore(); return; }
  const l = []; MESAS.forEach(m => l.push([m.y + 6, () => g.drawImage(mesa, m.x - 55, m.y - 46)])); l.push([BALCAO.y, () => g.drawImage(balcao, 0, BALCAO.y - 76)]);
  for (const c of S.cervejas) l.push([c.y, () => { const b = calmo ? 0 : Math.round(Math.sin(relogio * 4 + c.x) * 2), k = Math.min(1, c.t * 5); sombra(c.x, c.y, 9 * k, .3); if (k > .5) g.drawImage(copoImg, Math.round(c.x) - 12, Math.round(c.y) - 34 + b); }]);
  for (const d of S.drinks) l.push([d.y, () => { if (d.t > 8.5 && (relogio * 8 | 0) % 2) return; const b = calmo ? 0 : Math.round(Math.sin(relogio * 5) * 3); g.fillStyle = 'rgba(255,240,170,.28)'; g.beginPath(); g.ellipse(d.x, d.y - 2, 24, 9, 0, 0, 7); g.fill(); g.drawImage(drinkImg[d.d.id], Math.round(d.x) - 13, Math.round(d.y) - 37 + b); if ((relogio * 5 | 0) % 2) { g.fillStyle = '#fff'; g.fillRect(d.x + 12, d.y - 36, 2, 2); g.fillRect(d.x - 14, d.y - 22, 2, 2); } }]);
  for (const n of S.npcs) l.push([n.y, () => { sombra(n.x, n.y); boneco(n.id, poseN(n), n.f, n.x, n.y - (n.z || 0), n.dir); if (n.st === 'foge' && n.folego < .25) { g.fillStyle = '#8be0ff'; const k = relogio * 20 % 10 | 0; g.fillRect(n.x - 18, n.y - 88 + k, 2, 4); g.fillRect(n.x + 17, n.y - 84 + k, 2, 4); } }]);
  const p = S.p, m = S.m;
  if (S.modo === 'fiado') l.push([m.y, () => { sombra(m.x, m.y); boneco('marcell', poseM(), m.f, m.x, m.y, m.dir); if (m.st === 'tonto') for (let i = 0; i < 3; i++) { const a = relogio * 5 + i * 2.1; g.fillStyle = '#ffd34d'; g.fillRect(m.x + Math.cos(a) * 18 - 1 | 0, m.y - 102 + Math.sin(a) * 4 | 0, 3, 3); } }]);
  l.push([p.y + .1, () => { g.strokeStyle = S.modo === 'fiado' ? '#ffd34d' : '#ff5a6a'; g.lineWidth = 2; g.beginPath(); g.ellipse(Math.round(p.x), Math.round(p.y), 23, 8, 0, 0, 7); g.stroke(); sombra(p.x, p.y, 19 - p.z * .18); if (p.inv > 0 && S.fase !== 'pego' && !S.efeito && (relogio * 12 | 0) % 2 && S.t > 1) return; const k = S.efeito?.d; if (k) { g.fillStyle = k.cor; for (let i = 0; i < 6; i++) { const a = relogio * 3 + i * 1.05; g.fillRect(p.x + Math.cos(a) * 27 - 1 | 0, p.y - p.z - 45 + Math.sin(a * 1.7 + i) * 40 | 0, 3, 3); } } boneco(p.id, poseP(), p.f, p.x, p.y - p.z - (k?.id === 'voa' && !calmo ? Math.sin(relogio * 5) * 3 : 0), p.dir); }]);
  l.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
  for (const q of S.part) { g.fillStyle = q.c; g.fillRect(q.x | 0, q.y - q.z | 0, 3, 3); }
  fumaca(); frente(); if (S.escuro > 0) breu(); g.restore(); if (S.fase === 'palco') agradece();
}
function fumaca() { for (let i = 0; i < 9; i++) { const t = (relogio * .09 + i / 9) % 1, x = FUMO.x + Math.sin(i * 2.4 + relogio * .25) * FUMO.rx * .7, y = FUMO.y + 60 - t * 190 + (i % 3) * 14, r = 20 + t * 26; g.fillStyle = `rgba(196,206,236,${.13 * Math.sin(t * Math.PI)})`; g.beginPath(); g.ellipse(x | 0, y | 0, r, r * .6, 0, 0, 7); g.fill(); } }
function frente() {
  for (const m of MESAS) g.drawImage(lampada, m.x - 15, -12); g.drawImage(lampada, 175, -20);
  for (let i = 0; i < 38; i++) { const x = 20 + i * 30 + (i * 13) % 11, h = 15 + (i * 7) % 8, r = S && S.riso > 0 && !calmo ? Math.abs(Math.sin(relogio * 11 + i * 1.7)) * 7 : Math.sin(relogio * 1.3 + i) * .8, y = MH - h - r | 0; g.fillStyle = '#26101b'; g.fillRect(x - 13, y + 13, 27, 40); g.beginPath(); g.arc(x, y + 6, 9, 0, 7); g.fill(); if (i % 3 === 0) g.fillRect(x - 10, y + 2, 20, 14); if (i % 5 === 1) g.fillRect(x - 12, y - 1, 24, 3); g.fillStyle = '#8a3440'; g.fillRect(x - 5, y - 3, 9, 1); }
}
function breu() {
  const k = clamp(Math.min((S.escMax - S.escuro) * 9, S.escuro * 6), 0, 1); g.fillStyle = `rgba(10,3,20,${.86 * k})`; g.fillRect(cam.x - 5, cam.y - 5, vw + 10, vh + 10); if (k < .6 || S.fase === 'apaga') return;
  for (const c of S.cervejas) g.drawImage(copoImg, Math.round(c.x) - 12, Math.round(c.y) - 34); for (const d of S.drinks) g.drawImage(drinkImg[d.d.id], Math.round(d.x) - 13, Math.round(d.y) - 37);
  boneco('marcell', poseM(), S.m.f, S.m.x, S.m.y, S.m.dir, .45); boneco(S.p.id, poseP(), S.p.f, S.p.x, S.p.y - S.p.z, S.p.dir, .9);
}
const CORT = [['suzy', 'julinho', 'tiffany', 'vitin', 'jucicleide', 'valerio'], ['cris', 'jorginho', 'zeca', 'marcell', 'ritinha', 'catia']];
function agradece() {
  const t = S.ft, ab = clamp((t - .9) * 1.1, 0, 1), fecha = clamp(t * 1.6, 0, 1); g.fillStyle = `rgba(16,3,12,${fecha})`; g.fillRect(0, 0, vw, vh); if (t < .7) return;
  g.fillStyle = '#8a4f2c'; g.fillRect(0, vh * .56, vw, vh); for (let y = vh * .56 | 0, i = 0; y < vh; y += 10 + i++) { g.fillStyle = '#5b2f20'; g.fillRect(0, y, vw, 1); } for (let x = 0; x < vw; x++) { g.fillStyle = ['#7c0f22', '#a5152c', '#c91f38', '#a5152c'][(x / 5 | 0) % 4]; g.fillRect(x, 0, 1, vh * .56); } g.fillStyle = 'rgba(255,230,150,.2)'; g.beginPath(); g.ellipse(vw / 2, vh * .76, vw * .48, vh * .18, 0, 0, 7); g.fill();
  const c = t % 3.2, n = vw < 480 ? 4 : 6, esp = Math.min(88, (vw - 10) / (n + .3)); CORT.flat().forEach((id, q) => { const i = q % n, j = q / n | 0, x = vw / 2 + (i - (n - 1) / 2) * esp + (j % 2 ? esp * .12 : -esp * .12), y = vh * (n < 6 ? .6 : .66) + j * Math.min(86, vh * .15); sombra(x, y); boneco(id, t > 2 && c > 1.6 ? 'curva' : c < .7 ? 'fparado' : 'danca', relogio + i * .13, x, y, i < n / 2 ? 1 : -1); });
  if (!calmo) for (let i = 0; i < 60; i++) { g.fillStyle = ['#ffd34d', '#ff7ab8', '#8be0ff', '#fff'][i % 4]; g.fillRect((i * 97 + Math.sin(t * 2 + i) * 12) % vw, (i * 53 + t * (40 + i % 5 * 12)) % vh, 3, 3); }
  const w = vw / 2 * (1 - ab); for (const [a, s] of [[0, 1], [vw, -1]]) for (let i = 0; i < w; i++) { g.fillStyle = ['#7c0f22', '#a5152c', '#c91f38', '#a5152c'][(i / 6 | 0) % 4]; g.fillRect(a + s * i - (s < 0 ? 1 : 0), 0, 1, vh); }
}
let figur = null;
function menuVivo() {
  if (!figur) figur = plateia('zeca'); const l = []; MESAS.forEach(m => l.push([m.y + 6, () => g.drawImage(mesa, m.x - 55, m.y - 46)])); l.push([BALCAO.y, () => g.drawImage(balcao, 0, BALCAO.y - 76)]);
  for (const n of figur) l.push([n.y, () => { sombra(n.x, n.y); boneco(n.id, naMesa(relogio + n.posto * .37, n), relogio + n.posto, n.x, n.y, n.dir); }]);
  const c = (relogio * 96) % 1800 - 200; for (const [id, d] of [['zeca', 104], ['marcell', 0]]) l.push([376, () => { sombra(c + d, 376); boneco(id, 'corre', relogio + d, c + d, 376); }]); l.sort((a, b) => a[0] - b[0]).forEach(a => a[1]()); fumaca(); frente();
}
function textos() { // letras nítidas por cima do pixel
  t2.setTransform(1, 0, 0, 1, 0, 0); t2.clearRect(0, 0, tx.width, tx.height); if (!S || S.fase === 'palco' || (tela !== 'jogo' && tela !== 'pausa')) return; t2.setTransform(dpr, 0, 0, dpr, 0, 0); const k = esq / dpr, W0 = vw * k, H0 = vh * k, X = x => (x - cam.x) * k, Y = y => (y - cam.y) * k; t2.textAlign = 'center'; t2.textBaseline = 'middle'; t2.lineJoin = 'round'; t2.strokeStyle = '#1f0b14';
  const letra = (s, x, y, c, f) => { t2.font = f + 'px "Jersey 20"'; t2.lineWidth = f / 4; const w = t2.measureText(s).width / 2 + 6; x = clamp(x, w, W0 - w); t2.strokeText(s, x, y); t2.fillStyle = c; t2.fillText(s, x, y); };
  for (const f of S.flut) { t2.globalAlpha = Math.min(1, f.d * 3); letra(f.t, X(f.x), Y(f.y), f.c, 23); } t2.globalAlpha = 1;
  if (S.modo === 'fiado') { const m = S.m, s = m.st === 'aviso' ? '!' : m.st === 'esquece' || m.st === 'perdido' ? '?' : ''; if (s) letra(s, X(m.x), Math.max(80, Y(m.y - 112)), s === '!' ? '#ff4a5a' : '#ffd34d', 44); }
  const setas = S.modo === 'fiado' ? (S.fase === 'corre' && S.escuro <= 0 ? [[S.m, '#ff4a5a', '!']] : []) : S.npcs.filter(n => n.st !== 'fora').map(n => [n, '#ffd34d', '']);
  for (const [o, c, s] of setas) { const x = X(o.x), y = Y(o.y - 45); if (x > 0 && x < W0 && y > -10 && y < H0 + 30) continue; const px = clamp(x, 22, W0 - 22), py = clamp(y, 84, H0 - 30), a = Math.atan2(y - py, x - px); t2.save(); t2.translate(px, py); t2.fillStyle = '#1f0b14'; t2.beginPath(); t2.arc(0, 0, 14, 0, 7); t2.fill(); t2.fillStyle = c; t2.beginPath(); t2.arc(0, 0, 11, 0, 7); t2.fill(); t2.rotate(a); t2.beginPath(); t2.moveTo(20, 0); t2.lineTo(11, -7); t2.lineTo(11, 7); t2.fill(); t2.rotate(-a); if (s) { t2.fillStyle = '#fff'; t2.font = '22px "Jersey 20"'; t2.fillText(s, 0, 1); } t2.restore(); }
}

// ---------- placar e telas ----------
const dinheiro = v => 'R$ ' + v.toLocaleString('pt-BR');
function placar() {
  if (!S) return; $('jogo').dataset.fase = S.fase; const f = S.modo === 'fiado'; $('conta').textContent = f ? dinheiro(S.conta) : S.it.cliente + (S.it.cliente === 1 ? ' cliente fora' : ' clientes fora');
  $('meta').textContent = !f ? `${Math.max(0, Math.ceil(S.tempo))} s` : S.fase === 'corre' ? `${S.copos} de ${META} cervejas` : 'Saideira'; $('marcas').innerHTML = f ? [0, 1, 2].map(i => `<i class="${i < S.marcas ? 'x' : ''}"></i>`).join('') : ''; $('marcas').setAttribute('aria-label', `Pego ${S.marcas} de 3 vezes`);
  const b = $('corte'), c = S.carga / 5; b.style.setProperty('--c', c); b.classList.toggle('cheio', c >= 1); $('rotulo').textContent = c >= 1 ? 'Apaga!' : `${S.carga}/5`;
}
function barrinha() { const e = S?.efeito, b = $('efeito'); if (e || S?.fase === 'saideira') { b.hidden = false; b.firstElementChild.textContent = e ? e.d.nome : 'Saideira'; b.lastElementChild.style.setProperty('--v', clamp(e ? e.t / e.max : 1 - S.ft / 14, 0, 1)); b.style.setProperty('--k', e ? e.d.cor : '#ffd34d'); } else b.hidden = true; }
function mostra(t) { tela = t; document.body.dataset.tela = t; for (const s of document.querySelectorAll('[data-t]')) s.hidden = s.dataset.t !== t; if (t !== 'jogo') solta(); $('jogo').inert = t !== 'jogo'; if (t !== 'jogo') document.querySelector(`[data-t="${t}"] [autofocus]`)?.focus({ preventScroll: true }); else document.activeElement?.blur?.(); requestAnimationFrame(tamanho); }
function pausa(s) { if (s && tela === 'jogo') { mostra('pausa'); Som.pausa(true); } else if (!s && tela === 'pausa') { mostra('jogo'); Som.pausa(false); } }
function fim(ganhou) {
  if (tela !== 'jogo') return; const f = S.modo === 'fiado', k = f ? 'recorde' : 'recordeS', v = f ? S.conta : S.it.cliente, r = le(k, 0), nv = v > r; if (nv) guarda(k, v); $('faixa').classList.remove('on');
  $('fimT').textContent = f ? (ganhou ? 'Saiu sem pagar!' : 'O Marcell te pegou!') : 'Bar fechado!';
  const L = f ? [['Cerveja', S.it.cerveja, PRECO.cerveja], ['Drink', S.it.drink, PRECO.drink], ['Susto no garçom', S.it.coragem, PRECO.coragem]] : [['Cliente expulso', S.it.cliente, 30]];
  const n = $('nota'); n.textContent = ''; const li = (a, b, c) => { const d = document.createElement('div'); if (c) d.className = c; const x = document.createElement('span'), y = document.createElement('span'); x.textContent = a; y.textContent = b; d.append(x, y); n.append(d); };
  const h = document.createElement('b'); h.textContent = op.bar; n.append(h); L.filter(x => x[1]).forEach(x => li(`${x[1]} × ${x[0]}`, dinheiro(x[1] * x[2]))); li(f ? (ganhou ? 'Fiado' : 'Total a pagar') : 'Total', dinheiro(S.conta), 'tot'); li(nv ? 'Novo recorde!' : 'Recorde', f ? dinheiro(Math.max(r, v)) : Math.max(r, v) + ' clientes', 'rec');
  leva = f && ganhou ? { noite: S.noite + 1, conta: S.conta, it: S.it } : null;
  $('denovo').textContent = f && ganhou ? 'Mais uma noite' : 'Jogar de novo'; $('denovo').onclick = () => { Som.fx('botao'); f && ganhou ? iniciar('fiado', S.noite + 1, S) : iniciar(S.modo); }; $('fimB').dataset.id = f ? S.p.id : 'marcell'; $('fimB').dataset.pose = f ? (ganhou ? 'danca' : 'susto') : 'danca'; mostra('fim');
}
function refazFundo() { fundo = desenhaFundo(op.bar || 'O BAR', DRINKS[op.drink]); }
function tamanho() {
  const r = palco.getBoundingClientRect(); if (!r.width) return; dpr = window.devicePixelRatio || 1; const W0 = Math.round(r.width * dpr), H0 = Math.round(r.height * dpr); esq = Math.max(1, Math.floor(Math.min(W0 / 340, H0 / 290))); while (W0 / esq > MW || H0 / esq > MH + 60) esq++; vw = Math.ceil(W0 / esq); vh = Math.ceil(H0 / esq);
  if (cv.width !== vw || cv.height !== vh) { cv.width = vw; cv.height = vh; } cv.style.width = vw * esq / dpr + 'px'; cv.style.height = vh * esq / dpr + 'px'; if (tx.width !== W0 || tx.height !== H0) { tx.width = W0; tx.height = H0; } tx.style.width = r.width + 'px'; tx.style.height = r.height + 'px';
}
function camera(dt) {
  let x, y; if (S && tela !== 'menu') { x = S.p.x + S.p.dir * 24 - vw / 2; y = S.p.y - vh * .6; } else { x = (MW - vw) / 2 + Math.sin(relogio * .12) * (MW - vw) / 2; y = MH - vh; }
  x = clamp(x, 0, Math.max(0, MW - vw)); y = vh >= MH ? MH - vh : clamp(y, 0, MH - vh); const k = 1 - Math.exp(-dt * 5); cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k; cam.x = clamp(cam.x, 0, Math.max(0, MW - vw)); if (vh >= MH) cam.y = MH - vh; if (tremor > 0) { cam.x += rand(-2, 2); cam.y += rand(-2, 2); }
}
function retratos(t) { for (const c of document.querySelectorAll('canvas[data-id]')) { if (!c.offsetParent) continue; const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; const s = c.closest('[aria-pressed="true"]'); boneco(c.dataset.id, s ? 'danca' : c.dataset.pose || 'parado', t, c.width / 2, c.height - 4, 1, 1, x); } }
let antes = 0, sobra = 0, qr = 0;
function quadroA(ts) {
  const dt = Math.min(.1, (ts - antes) / 1000 || 0); antes = ts; requestAnimationFrame(quadroA); if (tela === 'start') return;
  if (tela === 'intro') { abre += dt; desenhaAbertura(); if (abre > 4.15) fimAbertura(); return; }
  if (tela !== 'pausa') { sobra += dt; let n = 0; while (sobra >= PASSO && n++ < 8) { if (tela === 'jogo') passo(PASSO); else relogio += PASSO; sobra -= PASSO; } if (n >= 8) sobra = 0; } camera(dt); mundo(); textos(); barrinha(); if (ts - qr > 90) { qr = ts; retratos(relogio); }
}

// ---------- menus ----------
function mudo() { const m = Som.alterna(); for (const b of document.querySelectorAll('.som')) { b.classList.toggle('off', m); b.setAttribute('aria-label', m ? 'Ligar o som' : 'Desligar o som'); } }
function escolhe(id) { op.quem = id; $('nomeQ').textContent = ELENCO.find(x => x.id === id).nome; for (const b of $('grade').children) b.setAttribute('aria-pressed', b.dataset.quem === id); guarda('opcoes', op); }
function pintaBar() { $('nomeBar').value = op.bar; $('dBom').textContent = DRINKS[op.drink].bom; for (const b of $('drinks').children) b.setAttribute('aria-pressed', +b.dataset.d === op.drink); guarda('opcoes', op); refazFundo(); }
$('grade').innerHTML = ELENCO.map(e => `<button data-quem="${e.id}" aria-pressed="false"><canvas width="68" height="104" data-id="${e.id}"></canvas><span>${e.nome.split(' ')[0]}</span></button>`).join('');
$('drinks').innerHTML = DRINKS.map((d, i) => `<button data-d="${i}" aria-pressed="false"><canvas width="26" height="34" data-copo="${i}"></canvas><span>${d.nome}</span></button>`).join('');
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; Som.liga(); const d = b.dataset; if (d.quem) { Som.fx('botao'); escolhe(d.quem); } if (d.d) { Som.fx('botao'); op.drink = +d.d; pintaBar(); }
  if (d.vai) { Som.fx('botao'); if (d.vai === 'menu') leva = null; if (S && ['menu', 'elenco'].includes(d.vai)) { S = null; $('faixa').classList.remove('on'); Som.musica('tema'); } mostra(d.vai); }
  if (b.classList.contains('som')) mudo();
});
const leBar = () => { op.bar = ($('nomeBar').value.trim() || 'O BAR').toUpperCase().slice(0, 14); };
$('abrir').onclick = () => { leBar(); guarda('opcoes', op); Som.fx('botao'); leva ? iniciar('fiado', leva.noite, leva) : iniciar('fiado'); }; $('nomeBar').addEventListener('change', () => { leBar(); pintaBar(); });
$('dado').onclick = () => { Som.fx('botao'); const b = op.bar; do op.bar = sorteia(BARES); while (op.bar === b); pintaBar(); };
$('saideiraB').onclick = () => { Som.fx('botao'); iniciar('saideira'); }; $('pausar').onclick = () => pausa(true); $('voltar').onclick = () => { Som.fx('botao'); pausa(false); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (tela === 'jogo') pausa(true); else Som.pausa(true); } else if (tela !== 'pausa') Som.pausa(false); });
new ResizeObserver(tamanho).observe(palco); addEventListener('resize', tamanho);

function comeca() {
  balcao = desenhaBalcao(); mesa = desenhaMesa(); lampada = desenhaLampada(); copoImg = desenhaCopo('cerveja'); drinkImg = Object.fromEntries(DRINKS.map(d => [d.id, desenhaCopo(d.cor)])); for (const c of document.querySelectorAll('[data-copo]')) c.getContext('2d').drawImage(drinkImg[DRINKS[+c.dataset.copo].id], 0, 0);
  if (!DRINKS[op.drink]) op.drink = 0; if (!ELENCO.some(e => e.id === op.quem)) op.quem = 'zeca'; escolhe(op.quem); pintaBar(); if (Som.mudo) for (const b of document.querySelectorAll('.som')) b.classList.add('off');
  tamanho(); cam.y = MH - vh; document.body.classList.add('pronto'); $('start').focus({ preventScroll: true }); requestAnimationFrame(t => { antes = t; quadroA(t); });
  document.fonts?.ready.then(refazFundo); Promise.all(['16px "Press Start 2P"', '16px "Jersey 20"'].map(f => document.fonts.load(f))).then(refazFundo).catch(() => { });
}
const carrega = (i, u) => new Promise(r => { i.onload = i.onerror = r; i.src = u; });
Promise.all([carrega(atlas, 'elenco.png'), carrega(logoI, 'improclube.png')]).then(comeca);
window.OBar = { get S() { return S; }, get tela() { return tela; }, iniciar, passo, acao, op, dist, bot(v) { botVetor = v; }, fim, mostra, abertura(t) { mostra('intro'); abre = t; } };
}
