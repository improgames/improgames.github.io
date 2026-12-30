const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const LINK = 'https://improgames.github.io/#tijolo-por-tijolo';                 // endereço do jogo, vai na mensagem do WhatsApp
const MAX = 8, LETRAS = 130;
const mem = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('tijolo.' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('tijolo.' + k, JSON.stringify(v)) } catch {} }
};

/* ---------- os passos, do quadro de storytelling da aula ---------- */
const INI = [['Era uma vez', 'Quem é o protagonista e qual é o sonho dele?'], ['Todos os dias,', 'Como é a rotina do protagonista?'], ['Até que um dia,', 'O que quebra a rotina?']];
const FIM = [['Até que finalmente,', 'Como tudo se resolve?'], ['Desde então,', 'Como fica a nova rotina?'], ['Moral da história:', 'O que a gente aprende com isso?']];
const A = ['Por causa disso,', 'Avanço de A: algo ajuda o protagonista.'], B = ['Por causa disso,', 'Avanço de B: algo atrapalha o protagonista.'];
function passo(N, i) {           // no meio alternam A e B, e o último antes da virada é sempre B
  if (i < 3) return INI[i];
  if (i >= N - 3) return FIM[i - N + 3];
  return (N - 4 - i) % 2 ? A : B;
}
const TAM = { 2: 8, 3: 9, 4: 8, 5: 10, 6: 7, 7: 7, 8: 8 };   // tijolos por número de pessoas
const limite = N => Math.floor(N / 4);                        // quantos tortos a parede aguenta

/* ---------- a palavra que passa de um tijolo para o outro ---------- */
const COMUNS = new Set('que quem com para pra por uma umas uns dos das nos nas aos ele ela eles elas seu sua seus suas meu minha mas nao sim era ser foi sao tem tinha ter muito muita mais menos quando onde como todo toda todos todas isso isto esse essa este esta aquele aquela dele dela deles delas num numa pelo pela pelos pelas ate sem sobre entao tambem estava esta estao ficou vai ia iam sempre nunca nem depois antes assim cada so ja la ali aqui lhe seja fosse porque pois tudo nada algo alguem havia houve foram tao'.split(' '));
const limpo = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const palavras = s => s.match(/[\p{L}\d]+/gu) || [];
function usou(texto, w) {        // aceita plural, feminino e o verbo em outro tempo
  w = limpo(w); const r = w.length < 4 ? w : w.slice(0, Math.max(w.length > 4 ? 4 : 3, w.length - 3));
  return palavras(limpo(texto)).some(x => w.length < 4 ? x == w || x == w + 's' || x == w + 'es' : x.startsWith(r));
}
function opcoes(texto, recebida) {
  const v = new Set(), todas = palavras(texto).filter(x => { const k = limpo(x); return !v.has(k) && v.add(k) });
  const boas = todas.filter(x => limpo(x).length > 2 && !COMUNS.has(limpo(x)));
  const novas = boas.filter(x => !recebida || !usou(x, recebida));
  const r = novas.length ? novas : boas.length ? boas : todas;
  return r.length ? r.slice(0, 12) : [recebida];
}
const SORTE = 'padaria foguete avó gravata pinguim elevador casamento mapa dentista melancia farol orquestra chapéu submarino feira bigode pirata sorvete vizinho dragão bicicleta segredo violão fantasma faxina coroa caminhão peruca cartório cometa'.split(' ');

/* ---------- mensagem do WhatsApp: a própria história, que o jogo lê de volta ---------- */
const frase = (S, i) => passo(S.N, i)[0] + ' ' + S.tij[i].t;
function mensagem(S) {
  const n = S.tij.length, fim = n == S.N;
  return `*TIJOLO POR TIJOLO* (${n} de ${S.N})\n\n` + S.tij.map((t, i) => `🧱 ${i + 1} · ${t.n}: ${frase(S, i)}${t.torto ? ' (torto)' : ''}`).join('\n')
    + (fim ? '\n\nA história está pronta! Para ver a parede, ' : `\n\nPalavra obrigatória: *${S.tij[n - 1].w}*\n\nFalta o próximo tijolo! Para continuar, `)
    + `copie esta mensagem inteira, abra o jogo e toque em "Recebi uma história".` + (LINK ? '\n' + LINK : '');
}
function ler(txt) {              // devolve a partida ou null; se vierem várias mensagens, vale a mais adiantada
  let melhor = null;
  const partes = txt.replace(/[\u200e\u200f\u2060\ufeff]/g, '').split(/(?=tijolo por tijolo\W*\(\d+ de \d+\))/i);
  for (const p of partes) {
    const h = p.match(/^tijolo por tijolo\W*\((\d+) de (\d+)\)/i); if (!h) continue;
    const n = +h[1], N = +h[2]; if (N < 7 || N > 10 || n < 1 || n > N) continue;
    const S = { modo: 'zap', N, tempo: 45, tij: [] };
    for (const l of p.split('\n')) {
      const m = l.match(/^\W*(\d+)\s*[·.)\-]\s*([^:]{1,20}?):\s*(.+?)\s*$/u);
      if (!m || +m[1] != S.tij.length + 1 || S.tij.length >= n) continue;
      const i = S.tij.length, ini = passo(N, i)[0]; let t = m[3], torto = false;
      if (/\(torto\)$/.test(t)) { torto = true; t = t.replace(/\s*\(torto\)$/, '') }
      if (limpo(t).startsWith(limpo(ini))) t = t.slice(ini.length).trim();
      if (t) S.tij.push({ n: m[2].replace(/[*_~]/g, '').trim().slice(0, 14), t: t.slice(0, LETRAS + 5), torto });
    }
    if (S.tij.length != n) continue;
    const w = p.match(/palavra obrigat[óo]ria:\s*[*_]*([\p{L}\d]+)/iu);
    if (n < N) { if (!w) continue; S.tij[n - 1].w = w[1] }
    if (!melhor || n >= melhor.tij.length) melhor = S;
  }
  return melhor;
}

/* ---------- cabeças: a porta do Improclube, as mesmas do Seja Óbvio ---------- */
const COR = ['#ffffff', '#ffd23f', '#ff9ec4', '#7fd0ff', '#8fe3b0', '#c9b0ff', '#d3ea52', '#ffd9b0', '#4fd1c5', '#cfc8c3'];
const CABELO = ['L50 26C62 25 68 34 77 32V18Q83 13 89 18V36L95 41', 'Q56 8 63 23Q69 7 77 23Q86 9 95 34', 'L58 8L64 25L73 7L79 26L90 13L95 36', 'C56 24 62 24 65 25A11 11 0 1 1 83 27L95 36', 'C50 0 92 -3 93 15C82 13 84 27 95 36', 'Q62 5 84 21L106 30L95 37', 'V12H73V28H95V36', 'Q95 4 95 42', 'C60 38 66 6 78 12S88 34 95 32', 'L70 27Q62 6 73 6Q84 6 78 28L95 36'];
const cara = i => `<svg viewBox="4 -2 104 132" aria-hidden="true"><path d="M50 26${CABELO[i % 10]}V126H8L50 84Z" fill="${COR[i % 10]}" stroke="#262020" stroke-width="4" stroke-linejoin="round"/><path d="M8 45L50 10V84L8 126Z" fill="#262020" stroke="#262020" stroke-width="4" stroke-linejoin="round"/><circle cx="71" cy="67" r="7.5" fill="#262020"/><path d="M33 101Q60 121 83 97" fill="none" stroke="#262020" stroke-width="7" stroke-linecap="round"/></svg>`;
function rosto(nome) {           // na sala vale a ordem dos nomes; no WhatsApp, a ordem de chegada
  const l = S.modo == 'sala' ? S.nomes : [...new Set(S.tij.map(t => t.n))], i = l.indexOf(nome);
  return cara(i < 0 ? l.length : i);
}

/* ---------- som ---------- */
let ac, mudo = mem.get('mudo', false);
function liga() { ac ??= new (window.AudioContext || webkitAudioContext)(); if (ac.state == 'suspended') ac.resume(); return ac }
function nota(f, d = .12, t = 0, tipo = 'square', v = .07, f2) {
  if (mudo) return;
  try {
    liga(); const o = ac.createOscillator(), g = ac.createGain(), q = ac.currentTime + t;
    o.type = tipo; o.frequency.setValueAtTime(f, q); if (f2) o.frequency.exponentialRampToValueAtTime(f2, q + d);
    g.gain.setValueAtTime(v, q); g.gain.exponentialRampToValueAtTime(.0001, q + d); o.connect(g).connect(ac.destination); o.start(q); o.stop(q + d);
  } catch {}
}
function poeira(t, d, v, f = 700) {
  if (mudo) return;
  try {
    liga(); const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2;
    const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; l.type = 'lowpass'; l.frequency.value = f; g.gain.value = v; s.connect(l).connect(g).connect(ac.destination); s.start(ac.currentTime + t);
  } catch {}
}
const som = {
  tique: () => nota(900, .05), ok: () => { nota(520, .08); nota(780, .12, .07) }, tempo: () => nota(140, .3, 0, 'sawtooth'),
  tijolo: (t = .48) => { nota(150, .16, t, 'sine', .45, 55); poeira(t, .12, .5, 1100) },
  range: () => { for (let i = 0; i < 7; i++) nota(90 + i * 9, .12, i * .2, 'sawtooth', .04, 70) },
  desaba: () => { poeira(0, 1.6, 1, 500); for (let i = 0; i < 12; i++) { nota(170 - i * 6, .16, i * .09, 'sine', .35, 50); poeira(i * .09, .1, .5, 1200) } },
  fim: () => [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => nota(330 * 2 ** (s / 12), .2, i * .11))
};
function botaoSom() {
  $('#som').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500l5 4v-13l-5 4z" fill="currentColor"/>${mudo ? '<path d="M16.500 9.500l5 5m0-5l-5 5"/>' : '<path d="M16 9a4.500 4.500 0 0 1 0 6M18.500 6a8.500 8.500 0 0 1 0 12"/>'}</svg>`;
  $('#som').setAttribute('aria-label', mudo ? 'Ligar o som' : 'Desligar o som');
}
$('#som').onclick = () => { mudo = !mudo; mem.set('mudo', mudo); botaoSom(); som.ok() };

/* ---------- estado ---------- */
let S = null, raf = 0, rel = 0, baixar = null;
let cfg = { nomes: ['', '', ''], tempo: 45, eu: '', N: 8, ...mem.get('cfg', {}) };
const guarda = () => { mem.set('cfg', cfg) }, salvar = () => mem.set('partida', S);
const tortos = () => S.tij.filter(t => t.torto).length;
const exigida = () => S.tij.length ? S.tij.at(-1).w : S.palavra;
const daVez = (i = S.tij.length) => S.modo == 'sala' ? S.nomes[i % S.nomes.length] : S.tij[i]?.n || cfg.eu;
function tela(html, jogo = true) {
  cancelAnimationFrame(raf); clearInterval(rel); $('#sair').hidden = !jogo; app.innerHTML = html; scrollTo(0, 0);
}
const fila = (dentro, torto, i = 0, cls = '') => `<div class="fi"><i class="st"></i><div class="tj ${torto ? 'torto' : ''} ${cls}" style="--r:${i % 2 ? 2.2 : -2.4}deg">${dentro}</div><i class="st"></i></div>`;
const tijolo = (i, cls) => fila(`<b>${passo(S.N, i)[0]}</b> ${esc(S.tij[i].t)}`, S.tij[i].torto, i, cls);
const parede = (n, cai) => { let h = ''; for (let i = n - 1; i >= 0; i--) h += tijolo(i, cai && i == n - 1 ? 'cai' : ''); return h };
const historia = () => S.tij.map((t, i) => `<li><b>${passo(S.N, i)[0]}</b> ${esc(t.t)}</li>`).join('');
const estado = () => { const t = tortos(), l = limite(S.N); return t > l ? 'A parede tem tijolo torto demais e vai cair no final.' : `Tijolos tortos: ${t}. Com ${l + 1}, a parede cai no final.` };

function capa() {
  S = null; const aberta = mem.get('partida', null);
  tela(`<main class="capa"><div class="topo"><svg viewBox="1630 930 924 1250" aria-hidden="true" style="--p:#fff"><use href="#porta"/></svg></div>
<h1 class="muro" aria-label="Tijolo por Tijolo">${fila('TIJOLO', 0, 0, 'cai')}${fila('POR', 1, 0, 'cai')}${fila('TIJOLO', 0, 0, 'cai')}</h1>
<div class="baixo"><p>Cada pessoa coloca um pedaço da história. Quem não usa a palavra que recebeu deixa a parede torta.</p>
<div class="bts">${aberta ? '<button class="b cl" id="cont">Continuar a partida</button>' : ''}<button class="b" id="sala">Jogar com alguém</button><button class="b" id="zap">Jogar pelo WhatsApp</button><button class="b cl" id="rec">Recebi uma história</button><div class="breve"><span>Multiplayer</span><span>Em breve</span></div></div></div></main>`, false);
  const olho = [[-30, -40], [-60, 60], [30, 0], [0, 0]]; let k = 0;
  rel = setInterval(() => { const [x, y] = olho[k++ % 4]; document.documentElement.style.setProperty('--o', `translate(${x}px,${y}px)`) }, 1700);
  $('#sala').onclick = () => { som.ok(); montaSala() }; $('#zap').onclick = () => { som.ok(); montaZap() }; $('#rec').onclick = () => { som.ok(); recebe() };
  if (aberta) $('#cont').onclick = () => { S = aberta; retomar() };
}

/* ---------- começar ---------- */
const campoPalavra = `<label for="pl">Uma palavra para começar</label><p>Peçam para alguém gritar uma. O primeiro tijolo tem que usar.</p><div class="ln" style="margin-top:8px"><input class="cp" id="pl" maxlength="16" autocomplete="off" autocapitalize="none"><button class="b" id="dado" type="button">Sortear</button></div>`;
const tempos = () => `<p class="lb">Tempo para escrever</p><div class="op">${[[30, '30 s'], [45, '45 s'], [0, 'Sem tempo']].map(([v, r]) => `<button type="button" data-t="${v}" aria-pressed="${v == cfg.tempo}">${r}</button>`).join('')}</div>`;
function ligaCampos() {
  $('#dado').onclick = () => { let w; do w = SORTE[Math.random() * SORTE.length | 0]; while (w == $('#pl').value); $('#pl').value = w; som.tique() };
  $$('[data-t]').forEach(b => b.onclick = () => { cfg.tempo = +b.dataset.t; guarda(); $$('[data-t]').forEach(x => x.setAttribute('aria-pressed', x == b)); som.tique() });
}
const lePalavra = () => palavras($('#pl').value).sort((a, b) => b.length - a.length)[0] || '';

function montaSala() {
  tela(`<form class="s"><h2>Quem vai jogar?</h2><p>De 2 a ${MAX} pessoas, um celular só. A ordem aqui é a ordem da roda.</p><div id="ns" style="display:grid;gap:8px;margin-top:14px"></div>
<button class="b cl" id="mais" type="button" style="margin-top:8px;min-height:50px;font-size:19px">Mais uma pessoa</button>${campoPalavra}${tempos()}<p class="av" role="status" id="av"></p><div class="fim" style="padding-top:8px"><button class="b">Começar</button></div></form>`);
  const campos = foco => {
    $('#ns').innerHTML = cfg.nomes.map((n, i) => `<input class="cp" id="n${i}" data-i="${i}" maxlength="14" value="${esc(n)}" placeholder="Pessoa ${i + 1}" aria-label="Pessoa ${i + 1}" autocomplete="off" autocapitalize="words">`).join('');
    $$('[data-i]').forEach(e => e.oninput = () => { cfg.nomes[e.dataset.i] = e.value; guarda() });
    $('#mais').hidden = cfg.nomes.length >= MAX; if (foco) $('#n' + (cfg.nomes.length - 1)).focus();
  };
  campos(); ligaCampos(); $('#mais').onclick = () => { cfg.nomes.push(''); campos(true) };
  $('form').onsubmit = e => {
    e.preventDefault(); const l = cfg.nomes.map(n => n.replace(/[:*\s]+/g, ' ').trim()).filter(Boolean), p = lePalavra();
    if (l.length < 2) return $('#av').textContent = 'Escreva pelo menos dois nomes.';
    if (new Set(l.map(limpo)).size < l.length) return $('#av').textContent = 'Tem dois nomes iguais. Use um apelido.';
    if (!p) return $('#av').textContent = 'Falta a palavra para começar.';
    cfg.nomes = l; guarda(); S = { modo: 'sala', nomes: l, N: TAM[l.length], tempo: cfg.tempo, palavra: p, tij: [] }; som.ok(); vez();
  };
}
const campoEu = () => `<label for="eu">Seu nome</label><input class="cp" id="eu" maxlength="14" value="${esc(cfg.eu)}" autocomplete="off" autocapitalize="words">`;
function leEu() { const n = $('#eu').value.replace(/[:*\s]+/g, ' ').trim(); if (n) { cfg.eu = n; guarda() } return n }
function montaZap() {
  tela(`<form class="s"><h2>Pelo WhatsApp</h2><p>Você coloca o primeiro tijolo e manda a história para outra pessoa continuar.</p>${campoEu()}${campoPalavra}
<p class="lb">Tamanho da história</p><div class="op">${[7, 8, 10].map(v => `<button type="button" data-n="${v}" aria-pressed="${v == cfg.N}">${v} tijolos</button>`).join('')}</div>${tempos()}<p class="av" role="status" id="av"></p><div class="fim" style="padding-top:8px"><button class="b">Começar</button></div></form>`);
  ligaCampos();
  $$('[data-n]').forEach(b => b.onclick = () => { cfg.N = +b.dataset.n; guarda(); $$('[data-n]').forEach(x => x.setAttribute('aria-pressed', x == b)); som.tique() });
  $('form').onsubmit = e => {
    e.preventDefault(); const n = leEu(), p = lePalavra();
    if (!n || !p) return $('#av').textContent = n ? 'Falta a palavra para começar.' : 'Falta o seu nome.';
    S = { modo: 'zap', N: cfg.N, tempo: cfg.tempo, palavra: p, tij: [] }; som.ok(); vez();
  };
}
function recebe() {
  tela(`<form class="s"><h2>Recebi uma história</h2><p>Copie a mensagem inteira no WhatsApp e cole aqui.</p><textarea class="cp" id="col" style="height:190px;font-size:16px;margin-top:14px;resize:none" aria-label="Mensagem recebida" placeholder="Cole a mensagem"></textarea>${campoEu()}<p class="av" role="status" id="av"></p><div class="fim" style="padding-top:8px"><button class="b">Abrir a história</button></div></form>`);
  $('form').onsubmit = e => {
    e.preventDefault(); const r = ler($('#col').value);
    if (!r) return $('#av').textContent = 'Não achei a história aí. Copie a mensagem inteira, do título até a palavra obrigatória.';
    if (r.tij.length == r.N) { S = r; S.k = 0; som.ok(); return leitura() }
    if (!leEu()) return $('#av').textContent = 'Falta o seu nome.';
    S = r; S.tempo = cfg.tempo; som.ok(); vez();
  };
}

/* ---------- a vez de alguém ---------- */
function vez() {
  S.tela = 'vez'; S.ate = 0; S.rasc = ''; salvar();
  const i = S.tij.length, [ini] = passo(S.N, i), n = daVez();
  tela(`<main class="s"><div class="quem">${rosto(n)}<div><p>${S.modo == 'sala' ? 'Passe o celular para' : 'Agora é a sua vez,'}</p><div class="lil">${esc(n)}</div></div></div>
${i ? `<ol class="papel">${historia()}</ol>` : ''}
<div class="prox"><p>Tijolo ${i + 1} de ${S.N}</p><div class="lil">${ini.replace(/[,:]$/, '')}…</div><p>Você vai ter que usar a palavra</p><div><span class="pal">${esc(exigida())}</span></div></div>
<p class="est">${estado()}</p>
<div class="fim"><button class="b" id="vai">${S.tempo ? `Já li. Valendo ${S.tempo} segundos!` : 'Já li. Escrever'}</button></div></main>`);
  $('#vai').onclick = () => { S.ate = S.tempo ? Date.now() + S.tempo * 1000 : 0; som.ok(); escreve() };
}

function escreve() {
  S.tela = 'escreve'; salvar();
  const i = S.tij.length, [ini, dica] = passo(S.N, i), w = exigida();
  tela(`<form class="s esc">${S.tempo ? '<div class="rel"><i></i></div>' : ''}<h2>${ini}</h2><p class="di">${dica}</p>
<textarea class="cp" id="tx" maxlength="${LETRAS}" enterkeyhint="done" autocapitalize="none" aria-label="${ini} continue a história">${esc(S.rasc || '')}</textarea>
<div class="usa"><span>Use a palavra</span><span class="pal" id="w">${esc(w)}</span></div><button class="b" id="vai">Colocar o tijolo</button><p class="av" role="status" id="av"></p></form>`);
  const tx = $('#tx'); let fora = false, ult = 9;
  const ve = () => {
    S.rasc = tx.value; const ok = usou(tx.value, w); $('#w').classList.toggle('ok', ok);
    $('#vai').disabled = !/[\p{L}\d]/u.test(tx.value); $('#vai').textContent = ok && !fora ? 'Colocar o tijolo' : 'Colocar torto mesmo';
  };
  tx.oninput = () => { if (tx.value.includes('\n')) tx.value = tx.value.replace(/\n/g, ' '); ve(); salvar() };
  tx.onkeydown = e => { if (e.key == 'Enter' && !e.isComposing) { e.preventDefault(); if (usou(tx.value, w) || fora) poe(); else $('#av').textContent = `Falta usar “${w}”. Se não der, toque no botão.` } };
  const poe = () => {
    let t = tx.value.trim().replace(/\s+/g, ' '); if (!/[\p{L}\d]/u.test(t)) return;
    if (!/[.!?…]$/.test(t)) t += '.';
    S.tij.push({ n: daVez(), t, torto: fora || !usou(t, w) }); tx.blur(); assenta();
  };
  $('form').onsubmit = e => { e.preventDefault(); poe() };
  const acaba = toca => { fora = true; $('.esc').classList.add('acabou'); $('#av').textContent = 'O tempo acabou e este tijolo vai torto. Termine a frase.'; if (toca) som.tempo(); ve() };
  const anda = () => {
    const r = S.ate - Date.now(), f = $('.rel i'); if (!f) return;
    f.style.transform = `scaleX(${Math.max(0, r / S.tempo / 1000)})`;
    const s = Math.ceil(r / 1000); if (s <= 5 && s > 0 && s != ult) { ult = s; som.tique() }
    if (r <= 0) return acaba(true); raf = requestAnimationFrame(anda);
  };
  ve(); tx.focus(); tx.setSelectionRange(tx.value.length, tx.value.length); if (S.tempo) anda();
}

function assenta() {
  const n = S.tij.length, t = S.tij[n - 1], ultimo = n == S.N;
  S.tela = 'assenta'; S.rasc = ''; salvar(); som.tijolo();
  const receb = n > 1 ? S.tij[n - 2].w : S.palavra;
  tela(`<main class="as"><div class="muro bate">${parede(n, true)}</div><div class="em">${ultimo
    ? `<h2>A parede está pronta. ${S.modo == 'sala' ? 'Chame todo mundo para a leitura.' : 'Hora de ler a história.'}</h2><div class="fim"><button class="b" id="vai">Ler a história</button></div>`
    : `<h2>${S.modo == 'sala' ? `Que palavra você passa para ${esc(daVez(n))}?` : 'Que palavra a próxima pessoa vai ter que usar?'}</h2><div class="chs">${opcoes(t.t, receb).map(w => `<button class="pal" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>`}<p class="est">${t.torto ? 'Este ficou torto. ' : ''}${ultimo ? '' : estado()}</p></div></main>`);
  if (ultimo) $('#vai').onclick = () => { S.k = 0; som.ok(); leitura() };
  $$('[data-w]').forEach(b => b.onclick = () => { t.w = limpo(b.dataset.w) == b.dataset.w ? b.dataset.w : b.dataset.w.toLowerCase(); som.ok(); S.modo == 'sala' ? vez() : envia() });
}

/* ---------- mandar ---------- */
function botoesZap(txt) { return `<a class="b" id="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">Mandar no WhatsApp</a><button class="b cl" id="cop">Copiar a mensagem</button>` }
function ligaCopia(txt) {
  $('#cop').onclick = async () => {
    try { await navigator.clipboard.writeText(txt); $('#cop').textContent = 'Copiada' }
    catch { const t = $('#bruto'); t.hidden = false; t.focus(); t.select(); $('#cop').textContent = 'Copie o texto selecionado' }
  };
}
const bruto = txt => `<textarea class="cp" id="bruto" readonly hidden aria-label="Mensagem" style="height:150px;font-size:16px;resize:none">${esc(txt)}</textarea>`;
function envia() {
  S.tela = 'envia'; salvar(); const m = mensagem(S), n = S.tij.length;
  tela(`<main class="s"><h2>Mande para a próxima pessoa</h2><p style="margin:8px 0 14px">${n < S.N - 1 ? `Faltam ${S.N - n} tijolos.` : 'Falta só a moral da história.'} Quem receber copia a mensagem, abre o jogo e toca em “Recebi uma história”.</p>
<ol class="papel">${historia()}</ol><div class="prox"><p>A próxima pessoa vai ter que usar</p><div><span class="pal">${esc(S.tij[n - 1].w)}</span></div></div><div class="fim">${botoesZap(m)}${bruto(m)}</div></main>`);
  ligaCopia(m);
}

/* ---------- leitura e final ---------- */
function leitura(cai = true) {
  S.tela = 'leitura'; salvar(); const k = S.k, n = S.tij[k].n, ult = k == S.N - 1; if (cai) som.tijolo();
  tela(`<main class="le"><div class="muro ${cai ? 'bate' : ''}">${parede(k + 1, cai)}</div><div class="em"><div><div class="ql">${rosto(n)}<div><p>${S.modo == 'sala' ? 'Leia em voz alta' : 'Tijolo de'}</p><div class="lil">${esc(n)}</div></div></div><button class="b" id="vai">${ult ? 'Ver se a parede aguenta' : 'Próximo tijolo'}</button></div></div></main>`);
  $('#vai').onclick = () => { if (ult) return prova(); S.k++; leitura() };
}
function prova() {
  const m = $('.le .muro'), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, caiu = tortos() > limite(S.N);
  $('.le .em>div').innerHTML = '<div class="lil" style="font-size:30px;text-align:center;padding:26px 0" role="status">Será que aguenta?</div>';
  m.classList.remove('bate'); m.classList.add('treme'); som.range();
  const P = S; setTimeout(() => {
    if (S !== P || !m.isConnected) return; m.classList.remove('treme');
    if (caiu) { som.desaba(); if (!calmo) derruba(m) } else som.fim();
    setTimeout(() => {
      if (S !== P || !m.isConnected) return;
      $('.le .em>div').innerHTML = `<div class="lil" style="font-size:clamp(38px,11vw,54px)" role="status">${caiu ? 'Desabou!' : 'Ficou em pé!'}</div><p>${caiu ? `Com ${tortos()} tijolos tortos, não tinha como. Mas a história sobreviveu.` : tortos() ? `Mesmo com ${tortos() == 1 ? 'um tijolo torto' : tortos() + ' tijolos tortos'}.` : 'Nenhum tijolo torto.'}</p><button class="b" id="vai">Dar um título</button>`;
      $('#vai').onclick = () => { som.ok(); final() };
    }, caiu && !calmo ? 1100 : 300);
  }, calmo ? 300 : 1500);
}
function derruba(m) {
  const R = m.getBoundingClientRect(), chao = R.bottom;
  $$('.le .fi').forEach(f => f.style.background = 'none');
  $$('.le .tj,.le .st').forEach(e => {
    const r = e.getBoundingClientRect(); if (r.top > chao + 40) return;
    e.style.boxShadow = '0 0 0 5px #262020'; e.style.zIndex = 3;
    const y = Math.max(0, chao - 24 - Math.random() * 90 - r.bottom), x = (Math.random() - .5) * innerWidth * .5, g = (Math.random() - .5) * 90, a = e.classList.contains('torto') ? 0 : Math.random() * 260;
    e.animate([{ transform: getComputedStyle(e).transform }, { transform: `translate(${x * .8}px,${y}px) rotate(${g * .8}deg)`, easing: 'ease-out', offset: .62 }, { transform: `translate(${x * .92}px,${y - 26}px) rotate(${g * .95}deg)`, easing: 'ease-in', offset: .78 }, { transform: `translate(${x}px,${y}px) rotate(${g}deg)` }], { duration: 900, delay: a, easing: 'cubic-bezier(.5,0,1,.7)', fill: 'forwards' });
  });
}

function final() {
  S.tela = 'final'; salvar(); const caiu = tortos() > limite(S.N);
  tela(`<main class="s"><h2>Qual é o título?</h2><input class="cp" id="ti" maxlength="40" value="${esc(S.titulo || '')}" aria-label="Título da história" autocomplete="off" style="margin-top:12px">
<ol class="folha">${S.tij.map((t, i) => `<li><b>${passo(S.N, i)[0]}</b> ${esc(t.t)} <small>${esc(t.n)}${t.torto ? ', torto' : ''}</small></li>`).join('')}</ol>
<p class="lb">Imagem para mandar no grupo</p><img class="arte" id="im" alt="A história escrita nos tijolos da parede"><p class="nota">Segure a imagem para salvar ou compartilhar.</p>
<div class="fim"><button class="b" id="bx" hidden>Salvar a imagem</button><div id="zz" style="display:grid;gap:10px"></div><button class="b" id="dnv">Outra história</button></div></main>`);
  let esp; const refaz = () => {
    const m = (S.titulo ? `*${S.titulo}*\n` : '') + mensagem(S); $('#zz').innerHTML = botoesZap(m).replace('class="b"', 'class="b cl"').replace('Mandar no WhatsApp', 'Mandar o texto no WhatsApp') + bruto(m); ligaCopia(m);
    imagem(caiu).then(u => { if ($('#im')) $('#im').src = u });
  };
  $('#ti').oninput = e => { S.titulo = e.target.value.trim(); salvar(); clearTimeout(esp); esp = setTimeout(() => $('#im') && refaz(), 350) };
  refaz(); if (baixar) $('#bx').hidden = false;
  $('#bx').onclick = async () => { try { const b = new Blob([Uint8Array.from(atob($('#im').src.split(',')[1]), c => c.charCodeAt(0))], { type: 'image/png' }); await baixar.save({ filename: 'tijolo-por-tijolo.png', data: b }) } catch {} };
  $('#dnv').onclick = () => { const sala = S.modo == 'sala'; mem.set('partida', null); S = null; sala ? montaSala() : montaZap() };
}
async function imagem(caiu) {
  const P = S; try { await Promise.all([document.fonts.load('60px "Lilita One"'), document.fonts.load('700 38px Figtree')]) } catch {}
  const W = 1080, L = 860, c = document.createElement('canvas'), x = c.getContext('2d'), PT = '#262020';
  const quebra = (t, fonte, larg) => { x.font = fonte; const o = []; let l = ''; for (let p of t.split(' ')) { while (x.measureText(p).width > larg) { let j = p.length; while (x.measureText(p.slice(0, j)).width > larg) j--; if (l) { o.push(l); l = '' } o.push(p.slice(0, j)); p = p.slice(j) } const n = l ? l + ' ' + p : p; if (x.measureText(n).width > larg) { o.push(l); l = p } else l = n } if (l) o.push(l); return o };
  const ti = quebra(P.titulo || 'Tijolo por Tijolo', '92px "Lilita One"', 960);
  const tj = P.tij.map((t, i) => ({ t, ini: passo(P.N, i)[0], l: quebra(passo(P.N, i)[0] + ' ' + t.t, '700 38px Figtree', L - 76) }));
  let y = 90 + ti.length * 94; const topo = y; tj.forEach(b => { b.h = b.l.length * 49 + 86; y += b.h + 10 });
  c.width = W; c.height = y + 120;
  x.fillStyle = '#f26f26'; x.fillRect(0, 0, W, c.height); x.fillStyle = PT; x.textBaseline = 'top'; x.font = '92px "Lilita One"'; ti.forEach((l, i) => x.fillText(l, 60, 56 + i * 94));
  x.fillRect(0, topo - 10, W, y - topo + 10);
  const bloco = (a, b, w, h, cor) => { x.fillStyle = cor; x.fillRect(a, b, w, h); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(a, b, w, 9); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(a, b + h - 11, w, 11) };
  let q = topo; const pos = tj.map((b, i) => { const o = { b, i, y: q, a: i % 2 ? 165 : 55 }; q += b.h + 10; return o });
  pos.forEach(({ b, y, a }) => { bloco(0, y, a - 10, b.h, '#97300b'); bloco(a + L + 10, y, W - a - L - 10, b.h, '#97300b') });
  pos.sort((m, n) => m.b.t.torto - n.b.t.torto).forEach(({ b, i, y, a }) => {
    x.save(); x.translate(a + L / 2, y + b.h / 2); if (b.t.torto) { x.rotate((i % 2 ? 1.7 : -1.8) * Math.PI / 180); x.fillStyle = PT; x.fillRect(-L / 2 - 10, -b.h / 2 - 10, L + 20, b.h + 20) }
    x.translate(-L / 2, -b.h / 2); bloco(0, 0, L, b.h, b.t.torto ? '#c2481c' : '#a8370f');
    x.font = '700 38px Figtree'; let falta = b.ini.length;
    b.l.forEach((l, j) => { const am = l.slice(0, Math.max(0, falta)); x.fillStyle = '#ffd23f'; x.fillText(am, 38, 24 + j * 49); x.fillStyle = '#fff'; x.fillText(l.slice(am.length), 38 + x.measureText(am).width, 24 + j * 49); falta -= l.length + 1 });
    x.font = '700 26px Figtree'; x.fillStyle = '#fff'; x.fillText(b.t.n, 38, b.h - 48); x.restore();
  });
  x.fillStyle = PT; x.font = '40px "Lilita One"'; x.fillText(caiu ? 'A parede desabou' : 'A parede ficou em pé', 60, y + 40); x.textAlign = 'right'; x.fillText(P.titulo ? 'Tijolo por Tijolo' : 'Improjogos', W - 60, y + 40);
  return c.toDataURL('image/png');
}

/* ---------- início ---------- */
const retomar = () => ({ vez, escreve, assenta, envia, leitura: () => leitura(false), final }[S.tela] || vez)();
$('#sair').onclick = () => { if (S?.tela == 'final') mem.set('partida', null); capa() };
botaoSom();
window.impro?.use?.('downloads').then(d => { baixar = d; if (d && $('#bx')) $('#bx').hidden = false }).catch(() => {});
const hot = window.impro?.hot;
hot?.snapshot?.(() => ({ S }));
const inicio = d => { if (d?.S) { S = d.S; retomar() } else capa() };
hot?.ready ? hot.ready(inicio) : inicio(hot?.data);
