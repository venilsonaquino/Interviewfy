# QA do PBI-004 · Missão, Livre e Aprender

**Rodada independente de 17 e 18/12/2026** · [Especificação e critérios](PBI-004-praticar-selecionados.md) · [Abrir o Interviewfy](../index.html)

**Parecer final de 18/12/2026 — aprovado no escopo testado.** Os cinco achados foram corrigidos e verificados em português e inglês. O motor passou nas 36 configurações e a interface nos 13 cenários do laboratório em uma única execução. Não restaram bloqueios de QA entre os casos avaliados. Abaixo preservamos os resultados iniciais para reprodução e o [reteste final](#reteste-final-das-correções) com as evidências de encerramento.

## Ambiente e método

Chrome 159.0.8154.59 no Windows, Playwright 1.62.1 e Node.js 22.23.2. A aplicação foi aberta localmente por `index.html`. Usamos 1280 × 720 com mouse, 390 × 844 e 320 × 568 com toque emulado, além de 320 × 568 com teclado, movimento reduzido e áudio desligado. A cobertura incluiu português do Brasil e inglês dos EUA.

- **Exploração manual no Chrome.** Escolhemos os percursos e observamos as telas em tempo real pelo Playwright. Usamos controles visíveis, arraste, toque, Tab e Enter. Conferimos o conteúdo visual, a rolagem, a posição do foco e o texto antes e depois das ações.
- **Verificação automatizada.** Usamos o relógio controlado para as fronteiras de 1.490, 1.500 e 3.000 ms, a distribuição por intervalo e a repetição. Os testes de gesto usaram eventos do mouse e toque emulado. O motor foi testado separadamente.

## Achados da rodada inicial

O ponto de partida é **Desafio 2 → Praticar**. Cada cenário começa em uma sessão nova.

| ID e severidade | Passos | Esperado | Observado |
| --- | --- | --- | --- |
| QA-01 · Alta · NOVO-08 | Em Missão, iniciar V1. Após a pausa automática, marcar 480p e 720p, responder CPU e abrir **Rever**. | Identificar 1080p no núcleo, 480p e 720p na fila. Separar a distribuição atual dos intervalos anteriores. | Em 320 × 568, a única fita trazia 480p e 720p sob “Núcleo 1”. O texto dizia que as outras duas conversões esperavam, sem nomeá-las. A omissão de 1080p permite interpretar a resposta ao contrário. |
| QA-02 · Alta · NOVO-11 | Em Livre, manter um núcleo, preparar três vídeos e iniciar. Focar **+2** com teclado, pressionar Enter e esperar cerca de 1,7 s. | Manter a fila aberta e o foco no controle de expansão enquanto ele existir. Novo Enter deve recolher a lista. | A fila permaneceu aberta, mas o foco passou de `summary` para `body` na redistribuição. Foi preciso localizar o controle novamente. |
| QA-03 · Média · NOVO-16 | Em Livre, instalar oito núcleos, enviar um vídeo e abrir **Ver CPU**. Repetir com quatro núcleos. | Explicar que se trata do exemplo fixo de um e três núcleos com a mesma RAM. Distinguir a CPU instalada na bancada. | “Comparar o mesmo lote” exibia apenas um e três núcleos. A conta estava correta e a CPU instalada permanecia intacta, mas a tela não explicava por que ela havia sumido da comparação. |
| QA-04 · Média · NOVO-10 e 16 | Abrir uma comparação. Acionar **Avançar um intervalo** três vezes e novamente uma quarta vez. | Ao final dos três intervalos, sinalizar o fim e oferecer repetição ou desabilitar o avanço. | O quarto acionamento manteve o texto, as fitas e as barras idênticos. O botão continuou habilitado sem informar que o exemplo terminara. |
| QA-05 · Baixa · NOVO-11 e 14 | Em 320 × 568, instalar oito núcleos, iniciar três vídeos, pausar no pico e conferir a entrada e o monitor. | Relacionar a chegada à mudança de uso da CPU sem perder o contexto da fila. | A bandeja começou em aproximadamente 316 px e os medidores em 1.495 px. O resumo de tarefas permaneceu junto à entrada, como exigido, mas o aluno precisa rolar mais de duas alturas de tela para ver o pico. É uma melhoria de leitura no celular. |

## Encaminhamento ao PO, UX/UI e Dev

| Achado | Parecer e encaminhamento |
| --- | --- |
| QA-01 | O PO recomendou corrigir antes da publicação. **Rever** deve exibir a distribuição decisiva, com 1080p em execução e 480p e 720p aguardando. Design e Dev receberam os passos para reprodução. |
| QA-02 | O PO recomendou corrigir antes da publicação. Manter o foco na expansão durante a redistribuição. Se a expansão deixar de existir, mover o foco ao resumo da fila. Design e Dev receberam o cenário. |
| QA-03 | PO, Design e Dev recomendaram identificar a comparação como exemplo didático de um e três núcleos, exibir a capacidade realmente instalada e orientar como comparar o próprio servidor. |
| QA-04 | PO, Design e Dev recomendaram sinalizar o intervalo atual e oferecer **Rever os 3 intervalos** no último passo, mantendo o foco. |
| QA-05 | UX/UI recebeu as medidas de rolagem. Sugerida avaliação de um resumo de CPU junto à entrada em telas estreitas. |

O documento especifica a comparação fixa de um e três núcleos. O comportamento do motor está conforme essa regra. QA-03 aponta uma lacuna de comunicação da especificação. QA-01 exige que a evidência de uma conquista seja inequívoca, inclusive se já houver histórico. QA-02 explicita que manter a lista expandida também exige preservar a interação por teclado.

## Evidência das jornadas manuais

- **Livre, 1280 × 720.** Abrimos o servidor em repouso, instalamos oito núcleos, iniciamos V1 e seguramos V2 sobre a entrada. A prévia indicou 6/8 e fila zero enquanto o monitor ainda mostrava 3/8 e 38% no pico. Depois de soltar V2 e enviar V3, a pausa mostrou oito trilhas ocupadas e V1 · 1080p na fila. Abrir o interior exibiu as fitas anteriores.
- **Missão, 320 × 568.** Na primeira pergunta escolhemos RAM. A dica informou 0,4 GB livres no pico. A resposta correta liberou a próxima missão e revelou QA-01 em **Rever**. Na segunda missão, instalar só 2 GB adicionais aumentou a folga de 0,4 para 2,4 GB. A comparação manteve 30 intervalos nos dois lados.
- **Missão, 1280 × 720.** Avançamos até a quarta missão. No pico, a CPU mostrava 100%, com três trilhas ocupadas e nenhuma espera. A resposta “Não” e a evidência da fila vazia liberaram **Rever**, que mostrou as três resoluções. Na quinta missão, enviamos V2 durante V1 e observamos a pausa por congestionamento, com três tarefas em execução e três aguardando.
- **Aprender, 390 × 844.** Abrimos a primeira previsão, aguardamos, iniciamos as três consultas e conferimos as duas réguas. Vimos 6,0 s e 2,0 s com os mesmos preços. Na segunda previsão, as três resoluções aguardavam. Pausamos com 720p em execução e barras em 20%, 14% e 0%, na ordem 480p, 720p e 1080p.

## Cobertura inicial de Praticar

| Critério | Resultado desta rodada |
| --- | --- |
| NOVO-01 | Aprovado. Um núcleo, 4 GB, 1 GB em uso, CPU em 0%, sem vídeos. Alternar modos e reiniciar uma sessão preservou a outra. |
| NOVO-02 | Aprovado. Recuar, cancelar ou soltar fora não criou vídeos. Reutilizar a miniatura criou identificadores diferentes e três tarefas por envio, sem requisição de upload. |
| NOVO-03 | Aprovado. As distribuições ocuparam 3/8, 6/8 e 8/8 núcleos. Filas de 0, 0 e 1. V1 · 1080p saiu da fila na passagem seguinte. |
| NOVO-04 | Aprovado. As 11 linhas da tabela de referência coincidiram com a tela. O motor passou nas 36 combinações de carga e capacidade. |
| NOVO-05 | Aprovado. Uma e duas entradas com três núcleos atingiram 100%. Só a fila persistente gerou congestionamento. Seis núcleos eliminaram a espera. |
| NOVO-06 | Aprovado. Totais de 5, 7, 10 e 12 GB, recusa de 13 GB e remoção confirmada. Quatro módulos de 1 GB totalizaram 8 GB. |
| NOVO-07 | Aprovado. A troca de CPU aos 1.490 ms reiniciou o intervalo. A RAM manteve o relógio. A pausa preservou o trabalho consolidado. |
| NOVO-08 | Com ressalva QA-01. As cinco conquistas, respostas incorretas e repetição funcionaram. Oito núcleos eliminaram a fila na última missão, mas só seis concluíram o objetivo. |
| NOVO-09 | Aprovado. Seis vídeos geraram 18 tarefas. O sétimo foi recusado. As seis entregas foram únicas e a repetição preparou V7 a V12 com o hardware preservado. |
| NOVO-10 | Com ressalva QA-04. Comparação e ensaio preservaram sessão, pausa e foco. A pergunta ficou sem pistas, a conferência mostrou os três pontos e a repetição ocultou as respostas. |
| NOVO-11 | Com ressalvas QA-02 e QA-05. As ações por mouse, teclado e toque e a troca de idioma preservaram a configuração. A atualização da fila expandida perdeu o foco. |
| NOVO-12 | Aprovado nos percursos testados. A navegação cancelou a prévia, preservou os envios confirmados na troca de modo e limpou a carga ao sair. As regressões passaram. |
| NOVO-13 | Aprovado. Arrastar V2 durante V1, recuar, voltar e enviar V3 rapidamente gerou três recebimentos e nove tarefas distintas. O relógio avançou durante o gesto. |
| NOVO-14 | Aprovado na simulação. Oito LEDs, fase, ventoinha, gráfico e trilhas ficaram estáveis em pausa. Na retomada, V1 · 1080p passou ao primeiro núcleo e V1 · 720p aguardou. Ver QA-05 sobre leitura no celular. |
| NOVO-15 | Aprovado. A repetição reiniciou a carga uma vez após o repouso. Um envio manual na segunda espera deixou apenas o novo vídeo preparado até **Iniciar**. |
| NOVO-16 | Com ressalvas QA-03 e QA-04. Com 12 GB, um e três núcleos chegaram a 100%, com duas e zero tarefas na fila e totais de 30 e 10 intervalos. O primeiro passo moveu uma e três barras, respectivamente. |
| NOVO-17 | Aprovado. V2 chegou aos 1.490 ms. Aos 1.500 ms, cada saída de V1 estava em 10% e as de V2 em 0%. Aos 3.000 ms, estavam em 20% e 10%. |

## Aprender e regressões

| Critérios | Resultado |
| --- | --- |
| CA-01 a CA-03 | Aprovados. Busca sequencial em 6 s, menor preço de R$ 229,90 no Mercado Livre, previsões estáveis e segunda execução de 2 s na mesma escala. |
| CA-04 e CA-05 | Aprovados. Alternância em um núcleo, instantâneo de 60%, 60% e 54% e três saídas simultâneas chegando a 100%. |
| CA-06 e CA-07 | Aprovados. Pergunta focada, três pontos após a conferência, revisões isoladas e restauração de foco e leitura. |
| CA-08 e CA-09 | Aprovados. Pausa, continuação, repetição, saída, idioma e três tamanhos de janela passaram nos perfis da suíte. |

Para reproduzir os testes na raiz do projeto, disponibilize Chrome, Node.js e Playwright. Os seguintes comandos passaram nesta rodada.

~~~sh
node tests/lab-engine.cjs
node tests/lab.cjs
node tests/pbi-004.cjs
node tests/pbi-002.cjs
node tests/pbi-003.cjs
node tests/pbi-005.cjs
~~~

### Primeira reexecução de 18/12/2026

O motor passou novamente nas 36 configurações. Na reexecução concorrente da suíte de interface, oito cenários passaram. Os três perfis de toque atingiram o timeout de 6 s no primeiro acionamento de **Desafio 2**, antes de entrar no laboratório.

Reexecutados individualmente com a mesma lógica da suíte, por meio de uma cópia temporária em memória, os três passaram.

- Arraste em 390 × 844, PT-BR.
- Arraste em 320 × 568, EN-US.
- Controles em 390 × 844, PT-BR.

Os 11 cenários foram cobertos com sucesso entre as execuções. Nessa etapa, os cinco achados ainda aguardavam correção.

## Reteste final das correções

Em 18/12/2026 repetimos os percursos no Chrome e adicionamos dois cenários a [tests/lab.cjs](../tests/lab.cjs), um por idioma em 320 × 568. Cada um cobre os cinco achados. Limitamos a três os testes simultâneos com relógio controlado e executamos os perfis de toque em sequência, mantendo o limite de 6 s por ação. Os 13 cenários passaram na mesma execução, sem repetição. O [teste do motor](../tests/lab-engine.cjs) passou nas 36 configurações.

| Achado | Resultado verificado |
| --- | --- |
| QA-01 · Encerrado | Em **Rever** na primeira missão, 1080p aparece no núcleo e 480p e 720p aparecem na fila. A fita dos dois intervalos anteriores possui título próprio. Em 320 × 568, mudar o idioma durante a revisão preservou a distribuição e distinguiu o histórico. |
| QA-02 · Encerrado | Com um núcleo e três vídeos, abrimos **+2** por Enter. Após 1,7 s em tempo real, o foco, a expansão e a rolagem foram mantidos. Outro Enter recolheu a lista. Com relógio controlado, a atualização respeitou o foco em outro controle. Quando voltamos à fila, o foco acompanhou a mudança para **+1** e passou ao título da fila quando o expansor desapareceu. |
| QA-03 · Encerrado | Usamos 12 GB de RAM com quatro núcleos em 1280 × 720 e oito em 320 × 568. **Ver CPU** identifica o exemplo de um e três núcleos e mostra a CPU instalada separadamente. **Comparar** usa a capacidade instalada. A memória livre no pico aparece como 8,4 GB em português e 8.4 GB em inglês. A volta preservou a configuração e a pausa. |
| QA-04 · Encerrado | Nas duas comparações, o indicador avançou de 0/3 até 3/3. Ao final, **Rever os 3 intervalos** manteve o foco. Enter voltou a 0/3 e zerou as barras. Avançamos novamente até 3/3. O exemplo manteve os totais de 30 e 10 intervalos. Ao fechar, o foco voltou ao controle de origem. |
| QA-05 · Encerrado | Com três vídeos e oito núcleos, pausamos no pico. O resumo indicou CPU em 100%, oito tarefas em execução e uma na fila. Em 320 × 568, ocupou a faixa vertical de 515 a 548 px sem rolagem. Em 390 × 844, ficou entre 528 e 561 px. Em ambos, segurar a quarta miniatura sobre a entrada manteve a leitura visível e distinta da previsão. Cancelar o toque preservou os três vídeos. Na retomada, o estado de congestionamento e o uso da CPU coincidiram com o monitor. |

As ressalvas dos critérios NOVO-08, NOVO-10, NOVO-11, NOVO-14 e NOVO-16 foram encerradas. A execução em sequência dos perfis de toque evitou a falha de abertura observada na primeira reexecução. A causa daquela falha sob concorrência não foi isolada.

Após a aprovação de QA, foram reexecutadas as regressões PBI-002, PBI-003, PBI-004 e PBI-005. As quatro suítes terminaram com código de saída zero.

**Limites.** O toque foi emulado no Chrome. A verificação de acessibilidade usou teclado, foco e árvore de acessibilidade. Faltam celular físico, leitor de tela externo, avaliação de áudio em alto-falantes e observação de alunos. O parecer não comprova aprendizagem.
