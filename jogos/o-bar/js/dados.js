'use strict';
const ELENCO = [['zeca', 'Zeca Carioca'], ['suzy', 'Suzy Love'], ['julinho', 'Julinho Bagaça'], ['tiffany', 'Tifanny Prada'], ['vitin', 'Vitin da 16'], ['jucicleide', 'Jucicleide'], ['cris', 'Cris do Lero Lero'], ['jorginho', 'Jorginho Lambari'], ['ritinha', 'Ritinha Purpurina'], ['catia', 'Cátia Nohcega'], ['valerio', 'Valério Antonino']].map(([id, nome]) => ({ id, nome }));
const BARES = ['ROLL BAR', 'O BARCO', 'BAR BARIDADE', 'BAR GANHA', 'BAR CELONA', 'BAR TALHA', 'BAR ULHO', 'LEM BAR', 'ACA BAR', 'EM BAR CAR'];
const DRINKS = [
  { id: 'voa', nome: 'Caipirosca Voadora', cor: '#ff7ab8', tempo: 6, bom: 'Você voa e ninguém te alcança.' },
  { id: 'amnesia', nome: 'Amnésia com Limão', cor: '#a6e63c', tempo: 7, bom: 'O Marcell esquece quem você é.' },
  { id: 'coragem', nome: 'Coragem Líquida', cor: '#ff5a3c', tempo: 6, bom: 'Você corre atrás do Marcell.' }
];
const PRECO = { cerveja: 12, drink: 28, coragem: 40 }, META = 25;
