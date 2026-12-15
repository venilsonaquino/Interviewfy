(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const opening = $(".opening");
  const game = $("#game");
  const footer = $("footer");
  const stage = $("#stage");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const icon = (id, cls = "") => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const choices = [
    ["youtube.com", "208.65.153.238"], ["github.com", "140.82.112.4"],
    ["google.com", "142.250.79.46"], ["linkedin.com", "13.107.42.14"], ["netflix.com", "54.237.226.164"]
  ];
  const protocols = [
    ["DNS", "dns"], ["TCP", "syn"], ["TLS", "risk"], ["HTTP", "get"]
  ];
  const chapter = { dns: 0, syn: 1, synack: 1, ack: 1, risk: 2, tls: 2, get: 3, response: 3 };
  let state;

  function browser(home = false) {
    return `<span class="browser" aria-hidden="true">
      <span class="window-top"><i></i><i></i><i></i>
        ${home ? '<span class="tab"><b>G</b> Google <span>×</span></span>' : ""}
      </span>
      <span class="address">${icon("arrow","reverse")}${icon("arrow")}${icon("replay")}
        <span class="url">${icon("find")}<span>https://google.com</span></span>
      </span>
      ${home ? `<span class="google">${[..."Google"].map(ch => "<span>" + ch + "</span>").join("")}</span>
        <span class="search">
          <svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>
          <svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v3"/></svg>
          <svg viewBox="0 0 24 24"><path d="M3 10V7q0-2 2-2h3l2-2h4l2 2h3q2 0 2 2v5M3 15v3q0 2 2 2h6"/><circle cx="12" cy="12" r="4"/><circle cx="19" cy="18" r="1.4"/></svg>
        </span>` : '<span class="loading"><i></i><i></i><i></i><i></i></span>'}
    </span>`;
  }

  $("#hero-browser").innerHTML = browser(true);
  $("#protocols").innerHTML = protocols.map(([name, step], i) =>
    `<button data-jump="${step}"><b>${i+1}</b>${name}</button>`).join("");

  function directory(interactive = true) {
    return `<section class="directory">
      <h2>DNS <span>Domain Name System</span></h2>
      ${choices.map(([domain, ip]) => {
        const row = `${domain}<i></i><strong>${ip}</strong>`;
        return interactive ? `<button data-choice="${domain}">${row}</button>`
          : `<div class="record" data-domain="${domain}">${row}</div>`;
      }).join("")}
    </section>`;
  }

  const exchange = {
    syn:      { label: "SYN", text: "quero conectar", origin: "client" },
    synack:   { label: "SYN-ACK", text: "recebi, estou pronto", origin: "server" },
    ack:      { label: "ACK", text: "recebi também", origin: "client" },
    get:      { label: "GET / HTTP/1.1", text: "Host: google.com", origin: "client" },
    response: { label: "HTTP/1.1 200 OK", text: "&lt;html&gt; … &lt;/html&gt;", origin: "server" }
  };

  function endpoint(side, interactive, unknown) {
    const client = side === "client";
    const caption = client ? "Navegador" : "Servidor";
    const server = `<span class="tower" aria-hidden="true">
      <span class="vents"></span>
      ${'<span class="bay"><i></i></span>'.repeat(6)}
      <span class="power"></span>
    </span>`;
    const content = `<span class="device">${client ? browser() : server}</span>
      <span class="endpoint-label">${caption}</span>
      <span class="endpoint-detail">${client ? "google.com" : unknown ? "???.???.???.???" : "142.250.79.46"}</span>`;
    if (interactive) {
      return `<button class="endpoint ${side}" data-choice="${side}" aria-label="${caption}">${content}</button>`;
    }
    return `<div class="endpoint ${side}">${content}</div>`;
  }

  function handshake(step, explain = false) {
    const messages = ["syn", "synack", "ack"];
    return `<h2>Protocolo <em>TCP</em></h2>
      <div class="subheading">Three-way handshake</div>
      <div class="sequence">${messages.map((name, i) => {
        const done = i < messages.indexOf(step);
        return `<span class="${done ? 'sent' : ''}"><b>${i + 1}</b>${done || explain ? exchange[name].label : "?"}</span>`;
      }).join("")}</div>`;
  }

  function capture(protectedData, interactive = true) {
    return `<div class="security">
      <div class="capture ${protectedData ? 'safe' : ''}">
        <svg class="observer" viewBox="0 0 100 100" aria-hidden="true">
          <path fill="#171923" stroke="#393c4c" d="M7 90q1-23 25-29C0 -5 100 -5 68 61q24 6 25 29Z"/>
          <ellipse fill="#090911" stroke="#363849" cx="50" cy="42" rx="18" ry="20"/>
          <path stroke-width="4" d="M42 40h1m14 0h1"/>
          <path stroke="#505360" fill="#222631" d="M13 91h74L81 65H19Z"/>
          <path stroke-width="4" d="m46 78 4-2 4 2-4 2Z"/>
        </svg>
        <div class="captured"><strong>Capturado${protectedData ? " · ilegível" : ""}</strong>
          <div>${protectedData ? "••••••••••••••••<br>••••••••••<br>••••••••••••" : "email: ana@email.com<br>senha: 123456<br>cartão: 4111 1111"}</div>
        </div>
      </div>
      ${!interactive ? "" : protectedData
        ? `<button class="primary" data-choice="continue">Continuar ${icon("arrow")}</button>`
        : `<button class="primary" data-choice="protect">${icon("lock")} Proteger conexão</button>`}
    </div>`;
  }

  function packet(name) {
    const data = exchange[name];
    return `<span class="packet">${icon("arrow", data.origin === "server" ? "reverse" : "")}
      <span><b>${data.label}</b><span>${data.text}</span></span></span>`;
  }

  function practiceScene(step) {
    const dns = step === "dns";
    const secure = ["tls", "get", "response"].includes(step);
    const tls = step === "risk" || step === "tls";
    let heading;
    if (dns) heading = directory();
    else if (chapter[step] === 1) heading = handshake(step);
    else if (tls) heading = '<h2>Protocolo <em>TLS</em></h2>';
    else heading = '<h2>Protocolo <em>HTTP</em></h2>';
    const prior = {synack: "syn", ack: "synack", response: "get"}[step];
    return `<div class="world">
      <div class="scene-heading">${heading}</div>
      <div class="network">
        ${endpoint("client", !!exchange[step], dns)}
        <div class="route ${secure ? "protected" : ""}">
          <div class="wire"></div>
          <div class="rail">
            ${dns ? '<span class="query">google.com ?</span>' : ""}
            ${step === "risk" ? '<div class="devices"><span>Seu Wi-Fi</span><span>Provedor</span><span>Roteador</span></div>' : ""}
            ${secure ? icon("lock", "padlock") : ""}
            ${prior && !state.busy ? packet(prior) : ""}
          </div>
          <small>Internet</small>
        </div>
        ${endpoint("server", !!exchange[step], dns)}
        <div class="event"></div>
      </div>
      ${tls ? capture(secure) : ""}
    </div>`;
  }

  // The breakpoints move the table and the capture panel relative to the network.
  // Anchor their auxiliary paths to the elements, including after a rotation.
  function connectBranch() {
    const world = $(".world");
    if (!world) return;
    const dns = Boolean(world.querySelector(".directory"));
    const capture = $(".captured");
    if (!dns && !capture) return;

    const bounds = world.getBoundingClientRect();
    const source = $(dns ? ".client .browser" : ".wire").getBoundingClientRect();
    const target = (dns ? $(".directory") : capture).getBoundingClientRect();
    const x = source.left + source.width / 2 - bounds.left;
    const y = source.top - bounds.top;
    const endX = target.left - bounds.left;
    const endY = target.top - bounds.top;
    let curve;
    if (dns) {
      curve = x < endX - 15
        ? `Q ${x} ${target.height / 2} ${endX} ${target.height / 2}`
        : `L ${x} ${target.bottom - bounds.top}`;
    } else {
      const dest = endX + target.width / 2;
      curve = `V ${(y + endY) / 2} H ${dest} V ${endY}`;
    }
    if (!$(".branch")) {
      world.insertAdjacentHTML("afterbegin", '<svg class="branch" aria-hidden="true"><path/></svg>');
    }
    $(".branch path").setAttribute("d", `M ${x} ${y} ${curve}`);
  }

  const observer = new ResizeObserver(connectBranch);
  observer.observe(stage);
  observer.observe($("#lesson-stage"));

  function showMode(mode) {
    const home = mode === "menu";
    const study = mode === "learn";
    const label = study ? "Aprender" : "Praticar";
    document.title = home ? "Interviewfy — Desafio 1" : `Interviewfy — ${label} • Desafio 1`;
    const modes = $("#modes");
    modes.hidden = home;
    modes.innerHTML = icon(study ? "book" : "gamepad") + label + icon("down");
    modes.setAttribute("aria-label", `${label} · Trocar de modo`);
    document.body.classList.remove("playing");
    document.body.dataset.step = "intro";
    $("#mode-choices").hidden = !home;
    $("#enter").hidden = mode !== "practice";
    $("#enter").disabled = false;
    opening.hidden = study;
    game.hidden = !study;
    footer.hidden = true;
    stage.hidden = study;
    $("#protocols").hidden = false;
    $("#review-tools").hidden = true;
    stage.replaceChildren();
    $("#lesson").hidden = !study;
    $("#lesson-stage").replaceChildren();
    $("#hero-browser .url span").textContent = "google.com";
    $("#hint").textContent = "";
    state = null;
    window.scrollTo(0, 0);
  }

  function menu() {
    showMode("menu");
    $("#study").focus({preventScroll: true});
  }

  function render(next) {
    if (!state) showMode("practice");
    const {step, busy, hint, message, canBack, canReplay, visited} = next;
    const changed = state?.step !== step;
    const rebuild = changed || busy || state?.busy;
    const oldFocus = document.activeElement.dataset.choice;
    state = next;
    document.body.dataset.step = step;
    document.body.classList.toggle("playing", busy);
    opening.hidden = step !== "intro";
    game.hidden = !opening.hidden;
    footer.hidden = !canBack;
    $("#back").disabled = !canBack;
    $("#repeat").disabled = !canReplay;
    const oral = step === "finish";
    $("#protocols").hidden = oral;
    $("#repeat").hidden = oral;
    $(".instructions").hidden = oral;
    for (const [id, label] of [["back", oral ? "Voltar à prática" : "Voltar"], ["reset", oral ? "Recomeçar prática" : "Recomeçar"]]) {
      const button = $("#" + id);
      button.title = label;
      button.setAttribute("aria-label", label);
      button.querySelector("span").textContent = label;
    }
    $("#message").textContent = oral ? "" : message;
    $("#hint").textContent = busy ? "" : hint;
    if (oral) {
      stage.replaceChildren();
      if (!next.resuming) effects.sound("finish");
      return;
    }

    for (const [i, button] of [...$("#protocols").children].entries()) {
      button.disabled = !visited.includes(button.dataset.jump) || chapter[step] === i;
      if (chapter[step] === i) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    }
    if (step === "intro") {
      $("#hero-browser .url span").textContent = busy ? "https://google.com" : "google.com";
      stage.replaceChildren();
    } else if (rebuild) {
      stage.innerHTML = practiceScene(step);
      connectBranch();
      if (changed && !busy && !motion.matches) {
        const target = $(".scene-heading");
        target.animate([{opacity: 0}, {opacity: 1}], 370);
        if (step === "dns") {
          const client = $(".client .browser");
          const box = client.getBoundingClientRect();
          client.animate([
            {transform: `translate(${innerWidth/2 - box.left - box.width/2}px, ${innerHeight/2 - box.top - box.height/2}px) scale(1.8)`},
            {transform: "none"}
          ], {duration: 570, easing: "ease-out"});
          $(".tower").animate([{opacity: 0, translate: "50px 0"}, {opacity: 1, translate: "0 0"}], 570);
        }
        if (step === "risk") {
          const focus = $(".capture");
          focus.animate([{transform: "scale(.84)", opacity: 0}, {transform: "scale(1)", opacity: 1}],
            {duration: 520, easing: "ease-out"});
        }
      }
    }

    for (const button of document.querySelectorAll("[data-choice]")) button.disabled = busy;
    if (!busy && document.activeElement === document.body && keyboardInput) {
      const choices = stage.querySelectorAll("[data-choice]");
      const first = step === "intro" ? $("#enter") : choices[0] || $("#reset");
      first.focus({preventScroll: true});
    }
    if (hint && !busy) {
      effects.sound("error");
      if (!motion.matches) {
        $("#hint").animate([{opacity: 0}, {opacity: 1}], 240);
        const item = oldFocus && document.activeElement;
        if (item) item.animate([{translate: "-5px"}, {translate: "5px"}, {translate: "0px"}], 240);
      }
    }
  }

  let keyboardInput = false;
  document.addEventListener("keydown", () => { keyboardInput = true; });
  document.addEventListener("pointerdown", () => { keyboardInput = false; });

  function animate(element, frames, duration, signal, delay = 0) {
    signal.throwIfAborted();
    // Keep the reading time for the still frames, even with reduced motion.
    const still = motion.matches;
    const last = frames.at(-1);
    const effect = element.animate(still ? [last, last] : frames, {
      duration: still ? Math.min(duration, 1250) : duration, delay: still ? 0 : delay,
      easing: "cubic-bezier(.45,0,.18,1)", fill: "both"
    });
    signal.addEventListener("abort", () => effect.cancel(), {once: true});
    return effect.finished;
  }

  function showEvent(content, duration, signal) {
    const event = $(".event");
    event.textContent = content;
    return animate(event, [
      {opacity: 0, transform: "translateY(8px)"},
      {opacity: 1, transform: "translateY(0)", offset: .18},
      {opacity: 1}
    ], duration, signal);
  }

  async function resolveDNS(signal) {
    effects.sound("select");
    const row = $('[data-choice="google.com"]');
    row.classList.add("found");
    const query = $(".query");
    query.textContent = row.querySelector("strong").textContent;
    const from = row.getBoundingClientRect();
    const to = $(".client .browser").getBoundingClientRect();
    const box = query.getBoundingClientRect();
    const dx = to.left + to.width / 2 - box.left - box.width / 2;
    const dy = to.top - box.bottom - 6;
    const x = Math.max(dx, 6 - box.left);
    const y = to.right < from.left ? dy : Math.max(dy, $(".directory").getBoundingClientRect().bottom + 2 - box.top);
    await animate(query, [
      {opacity: 0, translate: `0px ${from.bottom - box.top}px`},
      {opacity: 1, translate: "0px 0px", offset: .5},
      {translate: `${x}px ${y}px`, opacity: 1}
    ], 1250, signal);
    signal.throwIfAborted();
    effects.sound("receive");
    $(".server .endpoint-detail").textContent = query.textContent;
    await animate($(".wire"), [
      {background: "#ff913f", transform: "scaleX(0)"},
      {background: "#ff913f", transform: "scaleX(1)", offset: .7},
      {background: "#ff913f"}
    ], 900, signal);
  }

  async function playExchange(step, signal) {
    const {origin} = exchange[step];
    const fromServer = origin === "server";
    const slow = !!state.hint;
    const rail = $(".rail");
    const path = fromServer ? [100, 0] : [0, 100];
    const duration = slow ? 2600 : 1550;
    if (step === "response") {
      $(".tower").classList.add("processing");
      await showEvent("Processando…", 1250, signal);
      signal.throwIfAborted();
      $(".event").textContent = "";
      $(".tower").classList.remove("processing");
    }
    effects.sound(slow ? "error" : "packet");
    rail.insertAdjacentHTML("beforeend", packet(step) + '<i class="pulse"></i>');
    const label = $(".packet");
    const dot = $(".pulse");
    const direction = fromServer ? -1 : 1;
    const journey = [
      animate(dot, path.map(pos => ({left: pos + "%"})), duration, signal),
      animate(label, path.map(pos => ({
        left: pos + "%", transform: "translateX(-" + pos + "%)"
      })), duration, signal),
      animate($(".network"), [
        {transform: "scale(1)"},
        {transform: `scale(1.055) translateX(${direction * 2}%)`, offset: .25},
        {transform: `scale(1.055) translateX(${-direction * 2}%)`, offset: .75},
        {transform: "scale(1)"}
      ], duration, signal)
    ];
    await Promise.all(journey);
    signal.throwIfAborted();
    effects.sound("receive");
    const target = fromServer ? $(".client") : $(".server");
    target.classList.add("receive");
    const marks = $(".sequence");
    if (marks) {
      const mark = marks.querySelector("span:not(.sent)");
      mark.classList.add("sent");
      mark.lastChild.textContent = exchange[step].label;
    }
    if (step === "ack") {
      await showEvent("Conexão estabelecida", 1450, signal);
    } else if (step === "response") {
      if (motion.matches) return;
      await animate($(".network"), [
        {transformOrigin: "left center", transform: "scale(1)"},
        {transformOrigin: "left center", transform: "scale(1.7) translateX(8%)", opacity: 0}
      ], 890, signal, 650);
    } else {
      await animate(dot, [{opacity: 1}, {opacity: 0}], 500, signal, 250);
    }
  }

  async function protect(signal) {
    effects.sound("select");
    await showEvent("Certificado digital · google.com", 1350, signal);
    signal.throwIfAborted();
    $(".event").textContent = "Identidade verificada";
    $(".event").classList.add("verified");
    const rail = $(".rail");
    rail.innerHTML = `<span class="keys">${icon("key")}${icon("key","reverse")}</span>`;
    await Promise.all([...$(".keys").children].map((key, index) =>
      animate(key, [{translate: index ? "100%" : "-100%"}, {translate: "0"}], 1250, signal)));
    signal.throwIfAborted();
    effects.sound("lock");
    rail.innerHTML = icon("lock", "padlock");
    $(".route").classList.add("protected");
    $(".world").classList.add("secured");
    $(".capture").classList.add("safe");
    $(".captured").innerHTML = '<strong>Capturado · ilegível</strong><div>••••••••••••••••<br>••••••••••<br>••••••••••••</div>';
    await animate($(".padlock"), [
      {scale: 1.5}, {scale: 1, offset: .35}, {scale: 1}
    ], 1100, signal);
  }

  async function play(step, signal) {
    signal.addEventListener("abort", effects.silence, {once: true});
    if (step === "intro") {
      effects.sound("start");
      await Promise.all([
        animate($("#enter"), [{transform: "translateY(4px)"}, {opacity: 0}], 240, signal),
        animate($(".opening h1"), [{opacity: 1}, {opacity: 0, transform: "translateY(-14px)"}], 480, signal),
        animate($("#hero-browser"), [{transform: "scale(1)"}, {transform: "scale(.68)"}], 740, signal),
        animate($(".destination"), [{opacity: 0}, {opacity: 1, offset: .3}, {opacity: 1}], 1280, signal, 400)
      ]);
    } else if (step === "dns") {
      await resolveDNS(signal);
    } else if (step === "risk") {
      await protect(signal);
    } else if (step === "tls") {
      effects.sound("select");
      $(".scene-heading").innerHTML = '<div class="checks"></div>';
      const list = $(".checks");
      const checks = ["Endereço IP identificado", "Conexão estabelecida", "Comunicação protegida"];
      list.innerHTML = checks.map(check => `<span>${icon("check")}${check}</span>`).join("");
      await Promise.all([...list.children].map((item, i) =>
        animate(item, [{opacity: 0}, {opacity: 1, offset: .2}, {opacity: 1}], 1100, signal, i*550)));
    } else {
      await playExchange(step, signal);
    }
  }

  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    if (button.id === "modes") return window.app.menu();
    if (button.id === "study") return window.app.study();
    if (button.id === "practice" || button.id === "practice-now") return window.app.practice();
    if (document.body.dataset.mode === "learn") {
      if (button.dataset.jump) return learn.jump(button.dataset.jump);
      if (button.id === "toggle") return learn.toggle();
      if (button.id === "replay-chapter") return learn.replay();
      if (button.id === "review") return learn.start();
      return;
    }
    if (document.body.dataset.mode !== "practice") return;
    if (button.closest("footer, nav")) effects.sound("click");
    if (button.dataset.choice) practice.choose(button.dataset.choice);
    if (button.dataset.jump) practice.jump(button.dataset.jump);
    if (button.id === "back") practice.back();
    if (button.id === "repeat") practice.replay();
    if (button.id === "reset") practice.reset();
  });

  function setTool(button, label, symbol) {
    button.title = label;
    button.setAttribute("aria-label", label);
    button.innerHTML = icon(symbol);
  }
  $("#audio").onclick = event => {
    const sound = effects.toggle();
    setTool(event.currentTarget, sound ? "Desativar som" : "Ativar som", sound ? "sound" : "mute");
  };
  $("#full").hidden = !document.fullscreenEnabled;
  $("#full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      $("#full").title = "Tela cheia indisponível neste navegador";
    }
  };
  document.addEventListener("fullscreenchange", () => {
    const full = Boolean(document.fullscreenElement);
    setTool($("#full"), full ? "Sair da tela cheia" : "Tela cheia", full ? "shrink" : "expand");
  });

  window.scene = {
    render, play, menu, showMode, connectBranch,
    parts: { browser, icon, endpoint, handshake, directory, capture, packet, exchange }
  };
})();
