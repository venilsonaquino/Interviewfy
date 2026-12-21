(() => {
  "use strict";

  const tcpPrompt = "Quem envia a próxima mensagem? Selecione o navegador ou o servidor.";
  const steps = [
    {
      name: "intro",
      answer: "enter",
      prompt: "Pressione Enter para começar.",
      narration: "O navegador precisa descobrir o endereço IP do servidor."
    },
    {
      name: "dns",
      answer: "google.com",
      prompt: "Selecione na tabela o domínio que aparece no navegador.",
      narration: "O DNS devolve o endereço IP de google.com.",
      hint: "Compare o domínio na barra de endereço com os nomes da tabela."
    },
    {
      name: "syn",
      answer: "client",
      prompt: "Selecione quem pede para estabelecer a conexão.",
      narration: "SYN — O navegador pede uma conexão ao servidor.",
      hint: "Pense em quem acabou de descobrir o endereço IP e precisa se conectar."
    },
    {
      name: "synack",
      answer: "server",
      prompt: tcpPrompt,
      narration: "SYN-ACK — O servidor confirma que recebeu o pedido e está pronto.",
      hint: "Observe quem recebeu o pedido de conexão. Quem deve responder?",
      replayPrevious: true
    },
    {
      name: "ack",
      answer: "client",
      prompt: tcpPrompt,
      narration: "ACK — O navegador confirma que recebeu a resposta. A conexão está estabelecida.",
      hint: "Quem recebeu a resposta do servidor precisa confirmar o recebimento.",
      replayPrevious: true
    },
    {
      name: "risk",
      answer: "protect",
      prompt: "Os dados capturados estão legíveis. Proteja a comunicação com TLS.",
      narration: "O navegador verifica o certificado do servidor e estabelece as chaves criptográficas."
    },
    {
      name: "tls",
      answer: "continue",
      prompt: "A captura ficou ilegível. Volte para comparar ou continue.",
      narration: "Endereço IP identificado, conexão estabelecida e comunicação protegida."
    },
    {
      name: "get",
      answer: "client",
      prompt: "Selecione quem envia o pedido da página.",
      narration: "O navegador envia uma requisição GET para pedir o conteúdo da página.",
      hint: "Pense em quem ainda está aguardando a página aparecer."
    },
    {
      name: "response",
      answer: "server",
      prompt: "Selecione quem devolve a resposta com o HTML da página.",
      narration: "O servidor processa o pedido e devolve o HTML. O navegador exibe a página.",
      hint: "Observe onde o pedido GET chegou. Quem recebeu a requisição?"
    },
    {
      name: "finish",
      prompt: "Você saberia responder o que acontece por baixo dos panos quando você digita uma URL, como http://google.com no seu navegador e pressiona Enter, até que a página seja exibida na sua tela?"
    }
  ];

  let current = 0;
  let furthest = 0;
  let pending = null;
  let currentHint = "";
  let presentationTopic = "shopping";

  function render(hint = "", resuming = false) {
    currentHint = hint;
    const step = steps[current];
    if (step.name !== "finish") window.interview.reset();
    window.scene.render({
      step: step.name,
      resuming,
      busy: Boolean(pending),
      hint,
      message: pending ? step.narration : step.prompt,
      canBack: current > 0 || Boolean(pending),
      canReplay: current > 0 || Boolean(pending),
      visited: steps.slice(0, furthest + 1).map(item => item.name),
      action: pending ? step.name : ""
    });
    if (step.name === "finish" && !resuming) window.interview.start();
  }

  function moveTo(index, hint = "") {
    pending?.abort();
    pending = null;
    current = index;
    furthest = Math.max(furthest, current);
    render(hint);
  }

  async function play(index, hint = "") {
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    current = index;
    render(hint);
    try {
      await window.scene.play(steps[index].name, controller.signal);
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error(error);
      controller.abort();
      pending = null;
      render("A animação foi interrompida. Tente novamente.");
      return;
    }
    if (controller.signal.aborted) return;
    moveTo(index + 1, hint);
  }

  function choose(value) {
    if (pending || current === steps.length - 1) return;
    const step = steps[current];
    if (value === step.answer) return play(current);
    if (step.replayPrevious) return play(current - 1, step.hint);
    if (step.hint) render(step.hint);
  }

  function back() {
    moveTo(pending ? current : Math.max(current - 1, 0));
  }

  function replay() {
    if (pending) return play(current, currentHint);
    if (current > 0) return play(current - 1, currentHint);
  }

  function reset() {
    furthest = 0;
    moveTo(0);
    document.getElementById("enter").focus({ preventScroll: true });
  }

  function jump(name) {
    const index = steps.findIndex(step => step.name === name);
    if (index >= 0 && index <= furthest) moveTo(index);
  }

  function switchMode(mode) {
    pending?.abort();
    pending = null;
    if (document.body.dataset.mode === "presentation") {
      window.presentation.stop();
      window.languages.setPresentation(false);
    }
    if (document.body.dataset.mode === "challenge2") {
      window.challenge2.stop();
      window.lab.stop();
      document.getElementById("lab-menu").hidden = true;
      document.getElementById("challenge2").hidden = true;
      document.querySelector(".crumb strong").textContent = "Desafio 1";
    }
    window.learn.stop();
    window.interview.reset();
    document.body.dataset.mode = mode;
  }

  function menu() {
    const fromChallenge = document.body.dataset.mode === "challenge2";
    const fromPresentation = document.body.dataset.mode === "presentation";
    switchMode("menu");
    window.scene.menu();
    if (fromChallenge) document.getElementById("challenge2-open").focus();
    if (fromPresentation) document.getElementById(presentationTopic === "phishing" ? "phishing-open" : "presentation-open").focus();
  }

  function present(topic) {
    switchMode("presentation");
    presentationTopic = topic;
    window.languages.setPresentation(true);
    document.querySelector(".opening").hidden = true;
    window.presentation.start(topic);
  }

  function challenges() {
    const returning = !document.getElementById("lab").hidden;
    switchMode("challenge2");
    document.querySelector(".opening").hidden = true;
    document.querySelector(".crumb strong").textContent = "Desafio 2";
    document.title = "Interviewfy — Desafio 2";
    document.getElementById("lab-menu").hidden = false;
    document.getElementById(returning ? "lab-practice" : "lab-study").focus();
    window.scrollTo(0, 0);
  }
  document.getElementById("challenge2-open").addEventListener("click", challenges);
  document.getElementById("presentation-open").addEventListener("click", () => present("shopping"));
  document.getElementById("phishing-open").addEventListener("click", () => present("phishing"));
  document.getElementById("presentation-exit").addEventListener("click", menu);
  document.getElementById("lab-exit").addEventListener("click", menu);
  document.getElementById("lab-practice").addEventListener("click", () => {
    document.getElementById("lab-menu").hidden = true;
    window.lab.start(challenges);
  });
  document.getElementById("lab-study").addEventListener("click", () => {
    document.getElementById("lab-menu").hidden = true;
    document.getElementById("challenge2").hidden = false;
    window.challenge2.start();
  });

  function study() {
    switchMode("learn");
    window.learn.start();
  }

  function practice() {
    switchMode("practice");
    reset();
  }

  function restoreFinish() {
    window.learn.stop();
    document.body.dataset.mode = "practice";
    render("", true);
  }

  window.app = { menu, study, practice };
  window.practice = { choose, back, replay, reset, jump, restoreFinish };
  document.addEventListener("keydown", event => {
    if (event.repeat && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      return;
    }
    if (document.body.dataset.mode !== "practice") return;
    if (current !== 0 || pending || event.target !== document.body) return;
    if (event.key !== "Enter" || event.isComposing || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    choose("enter");
  });
  menu();
})();
