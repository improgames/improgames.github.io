// Xotoro: as cartas e seus simbolos (caixa 100x100, centro 50,50)
const Pt=(d,f,w=4.5)=>`<path d="${d}" fill="${f}" stroke="#1b1817" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const Tr=(d,w=4.5,c='#1b1817')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const Ci=(x,y,r,f,w=4.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="#1b1817" stroke-width="${w}"/>`;
const SIM={
ya:Pt('M74 34Q92 24 97 32Q92 36 90 42Q98 44 96 50Q84 50 74 42Z','#f0353f')+Pt('M14 54C12 22 30 10 48 10C68 10 84 22 82 54C80 80 66 92 48 92C30 92 16 80 14 54Z','#2b2733')+Pt('M20 44Q48 34 76 44Q80 60 70 64Q48 58 26 64Q16 60 20 44Z','#fffdf6',4)+Pt('M15 36Q48 20 81 36L81 27Q48 10 17 26Z','#f0353f',4)+Tr('M27 45L43 51M69 45L53 51',4.5)+`<ellipse cx="37" cy="55" rx="3.4" ry="4.4" fill="#1b1817"/><ellipse cx="59" cy="55" rx="3.4" ry="4.4" fill="#1b1817"/>`+Tr('M30 74q18 8 36 0',2.6,'#5d566b'),
rondon:Tr('M24 72C8 46 24 16 52 18C82 20 90 54 70 72',21)+Tr('M24 72C8 46 24 16 52 18C82 20 90 54 70 72',12,'#fffdf6')+Pt('M90 74L52 92L54 52Z','#fffdf6')+Tr('M22 58C16 40 28 26 46 25',3,'#9ec3ff'),
shiva:Pt('M8 48Q8 40 18 39L78 34Q92 34 92 43Q92 51 80 52L56 54Q62 60 56 66Q58 73 51 77Q50 86 40 86L20 85Q8 80 8 66Z','#fffdf6')+Pt('M30 41Q28 22 36 14Q46 10 47 20L46 40','#fffdf6')+Tr('M55 54Q42 53 38 57M55 66Q44 65 38 68M50 77Q42 76 36 77',3.4)+Tr('M88 20L82 27M97 30L92 31M97 58L90 55',4,'#ffd23e'),
boing:Pt('M50 8Q68 20 88 20Q90 70 50 94Q10 70 12 20Q32 20 50 8Z','#fffdf6')+`<path d="M50 18Q64 27 79 28Q79 64 50 83Z" fill="#4fb3f0"/><path d="M50 18Q36 27 21 28Q21 64 50 83Z" fill="#bfe4ff"/>`+Pt('M50 32L55 44L68 45L58 53L62 66L50 59L38 66L42 53L32 45L45 44Z','#ffd23e',3.6),
bada:Tr('M22 60L14 92M78 60L86 92M50 66V93',7)+Tr('M34 66l5 5l-7 5l7 5l-7 5l5 5M66 66l-5 5l7 5l-7 5l7 5l-5 5',3.6)+Pt('M50 42Q72 46 95 46Q92 70 50 74Q8 70 5 46Q28 46 50 42Z','#fffdf6')+`<path d="M50 48Q70 52 86 51.5Q80 66 50 68.500Q20 66 14 51.500Q30 52 50 48Z" fill="#4fb3f0"/>`+`<g transform="translate(50 58.500) scale(.62 .3) translate(-50 -50)">${Pt('M50 32L55 44L68 45L58 53L62 66L50 59L38 66L42 53L32 45L45 44Z','#ffd23e',5)}</g>`+Pt('M50 6L70 25H58V37H42V25H30Z','#ffd23e'),
dj:Pt('M6 34Q6 26 14 26H86Q94 26 94 34V74Q94 82 86 82H14Q6 82 6 74Z','#fffdf6')+Ci(27,52,16,'#2b2733',4)+Ci(73,52,16,'#2b2733',4)+Ci(27,52,5,'#f26f26',2.500)+Ci(73,52,5,'#4fb3f0',2.500)+Tr('M46 38V66M54 38V66',3)+Pt('M42 44h8v7h-8ZM50 56h8v7h-8Z','#ffd23e',2.600)+`<circle cx="18" cy="75" r="2.600" fill="#1b1817"/><circle cx="27" cy="75" r="2.600" fill="#1b1817"/><circle cx="36" cy="75" r="2.600" fill="#1b1817"/>`+Tr('M64 75H84',3.4)+Tr('M34 16q-4 -6 2 -10M50 15q-4 -6 2 -10M66 16q-4 -6 2 -10',3.600,'#fffdf6'),
giro:Tr('M10 74C10 90 86 92 92 74M4 58C6 64 14 68 22 70',4.200,'#fffdf6')+`<g fill="#1b1817" stroke="#fffdf6" stroke-width="5" stroke-linejoin="round" paint-order="stroke"><path d="M36 17Q34 13 40 11Q42 3 50 4Q58 4 59 11Q68 11 67 16Q58 19 57 18Q58 27 53 29L58 33Q68 40 84 32L88 37Q74 51 59 46L58 58Q62 70 55 84L56 91L63 94H49L48 82Q50 72 46 65Q40 74 28 80L25 88L19 82L22 76Q34 66 38 54L37 42Q28 50 30 60L24 61Q20 46 34 35L44 29Q41 25 42 19Z"/></g>`+Tr('M88 12v10M83 17h10M12 24v8M8 28h8',3.400,'#ffd23e'),
head:Tr('M18 60C14 4 86 4 82 60',15)+Tr('M18 60C14 4 86 4 82 60',7,'#ffd23e')+Pt('M8 56Q8 48 18 48H28Q34 48 34 54V82Q34 88 28 88H18Q8 88 8 78Z','#fffdf6')+Pt('M92 56Q92 48 82 48H72Q66 48 66 54V82Q66 88 72 88H82Q92 88 92 78Z','#fffdf6')+Tr('M25 58V78M75 58V78',4)+Tr('M44 60q6 6 0 12M56 60q-6 6 0 12',3.400,'#fffdf6'),
ram:Pt('M28 52L22 16Q22 7 30 7Q37 7 38 15L43 44L62 44L64 14Q65 6 73 7Q80 8 79 17L76 56Q76 78 66 84V95H36V84Q28 78 28 66Z','#fffdf6')+Pt('M43 50V38Q43 32 48.500 32Q53 32 53 38V48ZM53 48V38Q53 32 58 32Q63 32 63 38V48Z','#fffdf6',4)+Pt('M30 60Q22 48 14 52Q10 58 20 66Q30 76 44 70Q56 68 54 60Q50 55 40 58Z','#fffdf6',4)+Tr('M8 26l-4 -5M10 14l-1 -7M92 26l4 -5M91 14l1 -7',4,'#ffd23e')};
const simbolo=(k,s='')=>`<svg viewBox="0 0 100 100" ${s}>${SIM[k]}</svg>`;
const CARTAS={
ya:{n:'Ya',c:'#1f9a63',l:'#45bd86',r:'Passa para o vizinho, no mesmo sentido.'},
rondon:{n:'Rondon',c:'#2f6fd0',l:'#5d97ea',r:'Inverte o sentido do Ya. Não vale depois de um Shiva.'},
shiva:{n:'Shiva',c:'#dd2f3b',l:'#f7646c',r:'Aponta para alguém da roda. Não vale para quem está do seu lado.'},
boing:{n:'Boing',c:'#ee8a10',l:'#ffb04a',r:'Rebate o Shiva de volta para quem mandou.'},
bada:{n:'Badaboing',c:'#d63a86',l:'#f26dae',r:'Responde um Boing: os dois pulam e trocam de lugar.'},
dj:{n:'DJ',c:'#7440cf',l:'#9a6dec',r:'Vai no lugar do Ya. Quem recebe gira ou põe o headphone.'},
giro:{n:'Giro',c:'#128898',l:'#38b1c1',r:'Responde o DJ: você gira e a roda segue.'},
head:{n:'Headphone',c:'#8a5a34',l:'#b5814f',r:'Responde o DJ: volta para quem mandou, que faz Ya para o outro lado ou Shiva.'},
ram:{n:'Ramones',c:'#1f1a1c',l:'#4a4146',r:'É um poder: enche a cada acerto. Cheio, vale em qualquer vez sua, e todo mundo corre e troca de lugar.'}};
const ORDEM=Object.keys(CARTAS);
const carta=(k,x='')=>`<button class="carta" data-c="${k}" ${x} style="--c:${CARTAS[k].c};--l:${CARTAS[k].l}"><span class="arte">${simbolo(k)}</span><b>${CARTAS[k].n}</b></button>`;
