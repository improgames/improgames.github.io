// Um pedido por linha. Bom pedido: tem 2 a 5 respostas óbvias possíveis, nunca uma só.
const PEDIDOS = `
Uma coisa que tem na praia
Uma coisa que se leva para a praia
Uma fruta
Uma fruta vermelha
Um sabor de pizza
Um sabor de sorvete
Uma cor
Um bicho de fazenda
Um bicho perigoso
Um bicho que voa
Um bicho que dá medo em gente grande
Uma coisa amarela
Uma coisa redonda
Uma coisa gelada
Uma coisa que queima
Uma coisa que cheira mal
Uma coisa que faz barulho
Uma coisa que quebra fácil
Uma coisa que sempre some em casa
Uma coisa que está na sua geladeira
Uma coisa que fica em cima da mesa
Uma coisa que tem no banheiro
Uma coisa que fica embaixo da cama
Uma coisa que tem dentro de uma bolsa
Uma coisa que tem numa escola
Uma coisa que tem num hospital
Uma coisa que tem num avião
Uma coisa que tem num circo
Uma coisa que tem num castelo
Uma coisa que tem na cozinha
Uma coisa que tem numa festa de criança
Uma coisa que tem num casamento
Uma coisa que tem no Carnaval
Uma coisa que tem na festa junina
Uma comida de festa junina
Uma comida de Natal
Uma comida de boteco
Uma bebida
Um ingrediente do lanche
Um acompanhamento para o arroz com feijão
Um recheio de pastel
Um recheio de coxinha que não é frango
Uma coisa que se passa no pão
Um doce de festa
Uma coisa que se come no cinema
O que você come quando está triste
O primeiro ingrediente que vem à cabeça num bolo
Um esporte
Um esporte que não é futebol
Um instrumento musical
Um super-herói
Uma princesa
Um vilão
Um personagem de contos de fadas
Um personagem de desenho animado
Um personagem do folclore brasileiro
Uma novela
Um filme de terror
Um filme que faz chorar
Uma cantora brasileira
Um cantor brasileiro
Uma música de karaokê
Uma música de Natal
Uma música que toca em todo casamento
Um país
Um país frio
Uma cidade do Brasil
Um lugar para passar as férias
Um lugar romântico
Um lugar onde tem que fazer silêncio
Um lugar onde sempre tem fila
Um ponto turístico do mundo
Um motivo para chegar atrasado
Um motivo para terminar um namoro
Um motivo para brigar em família
Um motivo para acordar feliz
Uma desculpa para não ir na festa
Uma mentira que todo mundo conta
Uma coisa que mãe sempre fala
Uma coisa que avó sempre faz
Uma coisa que tio fala no churrasco
Uma coisa que se diz ao atender o telefone
Uma coisa que se fala no elevador
Uma coisa que se grita no estádio
Uma coisa que criança odeia
Uma coisa que criança pede no mercado
Uma coisa que gato faz
Uma coisa que cachorro faz
Um nome de cachorro
Um nome de gato
Um nome de homem
Um nome de mulher
Um nome de avó
Um sobrenome
Um apelido de casal
Um presente de Dia das Mães
Um presente de amigo secreto
Um presente para quem você não conhece
Uma coisa que se faz no domingo
Uma coisa que se faz antes de dormir
Uma coisa que se faz escondido
Uma coisa que se faz no chuveiro
Uma coisa que se faz no trânsito parado
Uma coisa que dá azar
Uma coisa que dá sorte
Um medo que todo mundo tem
Um sonho que todo mundo tem
O que você faria se ganhasse na loteria
O que você levaria para uma ilha deserta
Um superpoder
Uma parte do corpo
Uma parte do corpo que dói
Uma roupa de inverno
Uma peça de roupa
Uma fantasia de Carnaval
Um meio de transporte
Uma marca de carro
Uma matéria da escola
Uma profissão
Uma profissão que usa uniforme
Um palavrão que dá para falar na frente da avó
Um dia da semana
Um mês do ano
Um número de 1 a 10
Uma flor
Um planeta
Um aplicativo do celular
Um eletrodoméstico
Uma ferramenta
Uma coisa que tem roda
Uma coisa que tem asa
Uma coisa que se abre
Uma coisa que se perde no ônibus
Uma coisa que o ladrão leva
Uma coisa que o detetive usa
Uma coisa que o pirata tem
Uma coisa que a bruxa usa
Uma coisa que o vampiro odeia
Uma profissão que a plateia sempre sugere
Um lugar que a plateia sempre sugere
Um objeto que a plateia sempre sugere
Um gênero de filme que a plateia sempre sugere
Uma relação entre dois personagens
Um lugar para dois personagens se conhecerem
Um segredo que um personagem esconde
Uma profissão engraçada para um personagem
Um nome de personagem
Um nome de vilão de novela
A primeira frase de uma cena de separação
A última frase de uma cena de amor
O que o médico fala numa cena de hospital
O que o ladrão grita num assalto a banco
O que tem dentro da mala misteriosa
Quem está batendo na porta
Quem é o assassino
Uma emoção
Um motivo para ir ao teatro
O maior medo de quem sobe no palco
`.trim().split('\n');
