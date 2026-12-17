# PBI-004 · Desafio 2 — Concorrência e paralelismo

**Interviewfy · Programador JR**

| Modo | Situação | Experiência |
| --- | --- | --- |
| Aprender — Preveja e rode | Implementado e aprovado por PO, Design e QA em 16/12/2026 | Prever e assistir à comparação entre consultas e conversões. |
| Praticar — Assuma o servidor | Implementado e aprovado por PO, Design e QA em 17/12/2026 | Manipular componentes de um servidor simulado, observar a execução e explicar o gargalo. |

## Aprender · Jornada aprovada

No [Interviewfy](../index.html), a entrada **Desafio 2 · Preveja e rode** oferece **Aprender** e **Praticar**. A pessoa pode começar por qualquer um deles. O Desafio 1 mantém seu próprio fluxo.

No ComparaJá, a busca por “fone bluetooth” consulta Amazon, Mercado Livre e Magazine Luiza em sequência. A pessoa prevê o efeito de iniciar as consultas independentes juntas e aciona a comparação. As réguas mostram 6 s e cerca de 2 s no mesmo núcleo. As chamadas iniciam as consultas e `Promise.all` aguarda as respostas. O Mercado Livre mantém o menor preço, R$ 229,90.

A segunda previsão precede a conversão de um vídeo em 480p, 720p e 1080p. A fita mostra a alternância em um núcleo e, depois, três trilhas simultâneas. A pergunta oral compara os dois exemplos. A conferência permite rever isoladamente as cenas 3, 5 e 6 e recuperar foco e rolagem. As previsões aguardam comando, sem cronômetro de resposta. A pausa, a retomada e a repetição continuam disponíveis. Consulte o [roteiro aprovado de nove quadros, incluindo a adaptação para celular](../output/pdf/03-Interviewfy-Preveja-e-rode.pdf).

## Praticar · Assuma o servidor

### Evolução do simulador após o PR #1

As regras abaixo atualizam a versão inicial registrada neste documento. As evidências e os critérios originais foram mantidos para referência.

- **[Servidor pronto](../output/qa-pbi-004/servidor-pronto.png)** — A pessoa monta o servidor com CPU em 0% e 1 GB de RAM em uso. **Iniciar** dispara a primeira conversão. **Pausar** congela o lote e os gráficos. **Continuar** retoma o processamento.
- **Troca direta** — Soltar um módulo diferente sobre um banco ocupado devolve a peça anterior à bancada. O limite de 12 GB se aplica ao total após a substituição. A troca preserva os percentuais já processados.
- **[Pico de carga](../output/qa-pbi-004/servidor-pico.png)** — A cada meio segundo, o monitor registra uma amostra fictícia de leitura, conversão ou gravação. O uso da CPU segue a demanda da fase e a fração de núcleos ocupados. A RAM oscila entre 1 GB em repouso e 3,6 GB no pico, sempre dentro dos 4 GB iniciais. A comparação usa o pico como referência.
- **Uso alto** — A partir de 90%, o indicador fica vermelho e ganha um aviso em texto. Uma CPU muito ocupada pode estar processando as três resoluções ao mesmo tempo. Observe a fila para identificar o gargalo.
- **Repetir lotes** — Ao marcar a opção, o servidor volta ao repouso por 1,5 s entre lotes e conserva o hardware. Com a opção desmarcada, o resultado permanece até uma nova ação. **Reiniciar laboratório** restaura o estado pronto.

### Registro da versão inicial integrada no PR #1

### História e objetivo

Como pessoa que se prepara para uma entrevista, quero testar mudanças de memória e processador enquanto o serviço converte um vídeo, para descobrir qual recurso limita a execução e justificar minha decisão com o que observei.

**Missão visível na entrada** — “Faça as três conversões avançarem ao mesmo tempo. O que você mudaria neste servidor?”

A missão é atingida quando as três resoluções recebem processamento no mesmo intervalo. Destacar as três trilhas desse instante e oferecer **Comparar** e **Ensaiar resposta**. A pessoa pode continuar experimentando, inclusive desfazer a configuração. Se a condição deixar de valer, o monitor volta a indicar o estado atual. Não há sequência obrigatória de tentativas, nota ou penalidade.

### Origem e limites do modelo

- **Do vídeo** — O [recorte de 06:40 a 09:25](https://youtu.be/b_yP7fhGwK8?t=400) compara a espera das lojas com o processamento de vídeo. Em [08:22–09:25](https://youtu.be/b_yP7fhGwK8?t=502), um núcleo alterna entre três conversões e três núcleos podem executá-las simultaneamente. Os valores de 60%, 60% e 54% em 09:10 registram um instante do exemplo guiado.
- **Da proposta de produto** — A bancada, a RAM, o processador de dois núcleos, a troca durante a execução, os limites, as filas e a escala de trabalho abaixo são escolhas didáticas para validação. A interface identifica o ambiente como **Simulação**. A troca representa uma mudança lógica na capacidade disponível. Nenhuma peça real é manipulada.
- **Condição do experimento** — O serviço já dispõe de memória suficiente. Cada conversão pode usar um núcleo por vez e as três são independentes. O modelo considera núcleos equivalentes e carga exclusiva das conversões. A busca de preços fica em Aprender. Evitar preços de peças, tempos reais de conversão, promessa de ganho de velocidade ou regra geral sobre o benefício de RAM.

### O que aparece ao entrar

O serviço começa em execução. No centro, o servidor mostra o encaixe da CPU e os bancos de memória. A bancada oferece peças reutilizáveis. Ao lado, o monitor identifica a capacidade instalada, o uso por núcleo, a RAM em uso e disponível, as tarefas ativas, as que aguardam CPU e o progresso das três saídas. A legenda curta diz “Segure uma peça e solte no encaixe do servidor”. Disponibilizar também **Pausar**, **Por baixo dos panos**, **Comparar**, **Reiniciar laboratório** e **Voltar ao início**.

| Parâmetro proposto | Regra da primeira versão |
| --- | --- |
| CPU | Um soquete ocupado inicialmente por uma CPU de 1 núcleo. A bancada oferece CPUs de 1, 2 e 3 núcleos. A nova CPU substitui a instalada. |
| RAM | 4 GB de base, fixos. Quatro encaixes adicionais e limite total de 12 GB. Módulos de 1, 2 e 4 GB, com repetição do mesmo tamanho. |
| Memória do serviço | 3 GB em uso durante a execução do lote. A memória disponível é a capacidade instalada menos 3 GB. |
| Carga | Um lote contém as três resoluções do mesmo vídeo. Cada tarefa precisa de 10 unidades ilustrativas de trabalho. Cada núcleo entrega uma unidade por intervalo discreto a uma tarefa. |
| Continuidade | Ao concluir um lote, exibir as três confirmações e conservar o resultado para comparação. **Rodar novo lote** inicia as mesmas tarefas em 0% com a configuração atual. Permitir alterar peças também entre lotes. |

### Gesto principal e retorno visual

1. **Pegar.** Ao segurar uma peça da bancada, uma cópia se eleva e acompanha o ponteiro ou o dedo até o servidor. A peça original continua disponível. Realçar encaixes compatíveis pelo contorno, ícone e nome. Manter o processamento durante o arraste, salvo pausa explícita.
2. **Experimentar a posição.** Sobre um encaixe livre de RAM, desenhar a silhueta e antecipar o total, por exemplo “5 GB → 7 GB de 12 GB”. Sobre o processador, antecipar “1 núcleo → 3 núcleos”. O monitor continua mostrando a configuração efetiva até a soltura.
3. **Soltar.** Dentro de um destino válido, alinhar a peça ao encaixe, mostrar o travamento e um pulso até o indicador que mudou. Aplicar a alteração uma única vez ao encaixar. Na substituição de CPU, a anterior recua para a bancada. A próxima distribuição de trabalho usa a nova capacidade e mantém o progresso das tarefas.
4. **Recusar.** Fora do servidor, em destino incompatível ou ocupado, com capacidade excedida ou ao cancelar, devolver a cópia à bancada. Informar a causa junto ao destino e por texto acessível. Nenhuma alteração parcial. Ao atingir 12 GB, exibir “Limite de 12 GB atingido”. Se os quatro bancos estiverem ocupados antes disso, orientar a retirar um módulo. As peças continuam disponíveis.
5. **Retirar e testar de novo.** Arrastar um módulo instalado de volta à bancada ou usar **Remover módulo**. Antecipar o total resultante. Soltar fora da bancada restaura a peça no lugar. A memória fixa e a CPU obrigatória permanecem no servidor. Para reduzir núcleos, substituir a CPU por outra menor. Uma tentativa de instalar a mesma CPU informa “Já instalada” e preserva a configuração.

**Pausa e cancelamento** — Pausar congela as barras, as trilhas, a fila e o som. Permitir trocar peças em pausa. Atualizar a capacidade e mostrar a prévia da próxima distribuição, mantendo os contadores até **Continuar**. Esc, perda de captura do ponteiro, saída ou abertura de outra vista cancelam um arraste pendente. Tratar um único gesto por vez. Se o lote terminar durante o arraste, a alteração válida fica para o próximo lote.

### O que muda na execução

A fila começa em 480p, 720p, 1080p. Em cada intervalo, distribuir as primeiras tarefas prontas entre os núcleos livres, uma tarefa por núcleo. Ao fim do intervalo, acrescentar 10 pontos percentuais a cada tarefa atendida. Retirar as concluídas e enviar as restantes ao fim da fila, na ordem em que foram atendidas. A fila de espera exibida exclui as tarefas em execução. Ao trocar a CPU, preservar a ordem e os percentuais já acumulados. Uma troca nunca duplica o trabalho feito no intervalo corrente.

| Exemplo com lote novo | Primeiro intervalo | Segundo intervalo | O que se observa |
| --- | --- | --- | --- |
| 1 núcleo | 10%, 0%, 0% | 10%, 10%, 0% | Uma conversão ativa e duas na fila. |
| 2 núcleos | 10%, 10%, 0% | 20%, 10%, 10% | Duas ativas e uma na fila. A dupla muda a cada intervalo. |
| 3 núcleos | 10%, 10%, 10% | 20%, 20%, 20% | Três ativas, sem fila. |

Os percentuais seguem a ordem 480p, 720p e 1080p. Mostrar **CPU ocupada** como núcleos ativos divididos por núcleos instalados. Com três tarefas prontas, os três cenários podem indicar 100%. Por isso o monitor também mostra quantas tarefas avançam e quantas aguardam. Se restar apenas uma tarefa em uma CPU de dois núcleos, o uso será 50%. Ao concluir, a CPU e a fila vão a zero.

**Exemplo de investigação.** Com um núcleo, adicionar 1 GB aumenta a RAM de 4 para 5 GB e a folga de 1 para 2 GB. A CPU segue atendendo uma conversão por intervalo. Após a tentativa, mostrar “Já havia memória disponível. Duas conversões continuam aguardando a CPU” enquanto essa condição for verdadeira. Com três núcleos, destacar as três tarefas executadas no mesmo intervalo. Derivar as mensagens da carga atual, inclusive no fim do lote.

### Por baixo dos panos, comparação e ensaio

**Por baixo dos panos** aproxima o servidor e revela o interior da configuração atual. Animar as tarefas saindo da fila, ocupando núcleos e voltando à fila quando ainda houver trabalho. Cada passagem deixa um bloco rotulado na fita do núcleo e move somente as barras atendidas. Mostrar a memória usada e a área livre em separado. Ao adicionar RAM, a área livre cresce. Ao trocar a CPU, as trilhas se reorganizam. O painel e a vista interna usam o mesmo relógio. Manter a bancada e a pausa disponíveis. **Voltar ao servidor** restaura a vista, o foco e o estado de reprodução corrente.

**Comparar** congela o serviço e coloca lado a lado a configuração inicial e a atual. Mostrar capacidade, folga, uso da CPU, tarefas ativas e em espera, com fitas dos primeiros três intervalos de um lote idêntico em ambas. Identificar a comparação como reprodução de referência, independente do ponto atual do lote. Uma mudança exclusiva de RAM mantém as fitas iguais. Em celular, empilhar na mesma escala. **Voltar ao laboratório** devolve a configuração, o progresso, a vista, o foco e a condição de pausa anteriores.

**Ensaiar resposta** fica disponível mesmo sem cumprir a missão. Suspender a execução e ocultar a bancada, o monitor, as explicações e as pistas também da árvore de acessibilidade. Focar a pergunta proposta para o laboratório.

> Neste servidor, o que aconteceria se você adicionasse apenas memória? E se trocasse a CPU de um núcleo por uma de três? Explique o que aconteceria com a fila em cada caso.

Permitir responder no próprio ritmo, sem microfone, gravação ou nota. **Conferir minha resposta** revela três pontos. Havia memória suficiente para o serviço. Um núcleo alternava o processamento entre tarefas. Com três núcleos, cada resolução podia avançar no mesmo intervalo. **Ensaiar de novo** oculta as pistas e refaz a pergunta. **Voltar ao laboratório** restaura a sessão suspensa. **Reiniciar laboratório** descarta o lote e as alterações e inicia a configuração original. **Voltar ao início** encerra a sessão e retorna à escolha do Desafio 2.

### Acessibilidade e idiomas

- Mouse e toque permitem segurar, arrastar e soltar. No celular, manter o destino alcançável durante o gesto e permitir rolagem fora das peças. Em 320 × 568, empilhar áreas sem rolagem horizontal.
- Oferecer alternativa completa por toque simples e teclado. Selecionar a peça, focar o destino, conferir a prévia e confirmar com toque, Enter ou Espaço. Esc cancela e devolve o foco à origem. Oferecer remoção sem arrastar e indicar o banco de cada módulo.
- Anunciar encaixe, rejeição e mudanças de capacidade por texto acessível. Identificar tarefas e estados por nomes, ícones e rótulos. Com movimento reduzido, substituir trajetórias por mudanças discretas e preservar a relação entre origem e destino. Som opcional.
- Português do Brasil e inglês dos EUA devem cobrir perguntas, peças, controles, mensagens de erro, monitor e conferência. Trocar o idioma preserva o lote, as peças e a pausa. Cancelar uma prévia pendente sem aplicá-la.

## Critérios de aceite de Praticar · Aprovados em 17/12/2026

| ID | Cenário | Resultado verificável |
| --- | --- | --- |
| LAB-01 | Entrar diretamente em Praticar. | O serviço inicia com 1 núcleo, 4 GB instalados, 3 GB em uso e três resoluções. No primeiro intervalo, uma avança e duas esperam. |
| LAB-02 | Segurar, arrastar e soltar 1 GB e depois 2 GB em bancos livres. | A cópia acompanha o gesto. As prévias mostram 4 → 5 → 7 GB. Cada encaixe ocorre uma vez. Ao final há 7 GB instalados, 4 GB livres e duas peças removíveis. |
| LAB-03 | A partir dos 4 GB, adicionar 4 GB e 2 GB. Tentar mais 4 GB. Depois instalar 2 GB e tentar 1 GB. | Recusar 14 GB, manter 10 GB. Aceitar 12 GB e recusar 13 GB. A peça volta à bancada com a causa visível. |
| LAB-04 | Adicionar quatro módulos de 1 GB, tentar um quinto, retirar um e recolocar. | Com 8 GB, o quinto é recusado por falta de encaixe. A remoção baixa o total a 7 GB e libera um banco. Reinstalar restaura 8 GB. |
| LAB-05 | Soltar RAM sobre CPU, soltar fora, cancelar a remoção e usar Esc durante a troca de CPU. | A peça retorna à origem. Mantêm-se os componentes e a ordem normal de execução. Não há pulso de sucesso nem consumo de capacidade. |
| LAB-06 | Comparar lotes novos com 1, 2 e 3 núcleos e depois trocar de 1 para 3 durante uma execução. | Os dois primeiros intervalos correspondem à tabela. A troca preserva o progresso e distribui as tarefas restantes no intervalo seguinte. Uma CPU substitui a anterior. |
| LAB-07 | Adicionar apenas RAM com três tarefas prontas e abrir a vista interna. | A área livre aumenta. O número de trilhas e a quantidade de tarefas atendidas por intervalo permanecem iguais. O texto identifica a espera por CPU. |
| LAB-08 | Instalar 3 núcleos com três tarefas prontas e depois voltar a 1. | As três barras avançam juntas e a missão é sinalizada. Ao reduzir, uma avança por vez. CPU a 100% pode aparecer em ambos os casos. Nenhuma duração real ou multiplicador é exibido. |
| LAB-09 | Pausar, alterar peças, continuar, alternar vistas e comparar. | Em pausa, só a configuração e a prévia mudam. As fitas da comparação partem do mesmo lote de referência. O retorno preserva o ponto da simulação e o foco. |
| LAB-10 | Terminar um lote, rodar outro e reiniciar. | As conclusões permanecem até uma ação. Novo lote conserva as peças e zera as barras. Reiniciar repõe 1 núcleo, 4 GB e fila inicial. Sair interrompe sons e animações. |
| LAB-11 | Ensaiar, conferir, repetir e voltar. | A pergunta recebe foco e fica sem pistas até a ação explícita. A conferência cobre os três pontos do cenário. O retorno preserva a execução suspensa. |
| LAB-12 | Repetir em 320 × 568 e tela ampla, nos dois idiomas, com teclado, toque, mouse, som desligado e movimento reduzido. | Instalação, cancelamento, remoção e revisão são possíveis em cada modalidade. A troca de idioma preserva o estado e todos os controles têm foco visível e nomes acessíveis. |
| LAB-13 | Executar a jornada guiada e as regressões existentes. | Os nove critérios abaixo continuam atendidos em Aprender, inclusive previsões, revisões e ensaio. O Desafio 1 mantém seus fluxos. |
| LAB-14 | Com animações ativas, segurar uma peça, passar por dois encaixes, recuar e soltar no destino válido. Repetir com mouse e dedo. | A peça acompanha o gesto sem saltos. O destaque e a prévia mudam de destino. A capacidade só muda na soltura, quando a peça se alinha, trava e permanece visível. Um pulso liga o encaixe ao indicador atualizado. O serviço continua avançando durante o gesto. |
| LAB-15 | Abrir **Por baixo dos panos** com um núcleo, instalar uma CPU de três núcleos e pausar durante o processamento. | É possível seguir cada resolução da fila ao núcleo. As trilhas passam de uma para três. O bloco de cada trilha coincide com a barra que avança. A pausa congela os movimentos no mesmo instante. |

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

