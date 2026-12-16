# PBI-005 · Português (Brasil) e English (US)

**Interviewfy · Proposta para alinhamento entre PO, Design e Desenvolvimento**

## PO · Objetivo e escopo

Como pessoa que se prepara para uma entrevista técnica, quero escolher entre **Português (Brasil)** e **English (US)** para estudar, praticar e ensaiar no idioma da minha entrevista.

- **Preferência inicial.** Usar português do Brasil na primeira visita para preservar a experiência atual. Após uma escolha, abrir a plataforma no último idioma selecionado no mesmo navegador e origem.
- **Jornada completa.** Traduzir abertura, navegação, Aprender, Praticar, Ensaio oral, conferência e revisão do Desafio 1. Incluir capítulos, pergunta de entrevista, dicas, alternativas, feedback, textos das cenas, mensagens de estado e nomes acessíveis. Aplicar a mesma regra a Praticar selecionados quando o [PBI-004](PBI-004-praticar-selecionados.md) estiver implementado.
- **Troca em andamento.** Atualizar a tela imediatamente e preservar o modo, o capítulo ou decisão atual, as marcações da conferência, o estado de reprodução e a preferência de som. Recarregar a página mantém o idioma e segue as regras de sessão já existentes.
- **Conteúdo técnico.** Traduzir explicações e instruções. Preservar siglas, endereços, código e mensagens que fazem parte dos exemplos, como `SYN-ACK`, `GET` e `200 OK`. Revisar a equivalência técnica e pedagógica das duas versões antes do aceite.
- **Limites.** Preferência por conta, sincronização entre dispositivos, tradução automática e novos idiomas ficam fora desta entrega.

## Design · Seletor e comportamento

- Exibir a bandeira do Brasil para Português (Brasil) e a dos Estados Unidos para English (US). Manter o nome completo ao lado da bandeira ativa. Em navegadores que permitem personalizar as opções do controle nativo, incluir também as bandeiras na lista e marcar a opção selecionada.

- Posicionar o seletor no cabeçalho, acessível desde a abertura e durante os modos da plataforma, inclusive em tela cheia. Usar um controle nativo com o rótulo **Idioma** ou **Language** e as opções **Português (Brasil)** e **English (US)** nos dois idiomas. Mostrar a opção ativa no próprio controle.
- Aplicar a troca ao confirmar a opção, sem modal. Manter o foco no seletor e a tela na etapa atual para que a pessoa possa continuar de onde parou.
- Validar os dois idiomas a 320 px e em desktop. Permitir quebra de linha onde necessário e acomodar o seletor no cabeçalho sem encobrir os controles de modo, áudio e tela cheia.
- Entregar o fluxo de troca na abertura, durante uma decisão e na conferência, com textos de interface e estados revisados nos dois idiomas.

## Desenvolvimento · Implementação

- Carregar um catálogo por idioma antes da primeira renderização interativa. Dar chaves estáveis aos textos estáticos e dinâmicos de [index.html](../index.html), [app.js](../app.js), [scene.js](../scene.js), [learn.js](../learn.js), [lesson-view.js](../lesson-view.js), [interview.js](../interview.js) e [interview-view.js](../interview-view.js). Conferir também textos gerados por CSS, SVG e atributos de acessibilidade.
- Usar `pt-BR` e `en-US` como valores de preferência. Validar o valor obtido de `localStorage` e iniciar em `pt-BR` quando estiver ausente, inválido ou indisponível. Se a gravação falhar, manter a escolha em memória durante a sessão.
- Atualizar `document.documentElement.lang`, o título da página e os textos acessíveis na troca. Usar a formatação do idioma ativo para contagens e plurais quando aplicável. Marcar o idioma de cada opção no seletor.
- Manter o idioma separado do estado dos fluxos. Atualizar os textos a partir do estado atual, inclusive em retornos assíncronos de animação. Preservar IDs, eventos, decisões e temporizadores ao trocar o idioma. Verificar a paridade das chaves dos dois catálogos e rodar as regressões do [PBI-002](../tests/pbi-002.cjs) e do [PBI-003](../tests/pbi-003.cjs).

## Critérios de aceite

| ID | Cenário | Resultado esperado |
| --- | --- | --- |
| CA-01 | Abrir sem preferência salva, escolher English (US) e recarregar. Voltar para Português (Brasil) e abrir em outra aba da mesma origem. | A primeira abertura usa `pt-BR`. Cada nova abertura usa a última escolha válida. O título, o seletor e o atributo `lang` refletem o idioma ativo. |
| CA-02 | Percorrer Aprender, Praticar, Ensaio oral, conferência e revisão em cada idioma, incluindo uma resposta incorreta. | Instruções, dicas, feedback, cenas, rótulos de controles e nomes acessíveis correspondem ao idioma selecionado. Os dados e comandos dos exemplos continuam iguais. |
| CA-03 | Alternar o idioma com um capítulo pausado e novamente durante uma animação de Praticar. | A posição, a reprodução, o som e a decisão corrente são preservados. A animação termina uma vez e os textos que surgem depois usam o idioma ativo. |
| CA-04 | Marcar itens na conferência, trocar o idioma e rever um trecho. | As marcações e a navegação de retorno são preservadas. Se Praticar selecionados estiver disponível, sua contagem e suas ações acompanham o idioma ativo. |
| CA-05 | Trocar de idioma com teclado e leitor de tela. Repetir em uma tela de 320 px e em tela cheia. | O controle é localizável, sua opção ativa é anunciada, o foco permanece nele após a troca e os controles continuam acessíveis sem sobreposição ou rolagem horizontal. |
| CA-06 | Abrir com uma preferência inválida ou armazenamento indisponível. | A plataforma abre em português. A troca continua funcionando durante a sessão. |

## Aprovação para desenvolvimento

- **PO** valida o idioma inicial, a cobertura da jornada e a equivalência do conteúdo didático.
- **Design** valida a posição do seletor, os textos, o comportamento responsivo e a navegação acessível.
- **Desenvolvimento** valida o inventário de textos, a atualização sem perda de estado e os cenários de regressão.
