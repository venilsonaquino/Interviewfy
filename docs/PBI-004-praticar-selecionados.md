# PBI-004 · Preveja e rode — Concorrência e paralelismo

**Interviewfy · Desafio 2 · Programador JR · Aguardando desenvolvimento**

**Escopo** — [Vídeo de 06:40 a 09:25](https://youtu.be/b_yP7fhGwK8?t=400). O [roteiro visual Preveja e rode](../output/pdf/03-Interviewfy-Preveja-e-rode.pdf) orienta as cenas, as transições e os controles. Os quadros 1 a 8 formam a jornada. O quadro 9 mostra como adaptá-la ao celular.

A prática de trechos selecionados do Desafio 1 fica para a v2. O fluxo atual desse desafio permanece como está.

## História de usuário

Como pessoa que se prepara para uma entrevista de programação, quero prever o resultado de duas simulações e observar o que cada núcleo faz, para explicar por que iniciar três consultas juntas reduz a espera e por que um único núcleo alterna entre três conversões de vídeo.

## Fluxo do aluno

**Busca em sequência → Previsão → Consultas juntas → Nova previsão → Conversões em um núcleo → Conversões em três núcleos → Ensaio oral → Conferência**

As duas previsões são livres. A pessoa pode pensar ou falar, sem escolher alternativas, registrar uma resposta ou correr contra o relógio. A simulação só revela o resultado depois da ação correspondente.

### Ato 1 · Quanto tempo leva a busca?

| Quadro e trecho | Cena e movimento | Ação do aluno |
| --- | --- | --- |
| **1 · ComparaJá** · [06:40–06:48](https://youtu.be/b_yP7fhGwK8?t=400) | A busca por “fone bluetooth” já está em andamento. Um pulso percorre a rota da loja consultada. As demais aguardam. A cada 2 s, chega um preço e sai a próxima consulta. O servidor tem um núcleo. | **Ver o resultado** mostra a sequência completa na régua de 6 s. |
| **2 · Previsão** · [06:48–07:31](https://youtu.be/b_yP7fhGwK8?t=408) | Mostrar Amazon por R$ 249,90, Mercado Livre por R$ 229,90 e Magazine Luiza por R$ 239,90. Destacar o menor preço. Perguntar “E se as três consultas começarem juntas?”. | **Rodar as três juntas** inicia a segunda execução no mesmo núcleo. |
| **3 · Concorrência** · [07:31–08:06](https://youtu.be/b_yP7fhGwK8?t=451) | Manter a primeira régua e animar a segunda logo abaixo, na mesma escala. Três pulsos saem em rápida sucessão. As esperas se sobrepõem e a última resposta chega em cerca de 2,0 s. A faixa da CPU distingue os envios e retornos dos intervalos livres. | Comparar os dois resultados. **Testar com vídeo** abre a segunda previsão. |

Na comparação, explicar que as consultas são independentes. As chamadas iniciam as consultas e `Promise.all` aguarda as três respostas. O valor de **2,0 s** segue o cronômetro do vídeo e se aplica a este exemplo.

### Ato 2 · A mesma estratégia funciona com vídeo?

| Quadro e trecho | Cena e movimento | Ação do aluno |
| --- | --- | --- |
| **4 · Nova previsão** · [08:07–08:45](https://youtu.be/b_yP7fhGwK8?t=487) | Retomar o servidor na mesma posição e manter o selo de um núcleo. A busca dá lugar ao envio de um vídeo. No lugar das lojas aparecem 480p, 720p e 1080p, todas aguardando. Perguntar “Iniciar as três juntas também resolve este caso?”. | **Rodar com 1 núcleo** inicia as conversões. |
| **5 · Alternância** · [08:45–09:14](https://youtu.be/b_yP7fhGwK8?t=525) | Um marcador percorre a fita do núcleo. Ao mudar de bloco, a barra anterior para e a próxima avança. Identificar por texto a resolução em execução. Em [09:10](https://youtu.be/b_yP7fhGwK8?t=550), o quadro de referência mostra 60%, 60% e 54%, respectivamente. | Pausar para identificar a tarefa ativa. **Distribuir em 3 núcleos** abre a comparação. |
| **6 · Paralelismo** · [09:15–09:25](https://youtu.be/b_yP7fhGwK8?t=555) | A fita anterior recua e permanece visível. Cada resolução ganha uma trilha própria. Os três núcleos trabalham ao mesmo tempo. Parar nas três confirmações de conclusão. | **Ensaiar resposta** abre a pergunta de entrevista. |

Os percentuais do quadro 5 representam um instante da execução. O trecho termina em **09:25** e não informa a duração das conversões nem um fator de ganho de desempenho.

### Ensaio e conferência · Quadros 7 e 8

O ensaio reúne os dois exemplos do recorte. Ao entrar no quadro 7, retirar diagramas, legendas, código e respostas da tela, da ordem de foco e da árvore de acessibilidade. Dar foco à pergunta do PDF.

> Por que um núcleo bastou para reduzir a espera pelas três lojas, mas não para executar as três conversões de vídeo ao mesmo tempo?

Exibir “Responda em voz alta. Sua voz não será gravada.” Aguardar **Conferir minha resposta** para mostrar os três pontos do quadro 8. Não solicitar microfone, transcrever a fala ou atribuir nota.

| Ponto de conferência | O que conferir na própria explicação | Destino de **Rever cena** |
| --- | --- | --- |
| Consultas às lojas | As consultas são independentes. A espera de uma loja pode coincidir com a das outras. | Quadro 3 |
| Conversões em um núcleo | As conversões exigem processamento. O núcleo alterna entre elas e executa uma por vez. | Quadro 5 |
| Conversões em três núcleos | Cada núcleo recebe uma resolução e as três conversões podem avançar ao mesmo tempo. | Quadro 6 |

**Rever cena** reproduz somente o exemplo escolhido e mantém o resultado na tela. Durante a revisão, **Voltar à conferência** fica disponível desde o início e substitui o avanço da jornada. Ao voltar, restaurar a posição de leitura e o foco no botão de origem. **Ensaiar de novo** retorna à pergunta sem pistas.

## Reprodução e celular · Quadro 9

- Usar o mesmo relógio de simulação para as faixas, os marcadores, o tempo exibido e o som opcional. **Pausar** congela o conjunto e **Continuar** retoma do mesmo instante. A leitura e as pausas ficam fora do tempo simulado.
- **Rever cena** reinicia a execução atual. Repetir, mudar de cena ou **Voltar ao início** cancela animações e sons pendentes.
- Em 320 × 568, empilhar as faixas com seus rótulos e posicionar os controles abaixo. Preservar a escala de 6 s nas lojas e a identificação da tarefa ativa nas conversões. O quadro 9 é uma referência de layout, fora da sequência do aluno.
- Garantir operação por teclado, mouse e toque. Com movimento reduzido, substituir deslocamentos por estados sucessivos e manter as informações disponíveis em texto, inclusive com o som desligado.

## Critérios de aceite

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

