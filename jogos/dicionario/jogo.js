{
const $ = s => document.querySelector(s), tela = $('#tela'), livro = $('#livro');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const sorteia = l => l[Math.floor(Math.random() * l.length)];
const embaralha = l => { l = [...l]; for (let i = l.length; i > 1;) { const j = Math.floor(Math.random() * i--); [l[i], l[j]] = [l[j], l[i]] } return l };
const guarda = (k, v) => { try { localStorage.setItem('dicionario.' + k, JSON.stringify(v)); return true } catch { return false } };
const le = (k, p) => { try { return JSON.parse(localStorage.getItem('dicionario.' + k)) ?? p } catch { return p } };

// ---- ajustes do jogo ----
const ESPERA = [4, 12];          // segundos até interromper, contados da primeira palavra da resposta
const INTERRUPCOES = [5, 7];     // quantas por partida, sorteado para não dar para prever o fim
const entre = ([a, b]) => a + Math.random() * (b - a);

let P = null, vez = 0, historico = le('historico', []), som = le('som', true), C = null;
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

// altura certa com o teclado do celular aberto
const vv = window.visualViewport, mede = () => { document.documentElement.style.setProperty('--h', (vv ? vv.height : innerHeight) + 'px'); livro.style.top = (vv?.offsetTop || 0) + 'px' };
vv?.addEventListener('resize', mede); vv?.addEventListener('scroll', mede); addEventListener('resize', mede); mede();

$('#abc').innerHTML = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => `<i>${l}</i>`).join('');
const letra = w => document.querySelectorAll('#abc i').forEach(i => i.classList.toggle('on', !!w && i.textContent == semAcento(w)[0].toUpperCase()));
function pinta(rosa, jogando) { livro.classList.toggle('rosa', rosa); $('#sair').hidden = !jogando; tela.scrollTop = 0 }
function desenhaSom() { const b = $('#som'); b.setAttribute('aria-label', som ? 'Desligar a voz do jogo' : 'Ligar a voz do jogo'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/>${som ? '<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>` }
$('#som').onclick = () => { som = !som; guarda('som', som); if (!som) Voz.cala(); desenhaSom() }; desenhaSom();
const diz = t => som ? Voz.fala(t) : Promise.resolve();

// ---- capa ----
function capa() {
  vez++; P = C = null; Escuta.desliga(); Voz.cala(); pinta(true, false); letra('');
  const fala = Escuta.qual() || TOQUE || IOS;
  tela.innerHTML = `<div class="capa"><h1>Jogo do<br>Dicionário</h1>
<div class="tiras" aria-hidden="true"><p><b>chapéu</b> cobre a <mark>cabeça</mark></p><p><b>cabeça</b> guarda <mark>ideias</mark></p><p><b>ideia</b> é uma <mark>lâmpada</mark></p></div>
<p>Explique a palavra. O jogo te interrompe e pergunta sobre outra que você acabou de usar. No fim, lembre qual foi a primeira.</p>
<div class="bts">${fala ? '<button class="bt" id="falar">Jogar sozinho, falando</button>' : ''}<button class="bt ${fala ? 'cl' : ''}" id="escrever">Jogar sozinho${fala ? ', escrevendo' : ''}</button>${historico.length ? '<button class="lk" id="hist">Histórico</button>' : ''}</div></div>`;
  if (fala) $('#falar').onclick = () => Escuta.qual() ? comeca('voz') : le('viuTeclado2', 0) ? comeca('teclado') : ensina();
  $('#escrever').onclick = () => comeca('escrita');
  if (historico.length) $('#hist').onclick = () => lista();
}
document.addEventListener('escuta', () => { if (!P && !C && $('#escrever')) capa() });

// celular sem ditado direto: usa o microfone que já existe no teclado
function ensina() {
  pinta(true, true);
  tela.innerHTML = `<div class="col"><h2>Use o microfone do teclado</h2>
<svg class="tec" viewBox="0 0 280 170" aria-hidden="true"><rect x="3" y="3" width="274" height="164" rx="16" fill="#fff"/>${[0, 1, 2].map(r => [...Array(10 - r)].map((_, i) => `<rect x="${17 + r * 12 + i * 25}" y="${18 + r * 32}" width="19" height="24" rx="4" stroke-width="2"/>`).join('')).join('')}<rect x="66" y="116" width="140" height="30" rx="6" stroke-width="2"/><circle cx="240" cy="131" r="23" fill="#f26f26"/><g transform="translate(224 115) scale(1.33)"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></g></svg>
<p>A cada pergunta, toque em Responder, depois no microfone do teclado, e fale. Quando o jogo te interrompe, o teclado fecha.</p><button class="bt" id="vai">Começar</button></div>`;
  $('#vai').onclick = () => { guarda('viuTeclado2', 1); comeca('teclado') };
}

// ---- partida ----
function comeca(modo) {
  const antes = le('iniciais', []), livres = INICIAIS.filter(x => !antes.includes(x));
  const ini = sorteia(livres.length ? livres : INICIAIS); guarda('iniciais', [...antes, ini].slice(-40));
  const w = ini.split(' ')[1], v = ++vez;
  P = { modo, v, cadeia: [w], usadas: new Set([raiz(w)]), total: Math.round(entre(INTERRUPCOES)), texto: '', base: 0, alvo: w, ouvindo: false, teve: false };
  const cap = document.createElement('div'); cap.className = 'abre'; cap.onanimationend = () => cap.remove(); setTimeout(() => cap.remove(), 900); livro.append(cap);
  pinta(false, true);
  pagina('O que é ' + ini.split(' ')[0], w);
  if (modo == 'voz') Escuta.liga(recebe, estado); else if (modo == 'escrita') $('#campo').focus();
  abrePergunta(`O que é ${ini}?`);
}
function pagina(cima, w) {
  const campo = P.modo != 'voz', velho = $('#campo'), cls = w.length > 11 ? 'lg' : w.length > 8 ? 'md' : '';
  if (!velho || !$('.pag')) tela.innerHTML = `<div class="pag"><h1></h1><div class="txt ${campo ? 'campo' : ''}"><p><span></span></p>${campo ? '<textarea id="campo" aria-label="Sua explicação" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>' : ''}</div><div class="est" role="status"></div></div>`;
  const h = $('.pag h1'); h.className = cls; h.innerHTML = `<small>${esc(cima)}</small><span id="alvo">${esc(w)}?</span>`;
  mostraTexto([]); letra(w);
  if (P.modo == 'teclado') { fecha(); P.texto = ''; P.base = 0; P.espera = true }
  if (campo) { const c = $('#campo'); c.oninput = () => { if (c.isConnected && !P?.espera) recebe(c.value, /\s$/.test(c.value)) } }
}
// O ditado do teclado entrega palavras com atraso. A cada interrupção o campo é trocado por um vazio: o teclado fecha,
// o ditado para e o que ainda chegar cai no campo velho, que ninguém lê.
function fecha() { const c = $('#campo'); if (!c) return; c.blur(); const n = c.cloneNode(); n.value = ''; c.replaceWith(n) }
function responder() {
  if (!P?.espera || P.parado) return;
  Voz.cala(); P.pq++; P.espera = P.falando = false; P.mexeu = Date.now(); $('#campo').focus(); aviso();
}
async function abrePergunta(fala) {
  const v = P.v, pq = P.pq = (P.pq || 0) + 1; P.vozFala = semAcento(fala).split(/[^a-z0-9-]+/).filter(Boolean); P.falando = true; P.teve = false; P.quando = 0; P.mexeu = Date.now(); aviso();
  if (P.modo == 'teclado') await new Promise(f => setTimeout(f, 250));   // o iPhone precisa soltar o microfone antes de falar
  if (!P || P.v != v || P.pq != pq) return;
  await diz(fala);
  if (!P || P.v != v || P.pq != pq) return;
  if (P.modo == 'voz') P.resto = P.cadeia.length > 1 ? Math.max(P.resto, Date.now() + 400) : 0;
  P.falando = false; P.mexeu = Date.now(); aviso(); avalia();
}
const partes = t => t.split(/\s+/).filter(x => limpaP(x));
// palavras desta resposta, sem o eco da voz do próprio jogo
function atuais() {
  let a = partes(P.texto).slice(P.base);
  if (P.modo == 'voz' && som) {
    const n = a.map(x => semAcento(limpaP(x))), alvo = semAcento(P.alvo);
    // o eco sempre traz o "que" da pergunta; "é uma casa..." dito pela pessoa fica inteiro
    let c = n.slice(0, 14).findIndex((x, i) => x == alvo && n.slice(Math.max(0, i - 3), i).includes('que'));
    if (c < 0) { let k = 0; while (k < n.length && k < P.vozFala.length && P.vozFala.includes(n[k])) k++; if (n.slice(0, k).includes('que')) c = k - 1 }
    a = a.slice(c + 1);
  }
  return a;
}
function recebe(t, fechou) {
  if (!P || P.parado) return;
  const antes = partes(P.texto).length; P.texto = t; P.fechou = !!fechou;
  const n = partes(t).length;
  if (P.modo == 'voz' && P.cadeia.length > 1 && (P.falando || Date.now() < P.resto)) P.base = n;      // o ditado ainda entregando o fim da resposta anterior
  if (n < P.base) P.base = n;
  if (n != antes) P.mexeu = Date.now();
  const a = atuais(); mostraTexto(a);
  if (a.length && !P.falando && !P.quando) P.quando = Date.now() + entre(ESPERA) * 1000;
  avalia();
}
function mostraTexto(a, marca = -1) {
  const s = $('.txt span'); if (!s) return;
  s.innerHTML = a.map((x, i) => i == marca ? `<mark id="marca">${esc(x)}</mark>` : esc(x)).join(' ');
}
function estado(e) {
  if (!P) return;
  if (e == 'sem') { Escuta.desliga(); P.modo = TOQUE ? 'teclado' : 'escrita'; P.texto = ''; P.base = 0; P.semMic = true; const h = $('.pag h1').innerHTML, c = $('.pag h1').className; tela.innerHTML = ''; pagina('', P.alvo); $('.pag h1').innerHTML = h; $('.pag h1').className = c; if (!P.espera) $('#campo').focus(); return aviso() }
  P.ouvindo = e == 'ouvindo'; P.parou = e == 'parou'; P.mexeu = Date.now(); aviso();
}
function aviso() {
  const e = $('.est'); if (!e || !P) return;
  const a = atuais().length, quieto = Date.now() - P.mexeu > 6000 && !P.falando;
  let t = P.modo == 'voz' ? (P.parou ? '' : !P.ouvindo ? 'Ligando o microfone' : a ? (quieto ? 'Continua! O que mais?' : 'Ouvindo') : 'Pode falar')
    : a ? (quieto ? 'Continua! O que mais?' : '') : P.semMic ? 'Sem acesso ao microfone aqui. Pode escrever.' : P.modo == 'teclado' ? 'Toque no microfone do teclado e fale' : 'Pode escrever';
  if (P.parado || (P.falando && P.cadeia.length > 1)) t = '';
  const bt = P.espera && !P.parado; if (P.espera) t = '';
  const on = P.modo == 'voz' && P.ouvindo, k = t + on + !!P.parou + bt; if (e.dataset.k == k) return; e.dataset.k = k;
  e.className = 'est' + (on ? ' on' : '');
  e.innerHTML = P.parou ? '<button class="bt" id="ret">Continuar falando</button>' : t ? (P.modo == 'voz' ? '<i></i>' : '') + `<span>${t}</span>` : '';
  if (bt) { e.innerHTML = `<button class="bt mic" id="rsp">${MIC}Responder</button>`; $('#rsp').onclick = responder }
  if (P.parou) $('#ret').onclick = () => { P.parou = false; aviso(); Escuta.retoma() };
}
setInterval(() => { if (P && !P.parado) { aviso(); avalia() } }, 200);

function avalia() {
  if (!P || P.parado || P.falando || !P.quando || Date.now() < P.quando) return;
  let a = atuais(); const passou = Date.now() - P.quando;
  if (P.cadeia.length > P.total) { if (a.length) fimDaCadeia(); return }
  // a última palavra pode estar pela metade: só vale se parou de mudar
  if (!P.fechou && Date.now() - P.mexeu < 900) a = a.slice(0, -1);
  const ps = a.map(limpaP), i = escolhe(ps, P.usadas, passou > 4000 ? 1 : 3);
  if (i >= 0) interrompe(ps[i], a, i);
}
const CORTES = ['Peraí!', 'Para!', 'Opa!', 'Espera!', 'Calma!'];
function interrompe(w, a, i) {
  P.cadeia.push(w); P.usadas.add(raiz(w)); P.alvo = w; P.base = partes(P.texto).length; P.resto = Date.now() + 1200; P.parado = true;
  const v = P.v, q = pergunta(w), fala = sorteia(CORTES) + ' ' + q;
  if (P.modo == 'teclado') { P.espera = true; fecha() }
  mostraTexto(a, i); $('.txt').classList.add('corta');
  const m = $('#marca'), o = m.getBoundingClientRect(), L = livro.getBoundingClientRect();
  P.parado = false; P.falando = true; P.quando = 0; abrePergunta(fala);          // já fala na hora, por cima
  P.parado = true; aviso();
  setTimeout(() => {
    if (!P || P.v != v) return;
    $('.txt').classList.remove('corta'); P.parado = false;
    pagina(q.slice(0, q.lastIndexOf(' ')), w);
    if (P.modo == 'escrita') P.texto = $('#campo').value;
    mostraTexto(atuais());
    const d = $('#alvo').getBoundingClientRect(), c = document.createElement('div'), sem = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (sem || !c.animate) return;
    c.className = 'voa'; c.textContent = w; const fs = parseFloat(getComputedStyle($('#alvo')).fontSize); c.style.fontSize = fs + 'px'; c.style.left = c.style.top = 0; livro.append(c);
    const e0 = o.height / fs; $('#alvo').style.visibility = 'hidden';
    c.animate([{ transform: `translate(${o.left - L.left}px,${o.top - L.top}px) scale(${e0 * .8})` }, { transform: `translate(${d.left - L.left}px,${d.top - L.top}px)` }], { duration: 380, easing: 'cubic-bezier(.3,1.2,.5,1)' }).onfinish = () => { c.remove(); const x = $('#alvo'); if (x) x.style.visibility = '' };
  }, 750);
}

// ---- memória ----
function fimDaCadeia() {
  const c = P.cadeia; Escuta.desliga(); vez++; P = null; document.activeElement?.blur();
  C = { a: c[0], b: c.at(-1), pedido: -1, rasc: '' };
  const falsas = embaralha(c.slice(1, -1)).slice(0, 3), ops = embaralha([c[0], ...falsas]);
  pinta(true, true); letra(''); let erros = 0;
  tela.innerHTML = `<div class="col"><h2>Para tudo! Qual foi a primeira palavra que eu te perguntei?</h2><div class="op">${ops.map(w => `<button>${esc(w)}</button>`).join('')}</div><p class="aviso" role="status"></p></div>`;
  diz('Para tudo! Qual foi a primeira palavra que eu te perguntei?');
  const bs = [...tela.querySelectorAll('.op button')], v = vez;
  bs.forEach((b, i) => b.onclick = () => {
    if (ops[i] != c[0]) { erros++; b.disabled = true; $('.aviso').textContent = 'Essa veio depois. Tente outra.'; return }
    bs.forEach(x => x.onclick = null); b.classList.add('sim'); $('.aviso').textContent = 'Isso!'; Voz.cala();
    setTimeout(() => { if (v == vez && C) cria(true) }, 900);
  });
}

// ---- criação ----
function novoPedido() {
  const u = le('pedidos', []), l = PEDIDOS.map((_, i) => i).filter(i => i != C.pedido && !u.includes(i));
  C.pedido = sorteia(l); guarda('pedidos', [...u, C.pedido].slice(-6)); C.texto = PEDIDOS[C.pedido](C.a, C.b);
}
function cria(falar) {
  if (!C.texto) novoPedido();
  pinta(false, true); letra(C.a); let ouvindo = false;
  tela.innerHTML = `<div class="col"><div class="par"><div><small>A primeira</small>${esc(C.a)}</div><div><small>A última</small>${esc(C.b)}</div></div>
<div><p class="ped"></p><button class="lk" id="outro">Outro pedido</button></div>
<textarea id="resp" aria-label="Sua resposta" placeholder="${Escuta.qual() ? 'Escreva ou fale aqui' : 'Escreva aqui'}"></textarea>
<div class="${Escuta.qual() ? 'duo' : ''}">${Escuta.qual() ? `<button class="bt cl mic" id="mic"></button>` : ''}<button class="bt" id="ok">Guardar</button></div></div>`;
  const r = $('#resp'), ok = $('#ok'), mic = $('#mic');
  const ve = () => { C.rasc = r.value; ok.disabled = !r.value.trim() }, ped = () => $('.ped').textContent = C.texto;
  r.value = C.rasc; r.oninput = ve; ve(); ped();
  const bot = o => { ouvindo = o; if (mic) { mic.classList.toggle('on', o); mic.innerHTML = MIC + (o ? 'Parar' : 'Falar') } }; bot(false);
  if (mic) mic.onclick = async () => {
    if (ouvindo) { mic.disabled = true; await Escuta.desliga(); mic.disabled = false; return bot(false) }
    Voz.cala(); const antes = r.value.trim(); bot(true);
    Escuta.liga(t => { r.value = (antes + ' ' + t).trim(); r.scrollTop = 1e6; ve() }, e => { if (e == 'sem' || e == 'parou') { Escuta.desliga(); bot(false); if (e == 'sem') { mic.remove(); r.focus() } } });
  };
  $('#outro').onclick = () => { novoPedido(); ped() };
  ok.onclick = async () => {
    ok.disabled = true; if (ouvindo) await Escuta.desliga(); if (!C) return;
    historico.unshift({ quando: Date.now(), primeira: C.a, ultima: C.b, pedido: C.texto, resposta: r.value.trim() });
    const salvou = guarda('historico', historico); C = null; lista(true, salvou);
  };
  if (falar) diz('Isso! ' + C.texto);
}

// ---- histórico ----
function lista(novo, salvou = true) {
  Voz.cala(); vez++; P = C = null; pinta(false, true); letra(historico[0]?.primeira || '');
  tela.innerHTML = `<div class="col"><h2>${novo ? 'Guardado no histórico' : 'Histórico'}</h2>${salvou ? '' : '<p class="aviso">Este navegador não deixa guardar. Copie antes de sair.</p>'}
<ul class="his">${historico.map((h, i) => `<li class="${novo && !i ? 'novo' : ''}"><h3>${esc(h.primeira)} <span>e</span> ${esc(h.ultima)}</h3><p class="q">${esc(h.pedido)}</p><p class="r">${esc(h.resposta)}</p><div class="l"><span>${new Date(h.quando).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })}</span><button class="lk" data-c="${i}">Copiar</button><button class="lk" data-a="${i}">Apagar</button></div></li>`).join('') || '<li>Nada guardado ainda.</li>'}</ul></div>`;
  const pe = document.createElement('div'); pe.className = 'pe'; pe.innerHTML = '<button class="bt">Jogar de novo</button>'; tela.append(pe); pe.style.position = 'fixed'; pe.firstChild.onclick = capa;
  tela.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const h = historico[b.dataset.c]; navigator.clipboard?.writeText(`Primeira palavra: ${h.primeira}\nÚltima palavra: ${h.ultima}\n${h.pedido}\n\n${h.resposta}`).then(() => b.textContent = 'Copiado', () => b.textContent = 'Não deu para copiar') });
  tela.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (b.dataset.ok) { historico.splice(b.dataset.a, 1); guarda('historico', historico); lista() } else { b.dataset.ok = 1; b.textContent = 'Apagar mesmo?' } });
}
$('#sair').onclick = capa;

// versão nova publicada no meio da criação: o texto volta
const hot = window.impro?.hot;
hot?.snapshot?.(() => C?.texto ? { C } : {});
const volta = d => { if (d?.C?.texto) { C = d.C; cria(false) } else capa() };
hot?.ready ? hot.ready(volta) : volta(hot?.data);
window.JOGO = { get P() { return P }, get C() { return C } };   // para o teste
}
