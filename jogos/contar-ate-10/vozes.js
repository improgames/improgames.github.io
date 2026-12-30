// As vozes: cada uma é uma cor, com um jeito de se mexer antes de falar. A voz -1 é a do jogador.
const VOZES = [
  { n: 'rosa', c: '#ff9ec4', jeito: 'treme' }, { n: 'amarela', c: '#ffd23f', jeito: 'treme' }, { n: 'azul', c: '#7fd0ff', jeito: 'treme' },
  { n: 'laranja', c: '#f26f26', jeito: 'estufa' }, { n: 'verde', c: '#8fe3b0', jeito: 'afunda' }, { n: 'lilás', c: '#c3a6ff', jeito: 'engrossa' }];
const VOCE = '#fff6e6', FUNDO = '#171313', PASSOS = 180, VOLTA = Math.PI * 2, BAIXO = Math.PI / 2;
const corDe = i => i < 0 ? VOCE : VOZES[i].c;
const dist = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const sino = (d, k) => Math.exp(-d * d * k);
// cada anel guarda o calombo da voz que falou, e os de fora herdam um pouco dele, como numa árvore
function novoAnel(aneis, quem, ang, semente = Math.random() * 9) {
  const p = aneis.at(-1)?.off, off = new Float32Array(PASSOS + 1);
  for (let k = 0; k <= PASSOS; k++) { const t = k / PASSOS * VOLTA; off[k] = (p ? p[k] * .7 : 0) + .95 * sino(dist(t, ang), 9) + .1 * Math.sin(3 * t + semente) + .07 * Math.sin(5 * t + semente * 2) }
  const a = { q: quem, b: ang, s: semente, off }; aneis.push(a); return a;
}
const refaz = l => { const a = []; for (const [q, b, s] of l) novoAnel(a, q, b, s); return a };
const medida = (R, ate) => { const r0 = R * .3, st = (R - r0) / (ate + 1.6); return { r0, st } };
function tracaAnel(x, a, i, cx, cy, m, larg, extra) {
  x.beginPath();
  for (let k = 0; k <= PASSOS; k++) { const t = k / PASSOS * VOLTA, r = m.r0 + (i + .6) * m.st + a.off[k] * m.st + (extra ? extra(t) : 0); x[k ? 'lineTo' : 'moveTo'](cx + r * Math.cos(t), cy + r * Math.sin(t)) }
  x.closePath(); x.strokeStyle = corDe(a.q); x.lineWidth = larg * (a.q < 0 ? 1.45 : 1); x.lineJoin = 'round'; x.stroke();
}
function miniatura(cv, lista, ate) {
  const e = cv.width = cv.height = 260, x = cv.getContext('2d'), a = refaz(lista), m = medida(e * .47, ate);
  a.forEach((r, i) => tracaAnel(x, r, i, e / 2, e / 2, m, Math.max(2.6, m.st * .42)));
}
