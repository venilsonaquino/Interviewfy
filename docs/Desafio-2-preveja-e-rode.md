# Desafio 2 · Preveja e rode

**Interviewfy · Proposta de Produto, Design, Arquitetura e Desenvolvimento · 16/12/2026**

[Percorrer as telas no PDF](../output/pdf/03-Interviewfy-Preveja-e-rode.pdf) · [Abrir o vídeo em 06:40](https://youtu.be/b_yP7fhGwK8?t=400)

A pergunta que une os dois exemplos é **por que a mesma estratégia que encurtou a busca de preços não faz um único núcleo converter um vídeo em três resoluções ao mesmo tempo?** A pessoa testa uma ideia, observa o que mudou e tenta explicar o resultado como faria na entrevista.

O [PBI-004](PBI-004-praticar-selecionados.md) implementa o Desafio 2 com base no intervalo de 06:40 a 09:25 do MP4 fornecido. O PDF mostra quadros estáticos com navegação. As interações, as perguntas em português, o ensaio e a versão para celular são adaptações da equipe. Para experimentar, abra o [Interviewfy](../index.html) e escolha **Desafio 2 · Preveja e rode**.

## O que a equipe decidiu

| Papel | Decisão | Efeito na experiência |
| --- | --- | --- |
| PO | Tratar as lojas e as conversões como dois atos de uma única pergunta de entrevista. | A estratégia funciona na primeira cena. Antes de ver a segunda execução, o aluno pode decidir se espera o mesmo resultado. |
| Design | Fixar o servidor e o selo de um núcleo. Mudar as rotas ao redor dele. | Primeiro se percebe o tempo perdido. Depois, as esperas se sobrepõem. A surpresa vem quando as três conversões começam e apenas uma barra avança por vez. |
| Arquitetura | Usar um único relógio de simulação para a cena, as faixas e o som opcional. | Pausar congela o conjunto. Repetir reproduz o mesmo resultado. O tempo que a pessoa leva para decidir não altera a simulação. |
| Desenvolvimento | Reaproveitar os controles de [Aprender](../learn.js) e a lógica de [ensaio](../interview.js), com pontos de conferência definidos por desafio. | O segundo desafio precisa de três pontos. A versão atual do primeiro cria quatro. Preservar os quatro pontos e os caminhos de entrada existentes do Desafio 1. |

**Como manter a descoberta** — O aluno pode dizer ou pensar na previsão. Não há alternativas, penalidade nem tempo limite. A cena espera pelo comando de execução. Só depois de mostrar o resultado entram os termos *concorrência* e *paralelismo*. O professor ou pesquisador pode perguntar “O que você viu o núcleo fazer?” antes de apresentar a explicação.

## Do vídeo às telas

| Tempo no vídeo | Evidência do trecho | Tratamento proposto no PDF |
| --- | --- | --- |
| [06:40–06:48](https://youtu.be/b_yP7fhGwK8?t=400) | O ComparaJá busca um fone bluetooth. As três consultas de 2 s em sequência totalizam 6 s. | **1** · Um ponto percorre a primeira rota. As outras duas ficam visivelmente na fila. O relógio de 1,2 s ilustra um instante intermediário da animação. |
| [06:48–07:31](https://youtu.be/b_yP7fhGwK8?t=408) | Amazon R$ 249,90, Mercado Livre R$ 229,90 e Magazine Luiza R$ 239,90. As consultas são independentes. O desafio mantém um núcleo. | **2** · Fixar os três preços e a régua de 6 s. Perguntar quanto tempo levaria começar as consultas juntas. Aguardar **Rodar as três juntas**. |
| [07:31–08:06](https://youtu.be/b_yP7fhGwK8?t=451) | As chamadas iniciam as consultas. `Promise.all` aguarda as respostas. O núcleo fica livre nos intervalos de espera. A tela indica cerca de 2,0 s. | **3** · Três pulsos partem em rápida sucessão. Sobrepor as três esperas. Manter a régua anterior acima, na mesma escala, e parar na última resposta. Distinguir os breves envios e retornos das áreas hachuradas de espera. |
| [08:07–08:45](https://youtu.be/b_yP7fhGwK8?t=487) | A pergunta muda para o processamento de um vídeo em 480p, 720p e 1080p. | **4** · Preservar a posição do servidor da tela 1. A busca dá lugar ao envio do vídeo e as lojas dão lugar às resoluções. Aguardar **Rodar com 1 núcleo**. |
| [08:45–09:14](https://youtu.be/b_yP7fhGwK8?t=525) | As conversões exigem processamento. Um núcleo alterna entre elas. Em [09:10](https://youtu.be/b_yP7fhGwK8?t=550) as barras indicam 60%, 60% e 54%. | **5** · Um marcador atravessa os blocos de uma fita. Ao mudar de bloco, trocar a indicação de tarefa ativa e congelar a barra anterior. Deixar o aluno pausar e inspecionar. |
| [09:15–09:25](https://youtu.be/b_yP7fhGwK8?t=555) | Três núcleos trabalham simultaneamente, um por resolução. As três conclusões aparecem até o corte. | **6** · Ao acionar **Distribuir em 3 núcleos**, a fita se divide em três trilhas. As barras avançam ao mesmo tempo. Parar nas três confirmações. |

**Leitura da fonte** — Em duas passagens, a dublagem em espanhol soa como “doze”. O cronômetro e a régua exibem **2,0 s**, coerentes com três esperas de 2 s sobrepostas. Esse é o valor adotado para o exemplo das lojas. As conversões não recebem duração em segundos nem fator de aceleração. O recorte termina em 09:25.

## Fechamento e caminhos de volta

1. **Ensaiar resposta** abre a tela 7, sem diagrama, código ou termos que entreguem a explicação. A pergunta recebe o foco. A pessoa fala no próprio ritmo. Não há gravação ou avaliação automática.
2. **Conferir minha resposta** revela a tela 8. O aluno compara o que disse com três pontos. Conseguiu explicar a sobreposição das esperas, a alternância em um núcleo e a execução simultânea em três?
3. **Rever cena** abre só o trecho escolhido, respectivamente 3, 5 ou 6. **Voltar à conferência** interrompe a reprodução e restaura a posição e o foco do botão de origem. **Ensaiar de novo** oculta os pontos e retorna à pergunta.
4. **No celular**, o quadro 9 orienta a disposição dos mesmos exemplos. Ele é uma referência para Design, fora da sequência do aluno. Em 320 × 568, empilhar faixas com rótulos e controles abaixo. Preservar a escala de 6 s das lojas e a indicação textual de tarefa ativa nas conversões.

Na aplicação proposta, **Pausar**, **Continuar**, **Rever cena** e **Voltar ao início** ficam disponíveis nas execuções. Sair, voltar ou repetir cancela os eventos e sons antigos. Com movimento reduzido, trocar trajetórias por estados sucessivos com a mesma informação. As ações funcionam por teclado e toque, sem depender de cor ou áudio.

## Critérios para avaliar o primeiro protótipo

- Antes de cada previsão, aguardar sem interagir. O resultado deve permanecer oculto. Depois de rodar, conferir se o tempo de leitura ficou fora da régua.
- Comparar os resultados das lojas. A ordem de disparo muda, os três preços e o menor valor permanecem iguais. A régua apresenta 6 s e cerca de 2 s com o mesmo núcleo.
- Pausar a conversão com um núcleo em momentos diferentes. Em cada instante de processamento, apenas uma tarefa deve estar ativa. Ao distribuir em três núcleos, deve ser possível observar três tarefas ativas juntas.
- Repetir, trocar de cena e sair durante a reprodução. Confirmar que nenhuma resposta ou animação antiga altera a nova cena. Repetir por teclado, toque, com som desligado e movimento reduzido.
- Fazer o ensaio, abrir cada revisão, voltar e ensaiar de novo. A pessoa deve conseguir explicar com as próprias palavras por que esperar uma resposta e processar uma conversão têm efeitos diferentes. Observar o que precisou rever. A validação com alunos continua pendente.

