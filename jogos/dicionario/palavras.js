// Palavras do jogo e o jeito de escolher, sem IA, uma palavra boa no meio do que a pessoa falou.
const INICIAIS = ['um livro', 'um chapéu', 'uma banana', 'um elevador', 'um guarda-chuva', 'uma ponte', 'um espelho', 'um relógio', 'uma vaca', 'um sofá', 'uma escada', 'um travesseiro', 'uma geladeira', 'um botão', 'uma praia', 'um dentista', 'uma mala', 'um sapato', 'um violão', 'uma formiga', 'um semáforo', 'uma janela', 'um casamento', 'uma pipoca', 'um avião', 'uma cadeira', 'um pirata', 'uma fila', 'um bigode', 'um queijo', 'uma nuvem', 'um circo', 'uma tesoura', 'um fantasma', 'uma padaria', 'um cachorro', 'uma chave', 'um aniversário', 'um navio', 'uma vassoura', 'um segredo', 'uma piscina', 'um telefone', 'uma galinha', 'um colchão', 'uma coroa', 'um palhaço', 'uma ilha', 'um tapete', 'uma sopa', 'um vizinho', 'uma feira', 'um piano', 'uma carta', 'um foguete', 'uma meia', 'um hospital', 'uma floresta', 'um ônibus', 'uma gaveta'];

const PEDIDOS = [
  (a, b) => `Crie uma frase que ligue ${a} e ${b}.`,
  (a, b) => `Crie um poema sobre ${a} e ${b}.`,
  (a, b) => `Crie uma manchete de jornal com ${a} e ${b}.`,
  (a, b) => `Crie um ditado popular com ${a} e ${b}.`,
  (a, b) => `Crie o slogan de uma loja que só vende ${a} e ${b}.`,
  (a, b) => `Crie uma desculpa para chegar atrasado que tenha ${a} e ${b}.`,
  (a, b) => `Crie um pedido de casamento com ${a} e ${b}.`,
  (a, b) => `Crie um trava-língua com ${a} e ${b}.`,
  (a, b) => `Crie o refrão de uma música sobre ${a} e ${b}.`,
  (a, b) => `Conte uma história de três linhas com ${a} e ${b}.`
];

const semAcento = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const limpaP = s => s.toLowerCase().replace(/^[^a-zà-ÿ0-9]+|[^a-zà-ÿ0-9]+$/g, '');
const raiz = s => s.length < 4 ? semAcento(s) : semAcento(s).replace(/(oes|aes|aos)$/, 'ao').replace(/ns$/, 'm').replace(/[aeio]s$/, 's').replace(/(?<=...)[aeos]$/, '');
const junto = t => new Set(t.trim().split(/\s+/));

// antes destas costuma vir um substantivo
const DET = junto('o a os as um uma uns umas do da dos das no na nos nas ao aos à às num numa nuns numas pelo pela pelos pelas pro pra pros pras meu minha meus minhas seu sua seus suas nosso nossa nossos nossas este esta estes estas esse essa esses essas aquele aquela aqueles aquelas desse dessa desses dessas deste desta nesse nessa neste nesta daquele daquela naquele naquela algum alguma alguns algumas cada qualquer quaisquer vários várias muitos muitas poucos poucas outro outra outros outras dois duas três quatro cinco seis sete oito nove dez cem mil todo toda todos todas nenhum nenhuma quantos quantas tanto tanta tantos tantas mesmo mesma');
const PREP = junto('de com sem em por entre sobre contra tipo feito feita como e ou para');
// nunca são perguntadas
const VAZIAS = junto(`que quem qual quais quando onde porque porquê pois então mas porém também já ainda agora depois antes sempre nunca hoje ontem amanhã aqui ali lá aí cá assim só apenas muito muita pouco pouca mais menos bem mal não sim nem até desde durante enquanto se eu tu ele ela eles elas nós você vocês vc gente mim ti si me te lhe lhes nos vos isso isto aquilo este esse aquele algo alguém ninguém tudo nada
é e são era eram foi foram ser sendo sido está estão estava estar tá tão to tô estou sou somos seja fosse será tem têm tinha ter tendo teve há havia haver vai vão vou ir indo ia fui faz fazem fazer feito feita feitos feitas fica ficam ficar ficou pode podem poder podia deve devem dá dão dar deu usa usam usar usado usada usados usadas serve servem servir põe pôr coloca colocam chama chamado chamada chamam quer querem querer quero gosto gosta gostam sei sabe sabem saber acho acha vem vêm veio vir diz dizem dizer disse fala falam falar precisa precisam existe existem tenho consegue conseguem parece parecem vive vivem come comem anda andam leva levam abre abrem fecha vira viram passa passam deixa deixam cobre protege protegem segura ajuda ajudam começa termina acontece significa
né tipo tipos assim aham hum hã ah eh uh ó ué bom ok oi olha enfim aliás exemplo vez vezes jeito maneira forma formas monte pouquinho bocado meio dentro fora cima baixo embaixo trás atrás frente lado lados perto longe volta partir novo verdade acordo repente geral vista favor causa através além junto juntos etc gente
primeiro primeira segundo segunda último última próprio própria próprios próprias mesmo mesma certo certa outro outra tal tais nenhum nenhuma`);
const ADJ = junto(`grande grandes pequeno pequena pequenos pequenas bonito bonita bonitos bonitas feio feia novo nova novos novas velho velha velhos velhas bom boa bons boas ruim ruins melhor melhores pior maior maiores menor menores alto alta altos altas baixo baixa longo longa longos longas curto curta largo larga redondo redonda redondos redondas quadrado quadrada duro dura mole macio macia quente quentes frio fria frios frias lindo linda lindos lindas belo bela gostoso gostosa gostosas gostosos doce salgado comprido comprida compridos compridas fino fina grosso grossa forte fortes fraco fraca leve leves pesado pesada rápido rápida lento lenta cheio cheia vazio vazia fechado fechada aberto aberta simples difícil fácil importante importantes famoso famosa antigo antiga especial especiais estranho estranha diferente diferentes certo certa determinado determinada branco branca preto preta vermelho vermelha amarelo amarela azul azuis verde verdes roxo roxa rosa marrom colorido colorida inteiro inteira legal legais único única possível impossível humano humana gigante enorme enormes minúsculo jovem triste feliz felizes perigoso perigosa elétrico elétrica metálico metálica`);
// terminam como verbo no infinitivo, mas são substantivos
const TERMINA_R = junto('mulher mulheres colher bar mar lugar lar par ar altar celular jantar açúcar olhar pilar radar pomar luar calcanhar talher líder hambúrguer zíper pôster prazer poder ser');
const SINGULAR_S = junto('ônibus lápis tênis mês país gás vírus deus arroz pires oásis bônus atlas campus cais');

const ehPlural = w => !SINGULAR_S.has(w) && /(?:[aeoãõ]|n|[aeoéó]i)s$/.test(w) && w.length > 3;
const pergunta = w => (ehPlural(w) ? 'O que são ' : 'O que é ') + w + '?';

// nota 5: vem depois de artigo ("uma estrutura"). 3: depois de preposição ("de madeira"). 1: palavra solta. 0: não serve.
function nota(ps, i) {
  const w = ps[i];
  if (w.length < 3 || /\d/.test(w) || VAZIAS.has(w) || ADJ.has(w) || DET.has(w) || PREP.has(w)) return 0;
  if (/mente$/.test(w) || /(ando|endo|indo)$/.test(w)) return 0;
  if (/([aei]r|[aei]r-(se|lo|la|los|las))$/.test(w) && !TERMINA_R.has(w)) return 0;
  let k = i - 1; while (k > 0 && ADJ.has(ps[k])) k--;
  const a = ps[k];
  if (a && DET.has(a)) return 5;
  if (/(ou|aram|eram|iram|ava|avam|amos|emos|imos|asse|esse|isse)$/.test(w)) return 0;
  if (a && PREP.has(a) && a != 'para' && a != 'e' && a != 'ou' && a != 'como') return 3;
  if (/am$|[^g]em$/.test(w) || ['que', 'se', 'não', 'gente'].includes(ps[i - 1])) return 0;   // cara de verbo
  return 1;
}
// ps = palavras já limpas; devolve o índice escolhido ou -1
function escolhe(ps, usadas, minimo) {
  const c = [];
  ps.forEach((w, i) => { const n = nota(ps, i); if (n >= minimo && !usadas.has(raiz(w))) c.push([i, n]) });
  if (!c.length) return -1;
  const max = Math.max(...c.map(x => x[1])), bons = c.filter(x => minimo > 1 || x[1] == max).slice(-3);   // o que acabou de ser dito
  return bons[Math.floor(Math.random() * bons.length)][0];
}
