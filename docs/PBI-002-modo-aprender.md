# PBI-002 · Aprender como a URL vira uma página

**Interviewfy · Desafio 1 · Programador JR**  
**Situação** — Implementado, aprovado pelo QA e aceito pelo PO em 15/12/2026.

**Entrega** — [Abrir o Interviewfy](../index.html) · [Consultar os testes](../tests/pbi-002.cjs)

## Resultado da validação

**Parecer do PO** — Os nove critérios atendem ao escopo de Aprender. A revisão considerou a implementação, a suíte de testes e as sete capturas do QA. Na revalidação, os três perfis de interação passaram. Uma verificação complementar no Chrome confirmou os cinco pares de domínio e IP na ordem do vídeo e a troca de TCP para HTTP durante o envio de SYN. O HTTP seguiu pelos quadros 15 a 18 sem interferência da etapa cancelada.

**Próximo item recomendado** — [PBI-003 · Ensaiar a resposta de entrevista sem pistas](PBI-003-ensaio-oral.md). Hoje, o convite para falar ao fim de Praticar ainda exibe os nomes dos protocolos. O próximo item propõe ocultar essas pistas até a pessoa decidir conferir a própria resposta.

Os nove critérios funcionais passaram no Chrome. O QA acompanhou os 17 quadros de Aprender em cerca de 97 segundos, sem intervenção. A duração é própria da demonstração. As referências de 02:30 a 05:00 indicam a origem do conteúdo.

| Critérios | O que o QA verificou | Evidência |
| --- | --- | --- |
| CA-01 e CA-02 | O foco inicial fica em Aprender. Tab leva a Praticar. A reprodução segue da pergunta à página em quatro capítulos. | [Escolha do modo](../output/qa-pbi-002/01-abertura.png) |
| CA-03 a CA-05 | O DNS destaca a linha de google.com. A pausa de 6,1 s no SYN-ACK manteve mensagem, legenda e progresso imóveis. A retomada concluiu a troca uma vez. Ao saltar para HTTP em pausa, a rota estava protegida e o GET aguardou Continuar. | [Troca TCP](../output/qa-pbi-002/02-tcp.png) |
| CA-06 | O ajuste de posição da captura reduziu a diferença vertical de 17 px para 1 px em 320 × 568. As três confirmações ficaram visíveis juntas por mais de 5,7 s, inclusive com movimento reduzido. | [Antes](../output/qa-pbi-002/03-captura.png) · [Certificado](../output/qa-pbi-002/04-certificado.png) · [Depois](../output/qa-pbi-002/05-protecao.png) · [Confirmações](../output/qa-pbi-002/06-confirmacoes.png) |
| CA-07 e CA-08 | O GET, o processamento, o retorno do HTML e a página foram exibidos em ordem. Rever desde o início retornou à pergunta. A prática começou limpa nos dois caminhos e terminou com o convite à resposta oral. | [Final da aula](../output/qa-pbi-002/07-final.png) |
| CA-09 | Os fluxos passaram com mouse, teclado e toque simulado. A inspeção complementar de layout percorreu 15 tamanhos de janela, de 320 × 568 a 1440 × 900. Após o ajuste dos quadros 07–09, a distância mínima entre a mensagem e os marcadores do TCP foi de 23 px em 768 × 650 e 19 px em 800 × 600. | [Teste de regressão](../tests/pbi-002.cjs) |

**Como repetir os testes** — Com Node.js, Chrome e o módulo Playwright disponíveis, executar `node tests/pbi-002.cjs` na raiz do projeto. O teste abre o arquivo local e acompanha o tempo real das animações. A aplicação funciona diretamente pelo `index.html`, sem essas dependências de teste.

**Limite da validação** — Os testes verificaram o comportamento da interface. A aprendizagem precisa ser observada com pessoas estudando. O toque foi simulado no Chrome.

## Por que fazer agora

O modo **Praticar** já pede que a pessoa encontre um domínio na tabela de DNS e escolha quem envia cada mensagem. Quem ainda desconhece o percurso precisa poder observá-lo antes da primeira tentativa.

**História de usuário**  
Como pessoa que se prepara para uma entrevista de programação júnior, quero acompanhar a viagem de uma mensagem entre o navegador e o servidor e rever os trechos difíceis, para depois explicar o percurso em voz alta e tentar reproduzi-lo por conta própria.

**Resultado esperado** — Ao terminar, a pessoa consegue dizer para que serviu cada etapa e apontar quem enviou as três mensagens do TCP. Para verificar essa hipótese, observar uma primeira prática após a demonstração e ouvir a resposta à pergunta original. Registrar em quais pontos a pessoa precisou rever a cena ou pediu ajuda.

### Parecer sobre a entrega anterior

O PO aceitou o escopo funcional de [Praticar](../index.html) por inspeção. A execução no Chrome passou em 1280 × 720 com mouse, 390 × 844 com toque simulado e 320 × 568 com teclado e movimento reduzido. O percurso incluiu erros e dicas, repetição, interrupção de animações, retorno entre capítulos, reinício e a pergunta oral no final.

**Ponto de atenção** — Com movimento reduzido, as três confirmações de TLS ficaram juntas na tela por cerca de 1,1 s. É possível rever a sequência, mas a leitura pode ser difícil. O critério CA-06 trata desse risco em Aprender. A eficácia pedagógica ainda depende de observação com pessoas estudando.

## Jornada implementada

1. **Abertura.** Manter a pergunta original e o navegador no centro. Oferecer **Aprender** com a descrição “Acompanhe o caminho da mensagem” e **Praticar** com “Escolha o próximo passo”. Quem já conhece o desafio pode ir direto à prática.
2. **Demonstração.** Ao escolher Aprender, contextualizar a pergunta e iniciar a cena. A pessoa assiste aos quatro capítulos em sequência, sem precisar responder. Mostrar o capítulo ativo no topo, a troca no centro e uma frase curta em português junto aos controles.
3. **Revisão.** A pessoa pode pausar, continuar, rever o capítulo ou navegar entre os quatro capítulos. Ao rever TCP, conservar o IP do DNS, apagar as três marcas de envio e começar de novo pelo SYN. Se a demonstração estiver pausada, manter a pausa no primeiro quadro do capítulo escolhido até a pessoa acionar **Continuar**.
4. **Encerramento.** Parar na página exibida. **Rever desde o início** volta à pergunta e reinicia a demonstração. **Praticar agora** abre uma tentativa limpa na pergunta original, aguardando Enter. A troca de modo é sempre voluntária.

## Roteiro para Design e desenvolvimento

A fonte de conteúdo é o [vídeo de 02:30 a 05:00](https://youtu.be/b_yP7fhGwK8?t=150). Os tempos localizam a fonte. A duração de leitura na interface pode variar. Os números remetem às [18 telas de referência](../output/pdf/01-Interviewfy-Telas.pdf) e às páginas 3 a 6 do [guia de Produto e Design](../output/pdf/02-Interviewfy-Guia-PO-Design.pdf). Os 18 quadros formam uma cena contínua com quatro capítulos.

| Trecho e quadros | O que deve ficar claro | O que acontece na tela |
| --- | --- | --- |
| Abertura · 02:30–03:12 · 01–03 | A pergunta avalia a base em redes e a comunicação de ida e volta entre cliente e servidor. | Preservar a pergunta com `http://google.com` e a barra inicial com `google.com`. A animação mostra `https://google.com`, Enter, carregamento e destino desconhecido. |
| 1. DNS · 03:12–03:42 · 04–05 | O DNS funciona como uma agenda telefônica para localizar o endereço IP. | Recuar o navegador à esquerda. Mostrar o servidor à direita e os cinco pares de domínio e IP do vídeo. Realçar a terceira linha, devolver `142.250.79.46` ao navegador e identificar o servidor. |
| 2. TCP · 03:42–04:10 · 06–09 | As três mensagens estabelecem a conexão. | Navegador → servidor, **SYN** “quero conectar”. Servidor → navegador, **SYN-ACK** “recebi, estou pronto”. Navegador → servidor, **ACK** “recebi também”. Acender cada marca na chegada e confirmar a conexão só após a terceira. |
| 3. TLS · 04:10–04:45 · 10–14 | A captura muda após a verificação da identidade e a proteção da comunicação. | Mostrar Wi-Fi, provedor, roteador e a captura legível do exemplo. Apresentar o certificado de `google.com`, a identidade verificada, as chaves e o cadeado. Tornar a captura ilegível na mesma posição. Exibir as três confirmações antes do pedido. |
| 4. HTTP · 04:45–05:00 · 15–18 | O navegador pede a página e o servidor responde com HTML. | Enviar `GET / HTTP/1.1` e `Host: google.com` ao servidor. Mostrar o processamento. Trazer `HTTP/1.1 200 OK` e o HTML de volta pela rota protegida. Aproximar o navegador e parar na página do Google. |

**Direção visual** — Reutilizar os elementos de Praticar. Acompanhar a mensagem com a câmera, manter as duas pontas identificadas e sincronizar a legenda com a mudança visível. No TLS, manter a captura no mesmo lugar para facilitar a comparação. Som e cor complementam as setas e os rótulos.

**Limites de conteúdo** — Usar as grafias do vídeo sem acrescentar explicações de redirecionamento. Tratar os endereços como exemplos do recorte. Encerrar em 05:00. Ficam fora deste item novos assuntos, avaliação automática da fala, pontuação e alterações nas regras de Praticar.

## Critérios de aceite

| ID | Cenário e ação | Resultado verificável |
| --- | --- | --- |
| CA-01 | Abrir o desafio e escolher cada modo em visitas separadas. | A pergunta integral aparece nos dois caminhos. Na escolha de modo, o foco inicial fica em Aprender. Praticar está ao alcance do próximo Tab. Enter e Espaço ativam somente o botão em foco. |
| CA-02 | Escolher Aprender e aguardar sem interagir. | A abertura explica o objetivo da pergunta. DNS, TCP, TLS e HTTP seguem nessa ordem. O capítulo ativo acompanha a cena até a página exibida, sem exigir escolhas ou cliques para avançar. |
| CA-03 | Conferir DNS e TCP contra os quadros 04–09. | A tabela mantém os cinco pares e a ordem do vídeo. O IP correto aparece antes do SYN. Cada mensagem tem direção, rótulo e uma única chegada. A conexão só é confirmada após o ACK. |
| CA-04 | Pausar durante o SYN-ACK, aguardar mais que a duração da troca e continuar. | Mensagem, legenda, efeitos da troca e progresso param juntos. A retomada parte do ponto pausado e registra a chegada uma vez. |
| CA-05 | Rever TCP durante o ACK e trocar para HTTP antes de o novo SYN chegar. Repetir a troca com a reprodução pausada. | Rever reinicia o TCP com o IP conhecido e as três marcas vazias. A troca cancela a execução anterior, sem efeitos atrasados. HTTP abre com a rota protegida. Se havia pausa, o GET só sai após Continuar. Caso contrário, a reprodução segue. |
| CA-06 | Observar TLS em reprodução normal e com movimento reduzido. | O antes e o depois da captura são comparáveis. Após o cadeado, aparecem em ordem “Endereço IP identificado”, “Conexão estabelecida” e “Comunicação protegida”. As três ficam visíveis juntas por pelo menos 5 s antes do GET, com pausa disponível. |
| CA-07 | Acompanhar o pedido e aguardar o final. | O GET chega antes do processamento. A resposta e o HTML voltam antes da página. A tela final permanece até a pessoa escolher rever ou praticar. |
| CA-08 | Entrar por Praticar na abertura e, em outra tentativa, por Praticar agora após concluir Aprender. | Nos dois caminhos, a prática abre na pergunta com foco em **Pressionar Enter**. Somente uma nova ativação inicia a tentativa. Ao chegar ao DNS, nenhum domínio está marcado, nenhuma dica aparece e os capítulos posteriores continuam bloqueados. |
| CA-09 | Percorrer a demonstração no teclado, com toque e com movimento reduzido. | Foco visível e controles acessíveis. Sem zoom ou deslocamento no modo reduzido, a ordem das trocas permanece perceptível por texto, setas e marcas. Legendas e controles ficam legíveis sem sobreposição nem rolagem horizontal. |

## Roteiro de validação

- **PO e Design** conferem as sínteses em português, a ordem das mensagens e a comparação do TLS com o recorte. Avaliam o tempo de leitura proposto no CA-06.
- **Desenvolvimento e QA** verificam CA-01 a CA-09 em desktop e celular, incluindo 320 × 568. Registram uma execução contínua e outra com pausa, repetição e troca de capítulo.
- **Regressão de Praticar** cobre o acesso direto e a entrada após Aprender. Nos dois casos, errar mantém a etapa, rever não duplica mensagens e recomeçar limpa o progresso. O desafio termina com o mesmo convite à resposta oral.

