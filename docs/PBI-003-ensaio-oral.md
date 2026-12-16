# PBI-003 · Ensaiar a resposta de entrevista sem pistas

**Interviewfy · Desafio 1 · Programador JR**

**Situação** — Implementado, aprovado pelo QA em 15/12/2026 e aceito funcionalmente pelo PO.

**Pré-requisito atendido** — [PBI-002 · Modo Aprender](PBI-002-modo-aprender.md), aceito pelo PO após a validação do QA.

## O que muda para quem estuda

Antes desta entrega, ao terminar [Praticar](../index.html), a pessoa recebia o convite para responder em voz alta. Os nomes dos quatro protocolos apareciam na tela e sugeriam a ordem da resposta. Ao terminar de falar, a pessoa precisava decidir sozinha qual trecho valia a pena rever.

**História de usuário**

Como pessoa que se prepara para uma entrevista de programação júnior, quero explicar de memória o que acontece entre digitar a URL e ver a página. Depois, quero conferir minha explicação, rever só o que me deixou em dúvida e tentar de novo.

O ensaio amplia o encerramento de **Praticar**. A abertura continua com **Aprender** e **Praticar**. A pessoa decide quando terminou de falar e quais pontos explicou. O sistema não escuta a resposta.

## Fluxo e telas

**Fim de Praticar → Resposta oral → Conferência → Revisão de um capítulo → Conferência → Novo ensaio**

A revisão é opcional. Também é possível refazer o ensaio logo após abrir a conferência, sem marcar nenhum ponto.

### Tela 1 · Responder de memória

Após o retorno do HTML, a página do Google aparece. A janela do navegador recua e a pergunta ocupa o centro da tela. Ao entrar ou voltar ao ensaio, mover o foco para a pergunta. Retirar da interface os atalhos de protocolos, as mensagens anteriores, os indicadores da sequência, o IP e as dicas. Preservar o enunciado integral, inclusive `http://google.com`.

> Você saberia responder o que acontece por baixo dos panos quando você digita uma URL, como http://google.com no seu navegador e pressiona Enter, até que a página seja exibida na sua tela?

- **Instrução** — “Responda em voz alta, no seu ritmo. Sua voz não será gravada.”
- **Conferir minha resposta** abre a tela 2 somente mediante uma nova ação. Não há contagem regressiva.
- **Voltar à prática** retorna à última decisão do HTTP. **Recomeçar prática** volta à pergunta inicial e aguarda Enter. Ambas as ações encerram o ensaio atual.

### Tela 2 · Conferir o que foi explicado

Mostrar “O que você conseguiu explicar?” e os quatro pontos abaixo na ordem do vídeo. Em cada ponto, oferecer **Expliquei**, **Quero rever** e a ação independente **Rever trecho**. As duas marcações são mutuamente exclusivas e começam vazias. Tocar de novo na opção marcada desfaz a escolha. Abrir uma cena não muda a marcação.

| Ponto | Pergunta para a pessoa conferir a própria resposta | Trecho de Aprender |
| --- | --- | --- |
| DNS | Expliquei que o navegador consulta o DNS para descobrir o IP de `google.com`? No exemplo, o endereço é `142.250.79.46`. | [03:12–03:42](https://youtu.be/b_yP7fhGwK8?t=192) · quadros 04–05 |
| TCP | Expliquei que o navegador envia SYN, o servidor responde com SYN-ACK e o navegador envia ACK? A conexão se estabelece depois da terceira mensagem. | [03:42–04:10](https://youtu.be/b_yP7fhGwK8?t=222) · quadros 06–09 |
| TLS | Expliquei como o certificado permite verificar a identidade do servidor e como as chaves protegem a comunicação? Na cena, os dados capturados ficam ilegíveis. | [04:10–04:45](https://youtu.be/b_yP7fhGwK8?t=250) · quadros 10–14 |
| HTTP | Expliquei que o navegador envia o GET, o servidor processa o pedido e devolve `200 OK` com o HTML, e o navegador exibe a página? | [04:45–05:00](https://youtu.be/b_yP7fhGwK8?t=285) · quadros 15–18 |

**Ensaiar de novo** limpa as quatro marcações e volta à tela 1 sem repetir a prática inteira. **Voltar ao início** encerra a sessão e abre a escolha de modos. Nenhuma marcação gera nota ou indicação de acerto.

### Tela 3 · Rever um capítulo e voltar

Reutilizar a cena, as legendas e os controles **Pausar**, **Continuar** e **Rever capítulo** de Aprender. Ocultar os atalhos para os outros capítulos. **Rever capítulo** reinicia somente o trecho escolhido, inclusive depois do último quadro. Para escolher outro trecho, usar **Voltar à conferência**, disponível desde o primeiro quadro.

Ao fim do capítulo, conservar o resultado na tela até uma ação da pessoa. O último quadro de HTTP oferece o retorno à conferência no lugar das ações finais da aula completa. Ao voltar, interromper a reprodução e restaurar as quatro marcações, a posição de leitura e o foco no botão **Rever trecho** que abriu a cena.

**Exemplo para Design e QA** — A pessoa marca DNS como *Expliquei* e TCP como *Quero rever*. Em TCP, abre a revisão e vê o IP já identificado. Após o ACK, a cena para em “Conexão estabelecida”. Ao voltar, TCP continua marcado como *Quero rever*. A pessoa pode mudar para *Expliquei* ou iniciar outro ensaio.

## Interação e acessibilidade

- Durante a fala, manter a pergunta estável. Ao conferir, revelar os pontos em ordem com uma transição breve. Um ícone e o texto da opção indicam a seleção, inclusive sem cor.
- No celular, empilhar os quatro pontos com rolagem vertical. Manter as ações junto ao ponto a que pertencem. Agrupar os controles por protocolo para que o leitor de tela identifique, por exemplo, “Rever trecho de TCP”.
- Preservar o foco visível, a preferência de som e o movimento reduzido. Ao reduzir o movimento, apresentar diretamente cada estado com texto e direção das mensagens.
- Manter as escolhas apenas na memória do ensaio atual. Refazer, sair, recomeçar a prática ou recarregar a página descarta as marcações.

## Critérios de aceite

| ID | Cenário de teste | Resultado esperado |
| --- | --- | --- |
| CA-01 | Concluir Praticar por acesso direto e depois pela aula completa. | Após a página exibida, aparece a mesma pergunta da abertura. A ação que encerrou o HTTP não abre a conferência. |
| CA-02 | Entrar e retornar ao ensaio. Aguardar e percorrer a tela com Tab e leitor de tela. | A pergunta integral, com `http://google.com`, recebe o foco e permanece disponível sem limite de tempo. Atalhos de protocolos, dicas e respostas ficam ausentes da tela, da ordem de foco e da árvore de acessibilidade. Não há solicitação de microfone. |
| CA-03 | Acionar **Conferir minha resposta**. | Surgem os quatro pontos da tabela, na ordem DNS, TCP, TLS e HTTP, todos sem marcação. O foco vai ao título da conferência. |
| CA-04 | Marcar, trocar e desfazer uma escolha em TCP, com DNS já marcado. | TCP tem no máximo uma opção ativa. DNS conserva a escolha. Não há nota, bloqueio nem classificação da fala. |
| CA-05 | Abrir cada trecho separadamente, aguardar o fim e acionar **Rever capítulo**. | Cada trecho começa no primeiro quadro indicado, para no último e reinicia isoladamente, sem atalhos para outros capítulos. TCP começa com o IP, TLS preserva as três confirmações juntas por pelo menos 5 s e HTTP mantém a rota protegida. |
| CA-06 | Voltar à conferência durante o SYN-ACK, durante uma pausa e após o fim de HTTP. | A cena e o som param. As escolhas, a posição de leitura e o foco retornam ao ponto de origem. Nenhuma animação atrasada muda a tela. |
| CA-07 | Acionar **Ensaiar de novo** com zero ou quatro escolhas e conferir novamente. | A pergunta volta sem pistas. A conferência seguinte começa vazia. Não é necessário refazer DNS, TCP, TLS e HTTP para repetir a fala. |
| CA-08 | Voltar à prática, recomeçar, sair para o início ou recarregar. | A etapa de destino corresponde à ação escolhida. Uma nova sessão começa sem escolhas anteriores e sem áudio pendente. |
| CA-09 | Repetir o percurso com mouse, teclado, toque e movimento reduzido, incluindo 320 × 568. | Os controles têm nomes acessíveis, foco visível e ativação independente. As opções continuam legíveis sem sobreposição nem rolagem horizontal. |
| CA-10 | Executar a [regressão do PBI-002](../tests/pbi-002.cjs) e conferir a aula fora da revisão. | Aprender mantém a reprodução contínua, a pausa, a troca entre capítulos e as ações finais. Praticar preserva o acesso direto, as dicas, a repetição e o reinício. |

## Limites e validação de produto

O conteúdo se restringe ao [trecho original de 02:30 a 05:00](https://youtu.be/b_yP7fhGwK8?t=150). Os pontos de conferência são sínteses em português, baseadas no [guia de Produto e Design](../output/pdf/02-Interviewfy-Guia-PO-Design.pdf) e nas [18 telas de referência](../output/pdf/01-Interviewfy-Telas.pdf). Os controles de ensaio são propostas de interação. Ficam fora deste PBI novas perguntas técnicas, gravação, transcrição, avaliação automática, pontuação e histórico persistente.

**Validação com pessoas** — Observar se a pessoa consegue responder antes de ver os pontos, localizar uma dúvida, rever o trecho correspondente e explicá-lo na segunda tentativa. Registrar onde precisou de ajuda. A marcação *Expliquei* representa a percepção da pessoa e, sozinha, não comprova aprendizagem.

## Evidências da entrega

O QA aprovou os dez critérios após a correção do foco em **Recomeçar prática**. As quatro revisões pararam nos quadros previstos. Na revisão de TLS, as três confirmações permaneceram juntas por 5,74 s. Em 320 × 568, a saída durante o SYN-ACK em reprodução ou em pausa restaurou o foco, a rolagem e as escolhas. A revisão não deixou áudio nem animações em execução.

O QA verificou a árvore de acessibilidade do Chrome e os eventos do Web Audio. A validação não incluiu celular físico, uso humano de leitor de tela ou escuta em alto-falantes.

| Tamanho da janela | Capturas do Chrome |
| --- | --- |
| 1280 × 720 | [Ensaio oral](../output/qa-pbi-003/1280-oral.png) · [Conferência](../output/qa-pbi-003/1280-check.png) |
| 320 × 568 | [Pergunta sem pistas](../output/qa-pbi-003/320-oral.png) · [Conferência com rolagem](../output/qa-pbi-003/320-check.png) · [Fim da revisão de HTTP](../output/qa-pbi-003/320-end18.png) |

Os [testes de ensaio](../tests/pbi-003.cjs) passaram em 1280 × 720, 390 × 844 e 320 × 568. A suíte acelera as animações em seis vezes para verificar as transições, as marcações, a pausa, os quatro finais de capítulo, a repetição, a volta à conferência e o reinício. Ela inspeciona a árvore de acessibilidade em busca de pistas durante a fala.

A [regressão de Aprender e Praticar](../tests/pbi-002.cjs) passou em tempo real com mouse, teclado e toque simulado. Para repetir os testes com Node.js, Chrome e Playwright disponíveis, execute `node tests/pbi-002.cjs` e `node tests/pbi-003.cjs` na raiz do projeto.

## Parecer do PO

O PO aceitou os dez critérios funcionais. Na revalidação, as duas suítes passaram executadas separadamente. A execução simultânea apresentou falhas de tempo na suíte acelerada. A validação com pessoas continua em aberto.

Hoje, **Quero rever** registra uma dúvida e **Rever trecho** reproduz a explicação. O [PBI-004 · Praticar os trechos que marquei](PBI-004-praticar-selecionados.md) propõe permitir que a pessoa também refaça as decisões desses trechos antes de ensaiar de novo.
