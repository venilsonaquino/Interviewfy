(() => {
  "use strict";

  // Each row pairs the original UI copy with its US English equivalent.
  const messages = [
    ["Idioma", "Language"],
    ["Desafio 1", "Challenge 1"],
    ["Programador JR", "Junior Developer"],
    ["Trocar de modo", "Switch modes"],
    ["Desativar som", "Mute"],
    ["Ativar som", "Unmute"],
    ["Tela cheia", "Full screen"],
    ["Sair da tela cheia", "Exit full screen"],
    ["Tela cheia indisponível neste navegador", "Full screen is unavailable in this browser"],
    ["Pergunta da entrevista", "Interview question"],
    ["Você saberia responder o que acontece", "Can you explain what happens"],
    ["por baixo dos panos", "behind the scenes"],
    ["quando você digita uma", "from the moment you type a"],
    [", como", "like"],
    ["no seu navegador e pressiona", "in your browser and press"],
    [", até que a página seja exibida na sua tela?", "until the page appears on your screen?"],
    ["destino:", "destination:"],
    ["Escolha como começar", "Choose how to start"],
    ["Aprender", "Learn"],
    ["Acompanhe o caminho da mensagem", "Follow the message on its journey"],
    ["Praticar", "Practice"],
    ["Escolha o próximo passo", "Choose the next step"],
    ["Pressionar Enter", "Press Enter"],
    ["Cena interativa", "Interactive scene"],
    ["Protocolos", "Protocols"],
    ["Voltar à conferência", "Back to self-check"],
    ["Demonstração guiada", "Guided demo"],
    ["Rever capítulo", "Replay chapter"],
    ["Rever desde o início", "Replay from the start"],
    ["Praticar agora", "Practice now"],
    ["Voltar", "Back"],
    ["Rever animação", "Replay animation"],
    ["Rever", "Replay"],
    ["Recomeçar", "Restart"],
    ["Quem envia a próxima mensagem? Selecione o navegador ou o servidor.", "Who sends the next message? Select the browser or the server."],
    ["A animação foi interrompida. Tente novamente.", "The animation stopped. Try again."],
    ["Sua vez na entrevista", "Your turn to answer"],
    ["Responda em voz alta, no seu ritmo. Sua voz não será gravada.", "Answer out loud at your own pace. Your voice won’t be recorded."],
    ["Conferir minha resposta", "Check my answer"],
    ["Rever trecho", "Review section"],
    ["Expliquei", "I explained this"],
    ["Quero rever", "I want to review this"],
    ["O que você conseguiu explicar?", "What were you able to explain?"],
    ["Voltar ao início", "Back to home"],
    ["Ensaiar de novo", "Try again"],
    ["Endereço IP identificado", "IP address found"],
    ["Conexão estabelecida", "Connection established"],
    ["Comunicação protegida", "Communication secured"],
    ["Pedido", "Request"],
    ["Resposta", "Response"],
    ["Destino", "Destination"],
    ["Identidade verificada", "Identity verified"],
    ["Certificado digital", "Digital certificate"],
    ["Página exibida", "Page displayed"],
    ["Pausar", "Pause"],
    ["Continuar", "Continue"],
    ["quero conectar", "let’s connect"],
    ["recebi, estou pronto", "got it, I’m ready"],
    ["recebi também", "got it too"],
    ["Navegador", "Browser"],
    ["Servidor", "Server"],
    ["Capturado", "Captured"],
    ["Capturado · ilegível", "Captured · unreadable"],
    ["senha: 123456", "password: 123456"],
    ["cartão: 4111 1111", "card: 4111 1111"],
    ["Proteger conexão", "Secure connection"],
    ["Seu Wi-Fi", "Your Wi-Fi"],
    ["Provedor", "ISP"],
    ["Roteador", "Router"],
    ["Voltar à prática", "Back to practice"],
    ["Recomeçar prática", "Restart practice"],
    ["Processando…", "Processing…"],
    ["Certificado digital · google.com", "Digital certificate · google.com"],
    ["Interviewfy — Desafio 1", "Interviewfy — Challenge 1"],
    ["Aprender · Trocar de modo", "Learn · Switch modes"],
    ["Interviewfy — Aprender • Desafio 1", "Interviewfy — Learn • Challenge 1"],
    ["Praticar · Trocar de modo", "Practice · Switch modes"],
    ["Interviewfy — Praticar • Desafio 1", "Interviewfy — Practice • Challenge 1"],
    ["Rever trecho de DNS", "Review the DNS section"],
    ["Minha resposta sobre DNS", "My answer about DNS"],
    ["Rever trecho de TCP", "Review the TCP section"],
    ["Minha resposta sobre TCP", "My answer about TCP"],
    ["Rever trecho de TLS", "Review the TLS section"],
    ["Minha resposta sobre TLS", "My answer about TLS"],
    ["Rever trecho de HTTP", "Review the HTTP section"],
    ["Minha resposta sobre HTTP", "My answer about HTTP"],
    ["Pressione Enter para começar.", "Press Enter to begin."],
    ["O navegador precisa descobrir o endereço IP do servidor.", "The browser needs to find the server’s IP address."],
    ["Selecione na tabela o domínio que aparece no navegador.", "Select the domain in the table that matches the one in the browser."],
    ["O DNS devolve o endereço IP de google.com.", "DNS returns the IP address for google.com."],
    ["Compare o domínio na barra de endereço com os nomes da tabela.", "Compare the domain in the address bar with the names in the table."],
    ["Selecione quem pede para estabelecer a conexão.", "Select the side that requests a connection."],
    ["SYN — O navegador pede uma conexão ao servidor.", "SYN — The browser asks the server to establish a connection."],
    ["Pense em quem acabou de descobrir o endereço IP e precisa se conectar.", "Which side just found the IP address and needs to connect?"],
    ["SYN-ACK — O servidor confirma que recebeu o pedido e está pronto.", "SYN-ACK — The server acknowledges the request and is ready."],
    ["Observe quem recebeu o pedido de conexão. Quem deve responder?", "Who received the connection request? Who should respond?"],
    ["ACK — O navegador confirma que recebeu a resposta. A conexão está estabelecida.", "ACK — The browser acknowledges the response. The connection is established."],
    ["Quem recebeu a resposta do servidor precisa confirmar o recebimento.", "The side that received the server’s response needs to acknowledge it."],
    ["Os dados capturados estão legíveis. Proteja a comunicação com TLS.", "The captured data is readable. Secure the connection with TLS."],
    ["O navegador verifica o certificado do servidor e estabelece as chaves criptográficas.", "The browser checks the server’s certificate and establishes encryption keys."],
    ["A captura ficou ilegível. Volte para comparar ou continue.", "The captured data is now unreadable. Go back to compare or continue."],
    ["Endereço IP identificado, conexão estabelecida e comunicação protegida.", "IP address found, connection established, and communication secured."],
    ["Selecione quem envia o pedido da página.", "Select the side that requests the page."],
    ["O navegador envia uma requisição GET para pedir o conteúdo da página.", "The browser sends a GET request for the page content."],
    ["Pense em quem ainda está aguardando a página aparecer.", "Which side is still waiting for the page to appear?"],
    ["Selecione quem devolve a resposta com o HTML da página.", "Select the side that returns the response with the page’s HTML."],
    ["O servidor processa o pedido e devolve o HTML. O navegador exibe a página.", "The server processes the request and returns the HTML. The browser displays the page."],
    ["Observe onde o pedido GET chegou. Quem recebeu a requisição?", "Where did the GET request go? Who received it?"],
    ["Você saberia responder o que acontece por baixo dos panos quando você digita uma URL, como http://google.com no seu navegador e pressiona Enter, até que a página seja exibida na sua tela?", "Can you explain what happens behind the scenes from the moment you type a URL like http://google.com in your browser and press Enter until the page appears on your screen?"],
    ["O entrevistador quer saber se você entende como o navegador e o servidor se comunicam pela rede.", "The interviewer wants to know if you understand how the browser and server communicate over the network."],
    ["Após o Enter, o navegador precisa descobrir para onde enviar o pedido.", "After you press Enter, the browser needs to find out where to send the request."],
    ["O DNS funciona como uma agenda telefônica da internet. O navegador consulta google.com.", "DNS works like the internet’s phone book. The browser looks up google.com."],
    ["O DNS devolve o endereço IP de google.com. Neste exemplo, é 142.250.79.46.", "DNS returns the IP address for google.com. In this example, it’s 142.250.79.46."],
    ["O navegador e o servidor trocam três mensagens para estabelecer a conexão TCP.", "The browser and server exchange three messages to establish a TCP connection."],
    ["SYN-ACK — O servidor confirma que recebeu o pedido e avisa que está pronto.", "SYN-ACK — The server acknowledges the request and signals that it’s ready."],
    ["ACK — O navegador confirma que recebeu a resposta do servidor.", "ACK — The browser acknowledges the server’s response."],
    ["Os dados passam por vários equipamentos de rede entre o navegador e o servidor.", "Data passes through several network devices between the browser and the server."],
    ["Quem intercepta a comunicação desprotegida consegue ler os dados.", "Anyone who intercepts unprotected traffic can read the data."],
    ["Com o TLS, o navegador verifica a identidade do servidor pelo certificado digital.", "With TLS, the browser uses a digital certificate to verify the server’s identity."],
    ["As chaves criptográficas protegem a comunicação. Os dados capturados ficam ilegíveis.", "Encryption keys secure the connection. The captured data becomes unreadable."],
    ["O navegador já sabe o IP e tem uma conexão estabelecida e protegida.", "The browser now has the IP address and a secure, established connection."],
    ["O navegador envia uma requisição HTTP do tipo GET para pedir o conteúdo da página.", "The browser sends an HTTP GET request for the page content."],
    ["O servidor recebe o pedido e o processa.", "The server receives and processes the request."],
    ["O servidor envia a resposta com o HTML da página de volta ao navegador.", "The server sends the response with the page’s HTML back to the browser."],
    ["O navegador recebe a resposta e exibe a página.", "The browser receives the response and displays the page."],
    ["Expliquei que o navegador consulta o DNS para descobrir o IP de google.com? No exemplo, o endereço é 142.250.79.46.", "Did I explain how the browser uses DNS to find the IP address for google.com? In this example, it’s 142.250.79.46."],
    ["Expliquei que o navegador envia SYN, o servidor responde com SYN-ACK e o navegador envia ACK? A conexão se estabelece depois da terceira mensagem.", "Did I explain that the browser sends SYN, the server replies with SYN-ACK, and the browser sends ACK? The third message establishes the connection."],
    ["Expliquei como o certificado permite verificar a identidade do servidor e como as chaves protegem a comunicação? Na cena, os dados capturados ficam ilegíveis.", "Did I explain how the certificate helps verify the server’s identity and how encryption keys secure the connection? The captured data becomes unreadable in the demo."],
    ["Expliquei que o navegador envia o GET, o servidor processa o pedido e devolve 200 OK com o HTML, e o navegador exibe a página?", "Did I explain that the browser sends a GET request, the server processes it and returns 200 OK with the HTML, and the browser displays the page?"],
    ["Protocolo", "Protocol"]
  ];
  const catalogs = {
    "en-US": new Map(messages),
    "pt-BR": new Map(messages.map(([pt, en]) => [en, pt]))
  };
  const selector = document.getElementById("language");
  const storageKey = "interviewfy.language";
  const attributes = ["title", "aria-label"];
  let language = "pt-BR";
  try {
    if (localStorage.getItem(storageKey) === "en-US") language = "en-US";
  } catch {
    // Storage may be disabled for this origin.
  }

  function translate(value) {
    const key = value.trim();
    const replacement = catalogs[language].get(key);
    if (!replacement) return value;
    // The English question uses spaces where Portuguese uses commas.
    if (key.startsWith(",")) return " " + replacement + value.slice(key.length);
    if (replacement.startsWith(",")) return replacement + value.trimStart().slice(key.length);
    return value.replace(key, replacement);
  }

  function localize(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const translated = translate(node.data);
      if (node.data !== translated) node.data = translated;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches("script, style, svg, option")) return;
    for (const name of attributes) {
      const value = node.getAttribute(name);
      if (!value) continue;
      const translated = translate(value);
      if (translated !== value) node.setAttribute(name, translated);
    }
    node.childNodes.forEach(localize);
  }

  // Update only new content during playback. Keep animated elements and focus intact.
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === "childList") record.addedNodes.forEach(localize);
      else localize(record.target);
    }
  });

  function applyLanguage() {
    observer.disconnect();
    selector.value = language;
    document.documentElement.lang = language;
    localize(document.documentElement);
    observer.observe(document.documentElement, {
      subtree: true, childList: true, characterData: true, attributeFilter: attributes
    });
  }

  selector.addEventListener("change", () => {
    language = selector.value;
    applyLanguage();
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      // Keep the in-memory selection for this session.
    }
  });
  applyLanguage();
})();
