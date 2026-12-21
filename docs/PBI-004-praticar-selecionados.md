# PBI-004 · Desafio 2 — Concorrência e paralelismo

**Interviewfy · Programador JR**

| Modo | Situação | Experiência |
| --- | --- | --- |
| Aprender — Preveja e rode | Implementado e aprovado por PO, Design e QA em 16/12/2026 | Prever e assistir à comparação entre consultas e conversões. |
| Praticar — laboratório inicial | Implementado e aprovado por PO, Design e QA em 17/12/2026 | Manipular componentes de um servidor simulado, observar a execução e explicar o gargalo. |
| Praticar — Missão e Livre | Implementado. Cinco correções do QA exploratório aprovadas pelo PO, UX/UI e QA após reteste independente. | Arrastar vídeos, variar a demanda e investigar a fila. |

## Aprender · Jornada aprovada

No [Interviewfy](../index.html), a entrada **Desafio 2 · Preveja e rode** oferece **Aprender** e **Praticar**. A pessoa pode começar por qualquer um deles. O Desafio 1 mantém seu próprio fluxo.

No ComparaJá, a busca por “fone bluetooth” consulta Amazon, Mercado Livre e Magazine Luiza em sequência. A pessoa prevê o efeito de iniciar as consultas independentes juntas e aciona a comparação. As réguas mostram 6 s e cerca de 2 s no mesmo núcleo. As chamadas iniciam as consultas e `Promise.all` aguarda as respostas. O Mercado Livre mantém o menor preço, R$ 229,90.

A segunda previsão precede a conversão de um vídeo em 480p, 720p e 1080p. A fita mostra a alternância em um núcleo e, depois, três trilhas simultâneas. A pergunta oral compara os dois exemplos. A conferência permite rever isoladamente as cenas 3, 5 e 6 e recuperar foco e rolagem. As previsões aguardam comando, sem cronômetro de resposta. A pausa, a retomada e a repetição continuam disponíveis. Consulte o [roteiro aprovado de nove quadros, incluindo a adaptação para celular](../output/pdf/03-Interviewfy-Preveja-e-rode.pdf).

## Praticar · Assuma o servidor — Missão e Livre

O modo **Praticar** já abre a escolha entre **Missão** e **Livre**. Os critérios abaixo descrevem essa implementação. Os registros históricos ao final se referem às versões anteriores.

**História** — Como candidato a uma vaga de programação, quero enviar vídeos a um servidor, observar o trabalho que se acumula e experimentar componentes para explicar quando há espera por CPU e por que um pico de 100% pode coexistir com fila vazia.

**Fonte** — O [recorte de 06:40 a 09:25](https://youtu.be/b_yP7fhGwK8?t=400) contrasta consultas independentes com processamento de vídeo. O laboratório parte de 08:22–09:25, com 480p, 720p e 1080p, alternância em um núcleo e execução simultânea em três. Os percentuais da cena são um instante. Múltiplos vídeos, demais CPUs, RAM, fases, tempos, cores, limites, missões e regras de fila são propostas de simulação. Exibir “Simulação didática” no monitor. Sem upload, telemetria real, estimativa de desempenho ou instruções para trocar hardware físico em funcionamento.

### Tela 1 · Escolha a experiência

**Desafio 2 → Praticar** abre duas opções com o mesmo destaque. **Missão** oferece cinco desafios em sequência. **Livre** abre a bancada inteira, sem objetivos obrigatórios. A pessoa pode entrar em qualquer modo sem concluir Aprender. No primeiro acesso, o servidor está pronto, com um núcleo, 4 GB, CPU a 0%, 1 GB de RAM em uso e zero vídeos. A primeira instrução é “Arraste um vídeo para dentro do servidor”. Após o encaixe, destacar **Iniciar**. É possível preparar vários envios antes de dar play, conforme o cenário.

**Trocar modo** suspende a sessão e permite voltar ao mesmo ponto. Guardar separadamente as duas sessões enquanto Praticar estiver aberto. **Reiniciar** limpa vídeos, fila e histórico da experiência atual e restaura a configuração inicial da missão corrente ou do Livre. **Voltar ao início** encerra as duas sessões e cancela relógios, gestos, animações e sons.

### Tela 2 · Bancada, servidor e monitor

Manter no mesmo campo visual o vídeo que a pessoa segura, a entrada do servidor e o resumo da carga. A bancada contém miniaturas fictícias e reutilizáveis com ícone de reprodução, CPUs de **1, 2, 3, 4, 6 e 8 núcleos** e RAM de **1, 2 e 4 GB**. O gabinete distingue entrada de vídeo, soquete e quatro bancos. O monitor mostra vídeos ativos e entregues, conversões em execução e em espera, uso de CPU, RAM usada, livre e total. Um seletor por vídeo revela as três barras sem ocultar os totais. Capacidade e demanda podem mudar durante a execução.

#### Animação prioritária · Da miniatura à entrega

A pessoa deve conseguir apontar onde está seu vídeo, qual resolução está avançando e qual aguarda um núcleo. A bandeja de vídeos fica ao alcance da entrada. No celular, manter visíveis a entrada, o item arrastado e a contagem de tarefas durante o gesto, mesmo se o gráfico completo estiver fora da tela. O foco visual segue sempre o último envio, sem deslocar a área sob o dedo.

1. **Segurar.** A miniatura se eleva da bancada com sombra, ganha contorno e acompanha o ponto de contato sem saltar para o centro. A origem continua disponível. Somente a entrada de vídeo se ilumina para esse gesto. O processamento em curso continua.
2. **Mirar.** A entrada se abre, mostra a silhueta e antecipa “+1 vídeo · +3 conversões”. Ao recuar, a porta fecha e a prévia desaparece. Não alterar a carga antes da soltura.
3. **Soltar dentro.** A miniatura desliza para dentro, a porta pulsa e o servidor atribui um identificador crescente, por exemplo V2. Um pulso segue até a fila. A miniatura se desdobra em três cartões rotulados V2 · 480p, V2 · 720p e V2 · 1080p, unidos pela mesma identidade visual. Registrar os três uma única vez na soltura. A animação ilustra o estado já registrado.
4. **Ver a reação.** Em **Pronto**, os cartões ficam em “Preparados” até **Iniciar**. Durante a execução, o envio entra na fila sem novo play. A cada chegada, deslocar os cartões, animar a contagem anterior → atual e marcar o evento no gráfico. Na distribuição, conectar cada cartão atendido ao respectivo núcleo. Se três núcleos estiverem ocupados, o segundo vídeo acrescenta três conversões à fila mesmo com a CPU já em 100%. O destaque migra para a fila, o medidor respeita o teto de 100% e o cooler segue a carga real da simulação.
5. **Acompanhar a entrega.** Cada passagem deixa um bloco na fita do núcleo e avança a barra correspondente. Uma tarefa incompleta retorna ao fim da fila. Uma concluída recebe um visto. Ao completar as três, reunir as saídas numa miniatura em **Entregues**. Quando o último vídeo termina, desacelerar a ventoinha, esvaziar a fila, retornar ao repouso e preservar os resultados.
6. **Cancelar.** Soltura fora do alvo, peça incompatível, Esc ou perda de captura devolvem a cópia à origem. Explicar o motivo em texto, sem pulso de sucesso, duplicação ou alteração de carga. Aceitar um gesto por vez. Envios consecutivos válidos têm identidades distintas, ainda que a animação anterior esteja terminando.

**Ritmo sugerido para o protótipo** — Elevar a miniatura em 120 ms, acompanhar o gesto continuamente, encaixar em 180 ms e desdobrar as três saídas em até 300 ms. Ao passar sobre a entrada, a prévia reage mesmo se a pessoa mudar de ideia antes do fim da animação. Cada soltura válida atualiza o estado no mesmo instante. Se outro envio chegar, manter a sequência de identificação e agrupar efeitos visuais sem esconder a nova origem. A simulação nunca espera o fim de um efeito. Ao pausar, congelar as trajetórias de processamento. Ao trocar de vista, preservar envios confirmados e descartar apenas prévias.

**Hardware** — Repetir o gesto de pegar, prever, soltar e encaixar. Mostrar total anterior e futuro antes de aplicar. Alinhar e travar a peça, devolver a substituída à bancada e ligar o encaixe ao indicador por um pulso. CPU única obrigatória. RAM fixa de 4 GB mais quatro bancos removíveis, máximo de 12 GB. Permitir módulos repetidos, troca direta em banco ocupado e retirada para a bancada ou por botão. Calcular o limite descontando a peça substituída. Explicar capacidade excedida, peça idêntica ou ausência de banco livre para expansão. A RAM já atende à carga modelada. Adicioná-la aumenta a folga e mantém o trabalho por intervalo.

### Regras comuns de execução

- Um vídeo aceito gera três tarefas na ordem 480p, 720p e 1080p. Cada uma precisa de dez passagens de 10 pontos percentuais e ocupa no máximo um núcleo por intervalo. Em **Pronto**, mostrar as conversões preparadas, sem contá-las como fila de CPU. Habilitar **Iniciar** com pelo menos um vídeo. Após uma entrega final, o próximo envio manual prepara uma nova rodada. Envios durante um intervalo entram no fim da fila e disputam CPU na próxima distribuição. Não interromper a passagem em curso.
- **Reservar no início e creditar no fim.** Ao iniciar cada intervalo de 1,5 s, guardar a lista ordenada de tarefas atendidas, no máximo uma por núcleo. Separar essa lista da fila. No fim, creditar apenas as reservadas, retirar as concluídas e recolocar as incompletas depois de quem esperava, na ordem dos núcleos. Redistribuir. A fila conta apenas as conversões aguardando. Uma entrada durante a pausa fica pendente até continuar, sem alterar a lista já reservada. Distinguir a prévia do trabalho efetivamente realizado.
- Trocar CPU devolve as tarefas em curso à frente na mesma ordem, preserva os percentuais consolidados e inicia um intervalo inteiro com a nova capacidade. Em pausa, apenas prever. RAM e envios adicionais não reiniciam o relógio. **Pausar** durante a execução congela processamento, amostras, deslocamentos de tarefas e som, mantendo a montagem e o envio disponíveis. **Continuar** retoma o tempo restante. Se a CPU mudou, começar o novo intervalo inteiro.
- O monitor usa três amostras de 0,5 s por intervalo. Para que o experimento seja reproduzível, propõe-se a mesma sequência em cada intervalo. Na **leitura**, a demanda de CPU é de 60% e a RAM em uso é de 2,4 GB. Na **conversão**, 100% e 3,6 GB. Na **gravação**, 70% e 2,8 GB. Multiplicar a demanda de CPU pela fração de núcleos ocupados e arredondar o resultado ao inteiro mais próximo apenas na tela. Em repouso, CPU a 0% e RAM em 1 GB. Para isolar o efeito da CPU, o exercício modela uma área de memória compartilhada e ignora o custo de armazenar a fila. Na mesma fase, mais vídeos podem aumentar o uso de CPU e a fila mesmo sem mudar o uso de RAM.
- Separar **Uso alto** e **Saúde do servidor**. CPU ou RAM a partir de 90% recebem indicador vermelho e aviso textual no próprio recurso. O servidor mostra **Sem espera** com fila zero, **Em espera** com fila positiva e **Congestionado** após dois intervalos completos consecutivos iniciados com fila positiva e todos os núcleos ocupados. Remover o aviso ao zerar a fila. Não contar pausas, trocas de peças ou amostras como intervalos extras. Em repouso, exibir **Pronto**. Esse limiar é uma convenção do exercício.
- Proposta de limite visual de seis vídeos pendentes ou em processamento. Ao tentar o sétimo, devolver a peça e informar “Aguarde uma entrega para enviar outro vídeo”. Entregues liberam capacidade. Com muitos cartões, mostrar os primeiros e “+N”, com expansão acessível da fila completa.

#### Referência para Design e QA

Lotes novos preparados antes de **Iniciar**. Valores no pico da primeira distribuição, antes de qualquer conclusão. Um vídeo com um núcleo leva 30 intervalos simulados. Com dois, leva 15. Com três ou mais, leva 10. Manter a mesma carga e a mesma RAM ao comparar CPUs.

| Vídeos | Núcleos | Tarefas | Em execução | Na fila | Pico de CPU |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | 3 | 1 | 2 | 100% |
| 1 | 2 | 3 | 2 | 1 | 100% |
| 1 | 3 | 3 | 3 | 0 | 100% |
| 1 | 4 | 3 | 3 | 0 | 75% |
| 1 | 6 | 3 | 3 | 0 | 50% |
| 1 | 8 | 3 | 3 | 0 | 38% |
| 2 | 3 | 6 | 3 | 3 | 100% |
| 2 | 4 | 6 | 4 | 2 | 100% |
| 2 | 6 | 6 | 6 | 0 | 100% |
| 2 | 8 | 6 | 6 | 0 | 75% |
| 3 | 8 | 9 | 8 | 1 | 100% |

Exemplo ao vivo com três núcleos. Preparar V1 e clicar em **Iniciar**. Soltar V2 antes de fechar o primeiro intervalo. A fila passa de zero a três. Ao fechar, V1 fica em 10/10/10 e V2 em 0/0/0. V2 ocupa os núcleos e V1 espera. Após o segundo intervalo, ambos têm 10/10/10. Trocar para seis núcleos nesse ponto. Após uma passagem completa, ambos têm 20/20/20 e a fila está vazia.

#### Cena de referência · A terceira chegada

No mesmo servidor de oito núcleos, enviar três vídeos antes de qualquer conclusão. Ao mirar, mostrar projeção para a próxima distribuição se nenhuma tarefa terminar. Ao soltar, confirmar o recebimento imediatamente. Até a distribuição, identificar os recém-chegados como aguardando. Confirmar os números definitivos quando os cartões ocuparem os núcleos.

| Gesto | Prévia sobre a entrada | Confirmação na distribuição |
| --- | --- | --- |
| Arrastar V1, soltar e clicar em **Iniciar** | 3/8 · fila 0 | Três trilhas acendem, cinco seguem livres. Pico de 38%. |
| Levar V2 à entrada durante a primeira passagem | 6/8 · fila 0 | Três trilhas adicionais acendem. Duas seguem livres. Pico de 75%. |
| Levar V3 durante a passagem seguinte | 8/8 · fila 1 | Duas trilhas adicionais acendem. Um cartão fica na fila, destacado pelo identificador e pela resolução. Pico de 100%. |

Na terceira distribuição, pela ordem acima, as três saídas de V3 entram primeiro, seguidas das três saídas de V2 e das duas primeiras de V1. **Nesse exemplo, a tarefa em espera é V1 · 1080p**. Na passagem seguinte ela volta a executar. A espera muda de tarefa e pode persistir no conjunto. Se o usuário recuar com V3, manter seis tarefas e nenhuma espera após a redistribuição.

### Modo Missão · Cinco desafios progressivos

Cada missão começa em repouso com a configuração indicada. Mostrar um objetivo e **Tentar novamente**. Ao cumprir o objetivo, congelar o instante decisivo com os cartões e a fita, acender o selo da etapa e exibir uma explicação curta ligada ao resultado. Ações disponíveis após a conquista incluem **Rever**, **Próxima missão** ou, na última, **Ensaiar resposta**, além de **Levar ao Livre**. Sem contagem regressiva ou perda de conquistas ao repetir uma etapa. As condições de sucesso abaixo orientam o teste e ficam ocultas até a tentativa.

| Missão | Experiência do aluno | Condição de sucesso e resposta |
| --- | --- | --- |
| 1 · Servidor sobrecarregado | Com um núcleo e 4 GB, enviar um vídeo e iniciar. Após dois intervalos completos, congelar a terceira distribuição e perguntar “Quais conversões estão esperando? Qual recurso elas aguardam?”. | Marcar 480p e 720p na fila e indicar a CPU. O núcleo está com 1080p. Se escolher RAM, mostrar a folga e permitir seguir o percurso de uma tarefa. |
| 2 · Faça um upgrade | Com um núcleo e 4 GB, preparar um vídeo. Trocar uma peça e comparar a mesma entrada com a configuração inicial. | Concluir o vídeo em menos de 30 intervalos. A comparação mostra quantos intervalos foram poupados. Se só aumentar a RAM, destacar a mudança na folga e os 30 intervalos em ambas as execuções. |
| 3 · Elimine a fila | Com dois núcleos e 4 GB, iniciar um vídeo. Observar uma passagem e experimentar processadores. | Ver as três resoluções do mesmo vídeo avançarem em um intervalo completo sem fila. Ao trocar a CPU, animar a tarefa que esperava até o núcleo que passou a atendê-la. |
| 4 · O mistério dos 100% | Com três núcleos e 12 GB, enviar um vídeo. Pausar no primeiro pico e perguntar “A CPU chegou a 100%. Há conversões esperando neste instante?”. | Responder “Não” e apontar a fila vazia e as três trilhas ocupadas. Em caso de dúvida, permitir comparar o mesmo vídeo com um núcleo e 12 GB e avançar um intervalo por vez. |
| 5 · Otimize o servidor | Com três núcleos e 4 GB, iniciar V1 e arrastar V2 com V1 em execução. Assim que a fila persistir por dois intervalos completos, pausar e pedir a menor CPU que atende às seis conversões juntas. | Continuar e validar um intervalo completo com seis núcleos instalados, seis tarefas atendidas e fila vazia. Com quatro, destacar as duas em espera. Com oito, reconhecer que a fila sumiu e indicar os dois núcleos livres. Permitir refazer a escolha a partir da pausa. |

Nas etapas 1 a 4 aceitar um vídeo por tentativa. Na 5, aceitar dois. Só habilitar o segundo envio depois de **Iniciar**, inclusive se a pessoa pausar para mirar. Sinalizar a entrada durante a primeira passagem de V1. Antecipar limites ao mirar e oferecer **Livre** para carga extra. Nas etapas 1 e 4, manter o cenário fixo até a resposta. Na 2, permitir montar a configuração antes de iniciar e mantê-la até a entrega, com opção de refazer. Na 3, liberar a CPU depois da primeira passagem. Na 5, liberar na pausa por congestionamento. Explicar cada bloqueio junto à peça. Se o primeiro vídeo terminar antes da chegada do segundo ou restarem menos tarefas que o objetivo exige, oferecer **Tentar novamente**. Registrar as conquistas apenas na sessão.

### Modo Livre · Laboratório sem roteiro

- **Criar demanda.** Enviar de zero a seis vídeos ativos, reutilizar miniaturas e trocar componentes antes, durante ou depois do processamento. Cada cartão traz o identificador do vídeo e cada saída traz também sua resolução. Sem pontuação ou condição de vitória.
- **Variar a carga.** O texto da bancada identifica a quantidade de vídeos ainda não entregues. Para o protótipo, usar **Baixa** com um vídeo, **Média** com dois, **Alta** com três ou quatro e **Extrema** com cinco ou seis. São rótulos de volume de entrada. A saúde depende da espera observada. Cada entrega reduz o volume e libera espaço para novo arraste.
- **Repetir.** Uma rodada vai do primeiro envio ao repouso. **Repetir carga** prepara juntos os vídeos da última rodada com novas identidades e as peças atuais. Se houve mais de seis envios ao longo da rodada, indicar que serão usados os seis últimos. **Repetir lotes**, opcional e desligado por padrão, reinicia automaticamente essa carga após 1,5 s de repouso. Se chegar um vídeo manual nesse intervalo, cancelar o reinício pendente e aguardar **Iniciar** com a nova entrada. Desmarcar a opção deixa a rodada em curso terminar normalmente.
- **Levar ao Livre.** Após uma missão, abrir uma experiência Livre em repouso com o mesmo hardware. Pedir confirmação se isso substituir uma sessão Livre existente. Cancelar preserva as duas sessões.

#### Como a placa reage

Aumentar a rotação da ventoinha conforme o uso de CPU, sem saltos de ângulo. Acender o LED de cada núcleo que recebe uma tarefa. Traçar o caminho do cartão pelo circuito e apagar o LED ao liberar o núcleo. Fazer os indicadores de CPU e RAM subirem e descerem com o mesmo relógio das trilhas. O histórico marca cada chegada e troca de peça. Destacar a fila que cresce mesmo com a CPU no máximo. Ao pausar, preservar o quadro, inclusive o ângulo da ventoinha.

Temperatura e consumo de energia ficam como ideias para uma evolução posterior. Esses valores precisariam de um modelo próprio para que o aluno pudesse interpretar as leituras.

### Inspeção, comparação e entrevista

- **Por baixo dos panos** aproxima o gabinete e expõe até oito trilhas. Um único relógio coordena cartões, fita, barras e fila. Manter a bancada disponível. **Voltar ao servidor** conserva foco, seleção e reprodução.
- **Comparar** suspende a execução e reproduz uma carga idêntica nas configurações inicial e atual. Usar a quantidade de vídeos ativos na abertura ou a última carga repetível em repouso. Sem envios, orientar a enviar um vídeo. Separar a referência do histórico do aluno. Mostrar os três primeiros intervalos na mesma escala, **Avançar um intervalo**, RAM livre no pico, trilhas, fila e total de intervalos até a entrega calculado sobre a rodada completa. Explicar que os totais valem para este exercício. Em **Livre**, também permitir comparar a mesma RAM com um e três núcleos ao tocar no indicador de CPU. Na missão 4, usar essa comparação após a primeira resposta. Assim a pessoa vê uma barra avançar de um lado e três do outro.
- **Ensaiar resposta** suspende o serviço e foca a pergunta “Como você distinguiria uma CPU muito ocupada de um servidor com conversões esperando? O que mudaria ao acrescentar RAM ou núcleos neste cenário?”. Sem pistas até **Conferir**. Mostrar uso versus espera, RAM já suficiente e relação entre demanda e núcleos. Permitir repetir sem microfone, gravação ou nota. Em ambos os painéis, **Voltar** restaura ponto, pausa, foco e rolagem. Nas missões 1 e 4, liberar comparação e ensaio após a primeira tentativa.

### Acessibilidade e idiomas

Mouse e toque permitem segurar e arrastar, inclusive com rolagem junto às bordas. Oferecer selecionar peça → selecionar destino → confirmar por toque simples, Enter ou Espaço. Esc cancela. Dar foco visível e nomes acessíveis a vídeos, encaixes, núcleos e comandos. Anunciar recebimento, recusa, mudança de fila e entrega sem narrar cada amostra. Com movimento reduzido, substituir trajetórias por mudanças imediatas de estado com rótulos e contadores. Som opcional. Garantir PT-BR e EN-US sem perder fila, missão, pausa ou progresso ao trocar idioma. Em 320 × 568, manter resumo visível durante o arraste, empilhar comparações, permitir rolagem vertical e evitar corte ou rolagem horizontal.

## Critérios de aceite da evolução

| ID | Verificação | Resultado esperado |
| --- | --- | --- |
| NOVO-01 | Entrar nos dois modos, alternar e reiniciar um deles. | Repouso inicial correto, sessões independentes e nenhuma entrada automática. |
| NOVO-02 | Mirar, recuar, cancelar e soltar fora, depois enviar duas vezes a mesma miniatura. | Nenhuma criação inválida. Dois identificadores, seis conversões e dois pulsos de recebimento. Nenhum arquivo enviado. |
| NOVO-03 | Reproduzir a cena de oito núcleos com relógio controlado. | Prévia sem efeito antecipado, confirmação de 3/8, 6/8 e 8/8 com filas 0, 0 e 1. Identificar a saída em espera e sua retomada. |
| NOVO-04 | Reproduzir todas as linhas da tabela e o exemplo ao vivo. | Picos, distribuição e progresso coincidem. Nenhuma tarefa ocupa dois núcleos no mesmo intervalo. |
| NOVO-05 | Observar um vídeo com três núcleos e depois dois com três núcleos. | Pico de 100% em ambos. Só a espera persistente dispara congestionamento. Seis núcleos eliminam a fila das seis tarefas. |
| NOVO-06 | Somar 1 e 2 GB, substituir 1 por 4 e somar 2. Tentar mais 1. Remover um módulo. | Totais 5, 7, 10 e 12 GB. Recusar 13 GB. Retirada libera o banco. Quatro módulos de 1 GB ocupam todos os bancos com 8 GB. Nenhuma alteração de RAM acelera o lote. |
| NOVO-07 | Trocar CPU aos 1.490 ms, repetir com RAM e em pausa. | Só a CPU válida reinicia o intervalo. Preservar progresso e ordem. Nenhum crédito durante pausa. |
| NOVO-08 | Executar as cinco missões, tentar respostas incorretas, usar CPU de oito na última e repetir. | Conferir as condições individuais e as cinco conquistas. Oito resolve a fila e mantém o objetivo de menor capacidade em aberto. |
| NOVO-09 | Em Livre, preparar seis vídeos, tentar um sétimo, iniciar, concluir e repetir. | Dezoito tarefas aceitas, excedente recusado, seis entregas únicas, repouso e repetição com o hardware mantido. |
| NOVO-10 | Pausar no interior, comparar, ensaiar e retornar. | Trilhas e barras concordam. Referências isoladas e ensaio sem pistas iniciais. Retorno ao mesmo instante e foco. |
| NOVO-11 | Repetir em tela ampla, 390 × 844 e 320 × 568, nos dois idiomas, com mouse, toque, teclado, movimento reduzido e áudio desligado. | Todo o fluxo permanece utilizável, inclusive cancelamento, remoção, envio e inspeção da fila completa. |
| NOVO-12 | Sair durante arraste e durante processamento. Executar regressões de Aprender e Desafio 1. | Sem som, animação, crédito tardio ou duplicação ao reentrar. Jornada guiada e Desafio 1 preservados. |
| NOVO-13 | Com mouse e depois toque, arrastar V2 durante V1, recuar e voltar à entrada. Soltar e enviar V3 antes do fim do desdobramento em Livre. | A miniatura acompanha o contato, a prévia desaparece ao recuar e o relógio continua. Cada envio confirmado gera exatamente três cartões identificáveis, um pulso e um marcador no gráfico. A soma de cartões em execução, espera e concluídos é nove. |
| NOVO-14 | Instalar oito núcleos, enviar V1, V2 e V3 na sequência da cena de referência. Pausar no pico e seguir a tarefa em espera até a próxima distribuição. | LEDs, cooler, fase e gráfico congelam juntos. Após continuar, o cartão V1 · 1080p ocupa um núcleo e uma tarefa diferente assume o lugar na fila. |
| NOVO-15 | Em Livre, ativar repetição automática. Concluir uma rodada. Na seguinte, arrastar um vídeo durante o repouso entre lotes. | Na primeira transição, a carga reinicia uma única vez após 1,5 s. Na segunda, só o vídeo manual fica preparado, sem progresso até **Iniciar**. |
| NOVO-16 | Comparar um vídeo com 12 GB e CPUs de um e três núcleos. Avançar um intervalo em paralelo. | Os dois picos chegam a 100%. De um lado, uma barra avança, duas tarefas aguardam e a referência totaliza 30 intervalos. Do outro, três barras avançam, a fila fica vazia e o total é 10. |
| NOVO-17 | Com oito núcleos, iniciar V1 e soltar V2 aos 1.490 ms. Inspecionar o relógio em 1.500 e 3.000 ms. | Aos 1.500 ms, as três saídas de V1 estão em 10% e as de V2 em 0%. Aos 3.000 ms, as de V1 estão em 20% e as de V2 em 10%. Os cinco núcleos livres no instante da chegada não dão crédito retroativo. |

### Regras de reteste · Cinco ajustes aprovados

Os cinco cenários complementam os critérios NOVO indicados. Repetir em português e inglês, com atenção ao foco e à leitura em 320 × 568. Registrar o resultado no [relatório de QA](QA-PBI-004-missao-livre.md).

| Achado | Cenário | Resultado exigido |
| --- | --- | --- |
| QA-01 · NOVO-08 | Acertar a primeira missão e abrir **Rever**. | Destacar o instante da pergunta. O núcleo 1 atende 1080p e a fila contém 480p e 720p. Identificar como histórico as duas passagens já encerradas, primeiro 480p e depois 720p. Manter a terceira distribuição separada das passagens concluídas. |
| QA-02 · NOVO-11 | Em Livre, iniciar três vídeos com um núcleo. Focar **+2**, expandir com Enter e aguardar uma redistribuição. | Preservar expansão e foco. Outro Enter recolhe a fila. Se a expansão desaparecer enquanto o controle estiver focado, transferir o foco ao resumo da fila. Se o foco estiver em outro elemento, preservá-lo. |
| QA-03 · NOVO-16 | Em Livre, abrir **Ver CPU** com um vídeo, 12 GB e oito núcleos. Repetir com quatro. | Identificar o exemplo didático fixo de um e três núcleos, ambos com 12 GB. Informar separadamente a CPU e a RAM instaladas. Orientar a usar **Comparar** para ver a configuração inicial e a instalada. Ao voltar, confirmar que o servidor mantém suas peças. |
| QA-04 · NOVO-10 e NOVO-16 | Avançar três vezes nas duas comparações. | Mostrar o passo atual e o fim da demonstração em 3/3. No mesmo lugar, oferecer **Rever os 3 intervalos** com foco preservado. O próximo acionamento permite repetir a sequência. Preservar os totais do lote completo e a sessão suspensa. |
| QA-05 · NOVO-11 e NOVO-14 | Em Livre, com oito núcleos e três vídeos, pausar no pico em 320 × 568 antes de qualquer entrega. | Junto à entrada, ler simultaneamente a CPU a 100%, oito conversões em execução e uma aguardando, sem rolar até o monitor detalhado. Resumo e monitor refletem a mesma amostra e permanecem estáveis em pausa. |

### Validação da implementação

- A revisão exploratória de 17 e 18/12 identificou cinco anomalias de experiência e acessibilidade. Após os ajustes, o QA confirmou os cinco cenários manualmente e adicionou regressões em português e inglês à suíte do laboratório, totalizando 13 cenários aprovados. Consulte os passos manuais, a matriz de cobertura e o reteste no [relatório de QA](QA-PBI-004-missao-livre.md).
- O arquiteto testou as [36 configurações do motor](../tests/lab-engine.cjs), incluindo chegadas durante o intervalo, limites, troca de CPU e repetição.
- O PO percorreu as cinco missões e confirmou, em Livre, a ocupação de 3, 6 e 8 núcleos em envios sucessivos. O retorno nas missões 1 e 4 foi ajustado para preservar a descoberta até a primeira tentativa.
- Design conferiu a entrada de vídeo, o percurso dos cartões e a leitura do monitor em 320, 390 e 1280 px. Em movimento reduzido, os mesmos estados são mostrados sem deslocamento animado.
- A [suíte de QA](../tests/lab.cjs) passou em 11 cenários no Chrome, com mouse, teclado, toque emulado e relógio controlado. A sequência de três vídeos confirmou que V1 · 1080p aguarda e volta a ocupar um núcleo na próxima distribuição. Passaram também as regressões de Aprender do Desafio 2, PBI-002, PBI-003 e PBI-005.
- A interação em celular físico, o uso com leitor de tela externo e a avaliação com alunos continuam pendentes.

### Roteiro de avaliação com alunos

Em Livre, disponibilizar oito núcleos e 12 GB. Pedir à pessoa que envie um vídeo, inicie a simulação e faça a fila aparecer usando apenas a bandeja de vídeos. Observar se ela encontra a entrada sem ajuda, distingue a prévia do envio confirmado e identifica qual resolução aguarda. Usar **Pausar** para investigar um quadro. Perguntar “O que mudou entre o segundo e o terceiro envio?” e “Como você sabe se a CPU a 100% está dando conta do trabalho?”. Registrar onde a pessoa perdeu a relação entre a miniatura e suas três saídas. Esse teste de compreensão ainda está pendente.

## Histórico · Praticar antes de Missão e Livre

A [bancada pronta](../output/qa-pbi-004/servidor-pronto.png) e o [monitor de pico](../output/qa-pbi-004/servidor-pico.png) registram a evolução posterior ao PR #1, com início manual, troca direta, gráficos por fase e repetição automática opcional. As referências abaixo dizem respeito à implementação inicial de um vídeo. Adaptar a suíte aos critérios NOVO antes de declarar a nova versão aprovada.


## Praticar · Evidências da implementação em 17/12/2026

O QA validou LAB-01 a LAB-12, LAB-14 e LAB-15. As regressões de [Aprender no Desafio 2](../tests/pbi-004.cjs), [PBI-002](../tests/pbi-002.cjs), [PBI-003](../tests/pbi-003.cjs) e [PBI-005](../tests/pbi-005.cjs) passaram e completaram LAB-13. Após o ajuste do arraste, o QA confirmou em nove repetições que o primeiro toque em **Pausar** ou **Reiniciar laboratório** funciona logo após retirar um módulo.

- [Arraste de um módulo](../output/qa-pbi-004/lab-arraste.png) — A prévia indica 4 → 6 GB no banco B2. O monitor mantém 4 GB até a soltura.
- [Por baixo dos panos](../output/qa-pbi-004/lab-nucleos.png) — A CPU continua em 100% com três núcleos ocupados. A fila fica vazia e as três conversões avançam no mesmo intervalo.
- [Comparação](../output/qa-pbi-004/lab-comparacao.png) — As duas configurações recebem o mesmo lote de referência.
- A [suíte do laboratório](../tests/lab.cjs) usa Chrome e Playwright com mouse em 1280 × 720, toque emulado em 390 × 844 e teclado com movimento reduzido em 320 × 568. O QA também verificou arraste por toque emulado em 320 × 568. Nessa altura, role até a placa para visualizar os encaixes e a bancada juntos.
- O teste com relógio controlado troca a CPU aos 1.490 ms de um intervalo de 1.500 ms. Uma CPU nova inicia um intervalo completo, preservando fila e trabalho concluído. Adicionar RAM mantém o relógio. A troca em pausa só volta a processar após **Continuar**.
- O laboratório simula a carga das conversões. Os tempos representam intervalos didáticos. A validação em celular físico e com leitor de tela externo continua pendente.

## Aprender · Critérios de regressão já aceitos

| ID | Verificação | Resultado esperado |
| --- | --- | --- |
| CA-01 | Abrir o Desafio 2 e acompanhar a busca em sequência. | Há um núcleo, uma consulta ativa por vez e três esperas de 2 s. O total é 6 s e o menor preço é R$ 229,90 no Mercado Livre. |
| CA-02 | Aguardar nas duas previsões antes de acionar os botões de execução. | A cena permanece à espera, sem mostrar a resposta, exigir uma escolha ou contabilizar o tempo de leitura. |
| CA-03 | Rodar as três consultas juntas e comparar as réguas. | Permanecem o núcleo, os três preços e a escala de 0 a 6 s. A segunda execução termina em cerca de 2 s. A faixa da CPU evidencia os intervalos livres. |
| CA-04 | Testar com vídeo e pausar a execução de um núcleo em blocos diferentes. | As três resoluções começam aguardando. Durante o processamento, só a barra indicada pelo marcador avança. As demais mantêm o progresso acumulado. |
| CA-05 | Distribuir as conversões em três núcleos. | As três trilhas avançam simultaneamente, uma por núcleo. Ao concluir, as três confirmações permanecem visíveis até uma ação do aluno. Não se exibe estimativa de tempo ou ganho de velocidade. |
| CA-06 | Abrir o ensaio, navegar com Tab e depois conferir a resposta. | A pergunta integral recebe foco sem pistas, limite de tempo ou pedido de microfone. Só a ação de conferir revela os três pontos previstos. |
| CA-07 | Rever cada ponto, voltar durante a animação e após o fim, depois ensaiar de novo. | Cada revisão abre somente o quadro correspondente. A volta restaura foco e rolagem. O novo ensaio oculta as respostas sem repetir a jornada. |
| CA-08 | Pausar, continuar, repetir e sair durante uma execução. | Os elementos permanecem sincronizados. Repetir reproduz o mesmo resultado. Nenhum evento anterior altera a cena seguinte ou deixa som tocando. |
| CA-09 | Percorrer a jornada em 320 × 568 e em tela ampla, com teclado, mouse, toque, movimento reduzido e som desligado. | Rótulos, controles e foco permanecem legíveis, sem sobreposição ou rolagem horizontal. É possível distinguir espera, alternância e execução simultânea sem depender apenas de cor, movimento ou áudio. |

## Aprender · Evidências da entrega guiada

**Revisão de 16/12/2026** — Arquitetura revisou o isolamento das cenas e o cancelamento da reprodução. O PO aceitou a sequência de disparos e a indicação de que 60%, 60% e 54% representam um instante da conversão. Design confirmou que, em 320 × 568, os botões de pausa e repetição ficam visíveis durante a execução. Nas cenas 1 e 3, a ação de avanço pode exigir rolagem vertical.

O QA validou os nove critérios no Chrome em 1280 × 720 com mouse, 390 × 844 com toque simulado e 320 × 568 com teclado e movimento reduzido. As duas buscas preservaram os preços. As conversões alternaram o uso de um núcleo e avançaram juntas quando receberam três. As três revisões devolveram o foco ao ponto de origem.

| Cena | O que observar |
| --- | --- |
| [Consultas em sequência e juntas](../output/qa-pbi-004/1280-comparacao.png) | As duas réguas têm a mesma escala. O tempo cai de 6 s para cerca de 2 s. |
| [Um núcleo em pausa](../output/qa-pbi-004/390-um-nucleo.png) | A fita e o rótulo identificam a resolução que usa o núcleo naquele instante. |
| [Três núcleos em execução](../output/qa-pbi-004/390-tres-nucleos.png) | Cada resolução tem sua própria faixa de processamento. |

Para repetir a [suíte do Desafio 2](../tests/pbi-004.cjs), execute `node tests/pbi-004.cjs` na raiz do projeto com Node.js, Chrome e Playwright disponíveis. As regressões de [Aprender](../tests/pbi-002.cjs), [Ensaio oral](../tests/pbi-003.cjs) e [Idiomas](../tests/pbi-005.cjs) também passaram.

A validação de acessibilidade incluiu teclado e a árvore de acessibilidade do Chrome. Permanecem pendentes a avaliação com leitor de tela externo, o uso em celular físico e a observação de alunos explicando a diferença entre os dois exemplos.

