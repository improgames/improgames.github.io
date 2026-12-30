const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const T = 5000;          // 5 s para começar a escrever e mais 5 s para terminar
const BLOCO = 5;         // pedidos seguidos antes de passar o celular
const MIN = 3, MAX = 10;
const mem = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('sejaobvio.' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('sejaobvio.' + k, JSON.stringify(v)) } catch {} }
};

/* ---------- cabeças: a porta do Improclube, cada uma com um cabelo ---------- */
const COR = ['#ffffff', '#ffd23f', '#ff9ec4', '#7fd0ff', '#8fe3b0', '#c9b0ff', '#d3ea52', '#ffd9b0', '#4fd1c5', '#cfc8c3'];
const CABELO = [
  'L50 26C62 25 68 34 77 32V18Q83 13 89 18V36L95 41', 'Q56 8 63 23Q69 7 77 23Q86 9 95 34',
  'L58 8L64 25L73 7L79 26L90 13L95 36', 'C56 24 62 24 65 25A11 11 0 1 1 83 27L95 36',
  'C50 0 92 -3 93 15C82 13 84 27 95 36', 'Q62 5 84 21L106 30L95 37', 'V12H73V28H95V36',
  'Q95 4 95 42', 'C60 38 66 6 78 12S88 34 95 32', 'L70 27Q62 6 73 6Q84 6 78 28L95 36'];
const BOCA = { ri: 'M33 101Q60 121 83 97', nao: 'M42 110Q62 96 82 108', oh: 'M57 104a7 7 0 1 0 14 0a7 7 0 1 0 -14 0' };
function cabeca(i, humor = 'ri', cls = '') {
  return `<g class="${cls}"><path d="M50 26${CABELO[i % 10]}V126H8L50 84Z" fill="${COR[i % 10]}" stroke="#262020" stroke-width="4" stroke-linejoin="round"/>
<path class="porta" d="M8 45L50 10V84L8 126Z" fill="#262020" stroke="#262020" stroke-width="4" stroke-linejoin="round"/>
<circle class="eye" cx="71" cy="67" r="${humor == 'ri' ? 7.5 : 9}" fill="#262020"/>
<path d="${BOCA[humor]}" fill="none" stroke="#262020" stroke-width="7" stroke-linecap="round"/></g>`;
}
const cara = (i, h, c = '') => `<svg class="${c}" viewBox="4 -2 104 132" aria-hidden="true">${cabeca(i, h)}</svg>`;

/* ---------- som ---------- */
let ac, mudo = mem.get('mudo', false);
function nota(f, d = .12, t = 0, tipo = 'square', v = .07) {
  if (mudo) return;
  try {
    ac ??= new (window.AudioContext || webkitAudioContext)(); if (ac.state == 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), q = ac.currentTime + t;
    o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, q); g.gain.exponentialRampToValueAtTime(.0001, q + d);
    o.connect(g).connect(ac.destination); o.start(q); o.stop(q + d);
  } catch {}
}
const som = {
  tique: () => nota(900, .05), ok: () => { nota(520, .08); nota(780, .12, .07) }, tempo: () => nota(140, .3, 0, 'sawtooth'),
  so: t => { nota(300, .14, t, 'triangle', .13); nota(220, .22, t + .13, 'triangle', .13) },
  junto: (n, t) => { for (let i = 0; i < Math.min(n, 6); i++) nota(392 * 2 ** ([0, 4, 7, 12, 16, 19][i] / 12), .22, t + i * .07) },
  fim: () => [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => nota(330 * 2 ** (s / 12), .2, i * .11))
};
function botaoSom() {
  $('#som').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500l5 4v-13l-5 4z" fill="currentColor"/>${mudo ? '<path d="M16.500 9.500l5 5m0-5l-5 5"/>' : '<path d="M16 9a4.500 4.500 0 0 1 0 6M18.500 6a8.500 8.500 0 0 1 0 12"/>'}</svg>`;
  $('#som').setAttribute('aria-label', mudo ? 'Ligar o som' : 'Desligar o som');
}
$('#som').onclick = () => { mudo = !mudo; mem.set('mudo', mudo); botaoSom(); som.ok() };

/* ---------- quando duas respostas são a mesma ---------- */
const SOLTAS = new Set('o a os as um uma uns umas de do da dos das no na nos nas em com e meu minha seu sua'.split(' '));
function chave(s) {
  let w = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ');
  const c = w.filter(x => !SOLTAS.has(x)); if (c.length) w = c;
  w = w.map(x => x.length < 4 ? x : x.replace(/(oes|aes|aos)$/, 'ao').replace(/([rz])es$/, '$1').replace(/ns$/, 'm').replace(/([aeou])is$/, '$1l').replace(/([aeiou])s$/, '$1'));
  return w.join('').replace(/ph/g, 'f').replace(/(.)\1+/g, '$1');
}
const TECLAS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
function vizinhas(a, b) {
  const p = c => { for (let y = 0; y < 3; y++) { const x = TECLAS[y].indexOf(c); if (x >= 0) return [x + y * .5, y] } return [99, 99] };
  const [x, y] = p(a), [u, v] = p(b); return Math.abs(x - u) <= 1 && Math.abs(y - v) <= 1;
}
function iguais(a, b) {           // chaves; aceita UM escorregão de digitação em palavra comprida
  if (a === b) return true;
  if (a.length > b.length) [a, b] = [b, a];
  if (a.length < 5 || b.length - a.length > 1 || /\d/.test(a + b)) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  if (a[i] === b[i + 1] && a[i + 1] === b[i]) return a.slice(i + 2) === b.slice(i + 2);
  return a.slice(i + 1) === b.slice(i + 1) && vizinhas(a[i], b[i]);
}
function agrupar(resps) {         // -> [[jogadores]], do maior grupo para o menor; quem não respondeu fica fora
  const g = [];
  resps.forEach((r, p) => {
    const k = chave(r || ''); if (!k) return;
    const e = g.find(x => x.k === k) || g.find(x => iguais(x.k, k));
    e ? e.p.push(p) : g.push({ k, p: [p] });
  });
  return ordenar(g.map(x => x.p));
}
const ordenar = g => g.sort((a, b) => b.length - a.length);
function rotulo(qi, g) {          // a grafia mais usada no grupo
  const n = {}; g.forEach(p => { const t = S.resp[qi][p].trim(); n[t] = (n[t] || 0) + 1 });
  return Object.keys(n).sort((a, b) => n[b] - n[a])[0];
}

/* ---------- estado ---------- */
let S = null, nomes = mem.get('nomes', []), qtd = mem.get('qtd', 10), raf = 0, povoT = 0;
const salvar = () => mem.set('partida', S);
const pontos = p => S.grupos.reduce((s, g) => { const x = g?.find(y => y.includes(p)); return s + (x && x.length > 1 ? x.length : 0) }, 0);
const doBloco = () => S.pedidos.map((_, i) => i).filter(i => Math.floor(i / BLOCO) == S.bloco);
const daVez = () => (S.vez + S.bloco) % S.nomes.length;      // muda quem começa a cada rodada
function tela(html, cor = '#f26f26', jogo = true) {
  cancelAnimationFrame(raf); clearInterval(povoT); clearTimeout(trava);
  document.body.style.background = cor; $('#sair').hidden = !jogo; app.innerHTML = html; scrollTo(0, 0);
}
const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1);

function capa() {
  S = null; const aberta = mem.get('partida', null);
  let g = '';
  for (let r = 0; r < 5; r++) for (let c = -13; c < 14; c++) {
    const odd = r == 1 && c == 0;
    g += `<g transform="translate(${c * 100 + (r % 2 ? 50 : 0) - 54} ${r * 108})">${cabeca(odd ? 1 : 0, odd ? 'oh' : 'ri', odd ? 'odd' : '')}</g>`;
  }
  tela(`<main class="capa"><div class="in"><h1>Seja óbvio</h1><p>Escreva o que todo mundo escreveria. Quem tenta ser genial não marca ponto.</p>
<div class="bts">${aberta ? '<button class="b cl" id="cont">Continuar a partida</button>' : ''}<button class="b" id="jogar">Jogar com alguém</button>
<div class="breve"><span>Multiplayer</span><span>Em breve</span></div></div></div>
<div class="povo"><svg viewBox="-1300 -4 2600 570" aria-hidden="true">${g}</svg></div></main>`, undefined, false);
  povoT = setInterval(() => $('.povo')?.classList.toggle('e'), 2200);
  $('#jogar').onclick = () => { som.ok(); quem() };
  if (aberta) $('#cont').onclick = () => { S = aberta; retomar() };
}
const retomar = () => ({ passa, junta, revela, placar, fim }[S.tela] || passa)();

function quem(foco) {
  tela(`<main class="s"><h2>Quem vai jogar?</h2>
<form class="add"><input id="nome" maxlength="14" placeholder="Nome" aria-label="Nome" autocomplete="off" autocapitalize="words" enterkeyhint="done"><button class="b">Pôr</button></form>
<ul class="gente">${nomes.map((n, i) => `<li>${cara(i)}${esc(n)}<button data-i="${i}" aria-label="Tirar ${esc(n)}"><i>×</i></button></li>`).join('')}</ul>
<p id="av" class="mudo" role="status"></p>
<div class="fim"><p class="lil" style="font-size:22px">Quantos pedidos?</p><div class="qt">${[5, 10, 15].map(q => `<button data-q="${q}" aria-pressed="${q == qtd}">${q}</button>`).join('')}</div>
<button class="b" id="vai" ${nomes.length < MIN ? 'disabled' : ''}>${nomes.length < MIN ? `Faltam ${MIN - nomes.length} para começar`.replace('Faltam 1', 'Falta 1') : 'Começar'}</button></div></main>`);
  const inp = $('#nome'); if (foco) inp.focus();
  $('.add').onsubmit = e => {
    e.preventDefault(); const n = inp.value.trim().replace(/\s+/g, ' ');
    if (!n) return;
    if (nomes.length >= MAX) return $('#av').textContent = `Cabem ${MAX} pessoas.`;
    if (nomes.some(x => x.toLowerCase() == n.toLowerCase())) return $('#av').textContent = `Já tem ${n}. Use um apelido.`;
    nomes.push(n); mem.set('nomes', nomes); som.tique(); quem(true);
  };
  $('.gente').onclick = e => { const b = e.target.closest('button'); if (b) { nomes.splice(+b.dataset.i, 1); mem.set('nomes', nomes); quem() } };
  $('.qt').onclick = e => { const b = e.target.closest('button'); if (b) { qtd = +b.dataset.q; mem.set('qtd', qtd); $('.qt').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x == b)) } };
  $('#vai').onclick = comecar;
}

const embaralha = a => { for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
function comecar() {
  let usados = mem.get('usados', []), livres = PEDIDOS.filter(p => !usados.includes(p));
  if (livres.length < qtd) { usados = []; livres = [...PEDIDOS] }   // só repete depois de gastar todos
  const pedidos = embaralha(livres).slice(0, qtd); mem.set('usados', [...usados, ...pedidos]);
  S = { nomes: [...nomes], pedidos, resp: pedidos.map(() => []), grupos: pedidos.map(() => null), bloco: 0, vez: 0, r: 0, tela: 'passa' };
  som.ok(); passa();
}

function passa() {
  S.tela = 'passa'; salvar(); const p = daVez(), n = esc(S.nomes[p]);
  const falta = doBloco().filter(q => S.resp[q][p] == null).length;
  tela(`<main class="s passa"><p>${S.vez || S.bloco ? 'Passe o celular para' : 'Quem começa é'}</p>${cara(p, 'ri', 'big')}<div class="lil">${n}</div>
<p style="margin-top:14px">${falta > 1 ? `São ${falta} pedidos seguidos.` : 'Falta 1 pedido.'} Em cada um, você tem 5 segundos para começar a escrever e mais 5 para terminar.</p>
<div class="fim"><p style="margin:auto">Os outros não podem espiar.</p><button class="b" id="vai">Valendo!</button></div></main>`, COR[p]);
  $('#vai').onclick = responde;
}

let trava = 0;
function responde() {
  const p = daVez(), fila = doBloco().filter(q => S.resp[q][p] == null), total = doBloco().length;
  tela(`<div id="gasta"></div><main class="s resp"><div class="l"><span>${esc(S.nomes[p])}</span><span id="ct"></span></div><h2 id="pd" aria-live="assertive">Prepara…</h2>
<input id="r" maxlength="40" aria-label="Sua resposta" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next"><button class="b" id="ok">Enviar</button></main>`, COR[p]);
  const inp = $('#r'), pd = $('#pd'), barra = $('#gasta'), main = $('.resp');
  let q = -1, t0 = 0, fase = 0, aberto = false, seg = 9;
  inp.focus();                                  // dentro do toque, para o teclado abrir no iPhone
  const proximo = () => {
    if (!fila.length) { S.vez++; S.vez < S.nomes.length ? passa() : junta(); return }
    q = fila.shift(); inp.value = ''; pd.textContent = S.pedidos[q]; $('#ct').textContent = `${total - fila.length} de ${total}`;
    fase = 0; seg = 9; t0 = performance.now(); aberto = true; inp.focus(); raf = requestAnimationFrame(roda);
  };
  const fecha = acabou => {
    if (!aberto) return; aberto = false; cancelAnimationFrame(raf); main.classList.remove('urg');
    const v = inp.value.trim(); S.resp[q][p] = v; salvar();
    barra.style.transform = 'scaleX(0)'; pd.textContent = v ? (acabou ? 'Tempo! Valeu o que deu' : 'Foi!') : 'Travou!';
    acabou ? som.tempo() : som.ok(); if (acabou) try { navigator.vibrate?.(120) } catch {}
    trava = setTimeout(proximo, acabou ? 900 : 450);      // pausa: letra atrasada não cai no pedido seguinte
  };
  const roda = t => {
    const f = Math.max(0, 1 - (t - t0) / T); barra.style.transform = `scaleX(${f})`;
    const s = Math.ceil(f * 5); if (s < seg) { seg = s; if (s <= 3 && s) som.tique() }
    main.classList.toggle('urg', f < .3);
    f <= 0 ? fecha(true) : raf = requestAnimationFrame(roda);
  };
  inp.oninput = () => {
    if (!aberto) return;
    if (!fase && inp.value.trim()) { fase = 1; seg = 9; t0 = performance.now() }
  };
  const envia = () => { if (aberto && inp.value.trim()) fecha(false); else inp.focus() };
  inp.onkeydown = e => { if (e.key == 'Enter') { e.preventDefault(); envia() } };
  $('#ok').onpointerdown = e => e.preventDefault();       // não fecha o teclado
  $('#ok').onclick = envia;
  trava = setTimeout(proximo, 1100);
}

function junta() {
  S.tela = 'junta'; salvar();
  tela(`<main class="s passa"><div class="gente" style="width:100%;margin:5vh 0 30px">${S.nomes.map((n, i) => `<div>${cara(i, 'oh')}</div>`).join('')}</div>
<h2 style="font-size:clamp(40px,12vw,64px)">Celular no meio</h2><p style="margin-top:14px">Todo mundo respondeu. Agora é hora de ver quem foi óbvio.</p>
<div class="fim"><button class="b" id="vai">Mostrar as respostas</button></div></main>`);
  $('#vai').onclick = () => { S.r = doBloco()[0]; revela() };
}

function revela(anima = true, sel = null) {
  S.tela = 'revela'; const q = S.r;
  const g = S.grupos[q] ??= agrupar(S.nomes.map((_, p) => S.resp[q][p])); salvar();
  const mudos = S.nomes.filter((_, p) => !g.some(x => x.includes(p))), max = g[0]?.length || 0;
  const n = g.length, passo = Math.min(.55, 2.6 / Math.max(n, 1)), bl = doBloco();
  const y = scrollY;
  tela(`<main class="s rev"><p style="font-weight:700">Pedido ${bl.indexOf(q) + 1} de ${bl.length}</p><h2>${esc(S.pedidos[q])}</h2>
<div class="gr ${anima ? 'an' : ''}">${g.map((x, i) => {
    const so = x.length < 2;
    return `<button data-i="${i}" class="${so ? 'so' + (/\S{10}/.test(rotulo(q, x)) ? ' w' : '') : x.length == max ? 'm top' : 'm'} ${sel === i ? 'sel' : ''}" aria-pressed="${sel === i}" style="animation-delay:${(n - 1 - i) * passo + .2}s"><span class="lil">${esc(rotulo(q, x))}</span>
<span class="ln"><span class="fs">${x.map(p => `<span>${cara(p, so ? 'nao' : 'ri')}${esc(S.nomes[p])}</span>`).join('')}</span>${so ? '<span class="gen">Genial</span>' : `<span class="pt">+${x.length}</span>`}</span></button>`
  }).join('')}</div>
${mudos.length ? `<p class="mudo">${esc(lista(mudos))} ${mudos.length > 1 ? 'travaram' : 'travou'}.</p>` : ''}
<div class="dica" role="status">${dica(g, sel, q)}</div></main>
<div class="pe"><button class="b" id="vai">${q == bl.at(-1) ? 'Ver o placar' : 'Próximo pedido'}</button></div>`);
  if (!anima) scrollTo(0, y);
  if (anima) g.forEach((x, i) => { const t = (n - 1 - i) * passo + .2; x.length < 2 ? som.so(t) : som.junto(x.length, t) });
  $('.gr').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i;
    if (sel === null) return revela(false, i);
    if (sel === i) return revela(false);
    g[sel].push(...g[i]); g.splice(i, 1); ordenar(g); som.junto(3, 0); revela(false);
  };
  if ($('#sep')) $('#sep').onclick = () => { const x = g.splice(sel, 1)[0]; x.forEach(p => g.push([p])); ordenar(g); revela(false) };
  $('#vai').onclick = () => { som.tique(); if (q == bl.at(-1)) (q == S.pedidos.length - 1 ? fim : placar)(); else { S.r++; revela() } };
}
function dica(g, sel, q) {
  if (!g.length) return 'Ninguém escreveu nada. Isso é que é pensar igual.';
  if (sel === null) return g.length > 1 ? 'Duas respostas querem dizer a mesma coisa? Toque em uma e depois na outra para juntar.' : '';
  return `${g.length > 1 ? `Agora toque na resposta igual a “${esc(rotulo(q, g[sel]))}”.` : ''} ${g[sel].length > 1 ? '<button class="lk" id="sep">Separar este grupo</button>' : ''}`;
}

function tabela() {
  const r = S.nomes.map((n, p) => ({ n, p, s: pontos(p) })).sort((a, b) => b.s - a.s), m = Math.max(1, r[0].s);
  return { r, html: `<ol class="pl">${r.map(x => `<li>${cara(x.p, x.s ? 'ri' : 'nao')}<div><div class="n">${esc(x.n)}</div>${x.s ? `<div class="bar" style="width:${x.s / m * 100}%"></div>` : ''}</div><span class="pt">${x.s}</span></li>`).join('')}</ol>` };
}
function placar() {
  S.tela = 'placar'; salvar();
  tela(`<main class="s"><h2>Quem está sendo mais óbvio</h2>${tabela().html}<div class="fim"><button class="b" id="vai">Próxima rodada</button></div></main>`);
  $('#vai').onclick = () => { S.bloco++; S.vez = 0; passa() };
}

function fim() {
  S.tela = 'fim'; salvar(); som.fim();
  const { r, html } = tabela(), top = r.filter(x => x.s == r[0].s), N = S.nomes;
  const geniais = N.map((_, p) => S.grupos.map((g, q) => g.some(x => x.length == 1 && x[0] == p) ? S.resp[q][p].trim() : '').filter(Boolean));
  const mg = Math.max(...geniais.map(x => x.length)), ig = geniais.findIndex(x => x.length == mg);
  let par = null, mp = 1;
  N.forEach((_, a) => N.forEach((_, b) => { if (a < b) { const k = S.grupos.filter(g => g.some(x => x.includes(a) && x.includes(b))).length; if (k > mp) { mp = k; par = [a, b] } } }));
  const pr = [];
  if (mg) pr.push(`<li><span class="av">${cara(ig, 'nao')}</span><div><div class="lil">Cabeça mais genial</div><p>${esc(N[ig])}, com “${esc(geniais[ig].slice(0, 3).join('”, “'))}”.</p></div></li>`);
  if (par && N.length > 2) pr.push(`<li><span class="av">${par.map(p => cara(p)).join('')}</span><div><div class="lil">Mesma cabeça</div><p>${esc(N[par[0]])} e ${esc(N[par[1]])} responderam igual ${mp} vezes.</p></div></li>`);
  const v = top.map(x => esc(x.n));
  tela(`<main class="s">${r[0].s ? `<div class="ven ${top.length > 1 ? 'dois' : ''}"><div class="vs">${top.slice(0, 4).map(x => cara(x.p)).join('')}</div><div><div class="lil">${lista(v)}</div><p>${v.length > 1 ? 'Empate no topo. Ninguém aqui teve uma ideia original.' : 'Ganhou por não ter tido nenhuma ideia original.'}</p></div></div>`
    : '<h2>Ninguém pensou igual. Que gente genial. Zero para todo mundo.</h2>'}
${html}${pr.length ? `<ul class="pre">${pr.join('')}</ul>` : ''}
<div class="fim"><button class="b" id="dnv">Jogar de novo</button><button class="b cl" id="troca">Mudar quem joga</button></div></main>`);
  const larga = f => () => { mem.set('partida', null); nomes = [...N]; f() };
  $('#dnv').onclick = larga(comecar); $('#troca').onclick = larga(quem);
}

$('#sair').onclick = () => { if (S?.tela == 'fim') mem.set('partida', null); capa() };
botaoSom();
const hot = window.impro?.hot;
hot?.snapshot?.(() => ({ S }));
const inicio = d => { if (d?.S) { S = d.S; retomar() } else capa() };
hot?.ready ? hot.ready(inicio) : inicio(hot?.data);
