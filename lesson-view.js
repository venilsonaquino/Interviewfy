(() => {
  "use strict";

  const { browser, icon, endpoint, handshake, directory, capture, packet, exchange } = scene.parts;
  const lesson = document.getElementById("lesson");
  const stage = document.getElementById("lesson-stage");
  const toggle = document.getElementById("toggle");
  const replay = document.getElementById("replay-chapter");
  const $ = selector => stage.querySelector(selector);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const checks = ["Endereço IP identificado", "Conexão estabelecida", "Comunicação protegida"];

  // The frame numbers follow the original storyboard. Frame 01 is the mode picker.
  const frames = {
    2: ["intro", "O entrevistador quer saber se você entende como o navegador e o servidor se comunicam pela rede."],
    3: ["intro", "Após o Enter, o navegador precisa descobrir para onde enviar o pedido."],
    4: ["dns", "O DNS funciona como uma agenda telefônica da internet. O navegador consulta google.com."],
    5: ["dns", "O DNS devolve o endereço IP de google.com. Neste exemplo, é 142.250.79.46."],
    6: ["syn", "O navegador e o servidor trocam três mensagens para estabelecer a conexão TCP."],
    7: ["syn", "SYN — O navegador pede uma conexão ao servidor."],
    8: ["synack", "SYN-ACK — O servidor confirma que recebeu o pedido e avisa que está pronto."],
    9: ["ack", "ACK — O navegador confirma que recebeu a resposta do servidor."],
    10: ["risk", "Os dados passam por vários equipamentos de rede entre o navegador e o servidor."],
    11: ["risk", "Quem intercepta a comunicação desprotegida consegue ler os dados."],
    12: ["risk", "Com o TLS, o navegador verifica a identidade do servidor pelo certificado digital."],
    13: ["tls", "As chaves criptográficas protegem a comunicação. Os dados capturados ficam ilegíveis."],
    14: ["tls", "O navegador já sabe o IP e tem uma conexão estabelecida e protegida."],
    15: ["get", "O navegador envia uma requisição HTTP do tipo GET para pedir o conteúdo da página."],
    16: ["get", "O servidor recebe o pedido e o processa."],
    17: ["response", "O servidor envia a resposta com o HTML da página de volta ao navegador."],
    18: ["finish", "O navegador recebe a resposta e exibe a página."]
  };

  function network(heading, rail = "", options = {}) {
    const { unknown, secure, below = "", event = "" } = options;
    return `<div class="world">
      <div class="scene-heading">${heading}</div>
      <div class="network">
        ${endpoint("client", false)}
        <div class="route ${secure ? "protected" : ""}">
          <div class="wire"></div>
          <div class="rail">${rail}</div>
          <small>Internet</small>
        </div>
        ${endpoint("server", false, unknown)}
        <div class="event">${event}</div>
      </div>
      ${below}
    </div>`;
  }

  function markup(frame, step) {
    const lock = icon("lock", "padlock");
    const transmission = () => packet(step) + '<i class="pulse"></i>';
    if (frame === 2) {
      const question = document.querySelector(".opening h1").outerHTML;
      return network(question, `<span class="exchange-out">Pedido ${icon("arrow")}</span>
        <span class="exchange-in">${icon("arrow","reverse")} Resposta</span>`, {unknown:true});
    }
    if (frame === 3) {
      return `<div class="address-demo">${browser()}
        <div class="enter-demo">Enter ${icon("return")}</div>
        <div class="destination">Destino <em>???.???.???.???</em></div>
      </div>`;
    }
    if (frame <= 5) {
      return network(directory(false), `<span class="query">${frame === 4 ? "google.com ?" : "142.250.79.46"}</span>`,
        {unknown: frame === 4});
    }
    if (frame <= 9) {
      return network(handshake(step, true), frame === 6 ? "" : transmission(),
        {event: frame === 9 ? "Conexão estabelecida" : ""});
    }
    if (frame <= 14) {
      const heading = "<h2>Protocolo <em>TLS</em></h2>";
      const devices = '<div class="devices"><span>Seu Wi-Fi</span><span>Provedor</span><span>Roteador</span></div>';
      const certificate = `<div class="certificate">${icon("certificate")}<span>Certificado digital<b>google.com</b></span>
        <strong class="identity">${icon("check")}Identidade verificada</strong></div>`;
      const keys = `<span class="keys">${icon("key")}${icon("key","reverse")}</span>`;
      const summary = `<div class="checks">${checks.map(text => `<span>${icon("check")}${text}</span>`).join("")}</div>`;
      const rail = frame < 12 ? devices : frame === 12 ? certificate : frame === 13 ? keys + lock : lock;
      return network(heading, rail, {
        secure: frame >= 13,
        below: frame === 14 ? summary : capture(frame === 13, false)
      });
    }
    if (frame <= 17) {
      return network("<h2>Protocolo <em>HTTP</em></h2>", lock + (frame === 16 ? "" : transmission()),
        {secure: true, event: frame === 16 ? "Processando…" : ""});
    }
    return `<div class="finished"><div class="completed">${icon("check")} Página exibida</div>${browser(true)}</div>`;
  }

  // Schedule the entire frame up front. The player pauses or cancels its effects as a group.
  function animate(target, keyframes, duration, delay = 0, easing = "ease-in-out", fill = "both") {
    const element = typeof target === "string" ? $(target) : target;
    return element.animate(keyframes, {duration, delay, easing, fill});
  }

  function reveal(target, delay = 0, duration = 400) {
    const first = reduced.matches ? {opacity: 0} : {opacity: 0, translate: "0 9px"};
    animate(target, [first, {opacity: 1, translate: "0 0"}], reduced.matches ? 1 : duration, delay);
  }

  function addressDemo() {
    if (reduced.matches) return;
    animate(".url span", [{clipPath:"inset(0 100% 0 0)"}, {clipPath:"inset(0)"}], 1400, 200, "steps(18)");
    animate(".enter-demo", [{scale:1}, {scale:.9}, {scale:1}, {opacity:0}], 670, 1700);
    animate(".address-demo .loading", [{opacity:0}, {opacity:1}], 390, 1950);
    animate(".address-demo .browser", [{scale:1}, {scale:.9}], 850, 2200);
    reveal(".destination", 2450);
  }

  function dns(frame) {
    if (frame === 5) $('.record[data-domain="google.com"]').classList.add("found");
    if (reduced.matches) return;
    if (frame === 4) {
      animate(".client .device", [{translate:"40vw 0", scale:1.6}, {translate:"0 0", scale:1}], 820);
      reveal(".tower", 380);
      reveal(".directory", 600);
      reveal(".branch", 790);
      reveal(".query", 1150);
      return;
    }
    const query = $(".query");
    const from = $('.record.found').getBoundingClientRect();
    const dest = $(".client .browser").getBoundingClientRect();
    const rect = query.getBoundingClientRect();
    const x = Math.max(dest.x + dest.width/2 - rect.width/2, 8) - rect.x;
    const y = dest.top - 5 - rect.bottom;
    animate(query, [
      {opacity:0, translate:`0px ${from.bottom-rect.top}px`},
      {opacity:1, translate:"0 0", offset:.52},
      {opacity:1, translate:`${x}px ${y}px`},
    ], 2350, 250);
    reveal(".server .endpoint-detail", 2650);
    animate(".wire", [{scale:"0 1"}, {scale:"1 1"}], 800, 2550);
  }

  function transmit(frame, step) {
    const fromServer = exchange[step].origin === "server";
    const direction = fromServer ? -1 : 1;
    const path = fromServer ? [100, 0] : [0, 100];
    const travel = reduced.matches ? 1 : 2350;
    const delay = reduced.matches ? 1 : 450;
    const arrival = delay + travel;
    // A chapter selected in pause must still be waiting for its first packet.
    reveal(".packet", delay, 160);
    if (reduced.matches) {
      $(".pulse").hidden = true;
    } else {
      animate(".pulse", path.map(pos => ({left:pos + "%"})), travel, delay);
      animate(".pulse", [{opacity:0}, {opacity:1, offset:.08}, {opacity:1, offset:.92}, {opacity:0}], travel, delay);
      animate(".packet", path.map(pos => ({left:pos + "%", transform:`translateX(-${pos}%)`})), travel, delay);
      animate(".network", [
        {scale:1}, {scale:1.055, translate:`${direction * 2}% 0`},
        {scale:1.055, translate:`${-direction * 2}% 0`}, {scale:1,translate:"0 0"}
      ], travel + 800, delay);
      animate(fromServer ? ".client .device" : ".server .device",
        [{filter:"brightness(1)"},{filter:"brightness(1.55)"},{filter:"brightness(1)"}], 590, arrival);
    }
    if (frame <= 9) {
      const mark = $(".sequence span:not(.sent)");
      const styles = {color:"#ff903c", borderColor:"#da792e", backgroundColor:"#2a1d16"};
      animate(mark, [{}, styles], 1, arrival);
      animate(mark.querySelector("b"), [{}, {backgroundColor:"#ff903c", color:"#25140c"}], 1, arrival);
      if (frame === 9) reveal(".event", arrival + 30);
    }
    if (frame === 17 && !reduced.matches) {
      animate(".network", [{transformOrigin:"left center", scale:1}, {transformOrigin:"left center", scale:1.4,opacity:0}], 750, 5150, "ease-in-out", "forwards");
    }
  }

  function security(frame) {
    if (frame === 10) {
      $(".capture").style.visibility = "hidden";
      $(".branch").style.visibility = "hidden";
    }
    if (frame === 11 && !reduced.matches) {
      reveal(".capture", 470);
      reveal(".branch");
    }
    if (frame === 12) {
      if (!reduced.matches) {
        animate(".certificate", [{left:"82%", opacity:0}, {left:"50%",opacity:1}], 1400);
        reveal(".identity", 1800);
      }
    }
    if (frame === 13) {
      if (reduced.matches) return;
      [...$(".keys").children].forEach((key, i) =>
        animate(key, [{translate: i ? "120% 0" : "-120% 0"}, {translate:"0 0",opacity:1,offset:.8},{opacity:0}], 1350));
      reveal(".padlock", 1300);
      animate(".wire", [{boxShadow:"0 0 10px #ff8222"}, {}], 450, 1300);
      const before = document.createElement("template");
      before.innerHTML = capture(false, false);
      const clear = before.content.querySelector(".captured");
      clear.classList.add("clear-copy");
      clear.setAttribute("aria-hidden", "true");
      $(".capture").appendChild(clear);
      animate(clear, [{opacity:1,visibility:"visible"},{opacity:0,visibility:"hidden"}], 250, 1330);
    }
    if (frame === 14) {
      stage.querySelectorAll(".checks span").forEach((item, i) => reveal(item, i * 520, 320));
    }
  }

  function illustrate(frame, step) {
    if (frame === 2 && !reduced.matches) {
      animate(".exchange-out", [{translate:"-16% 0",opacity:0},{translate:"0 0",opacity:1}], 1100, 300);
      animate(".exchange-in", [{translate:"16% 0",opacity:0},{translate:"0 0",opacity:1}], 1100, 1850);
    }
    if (frame === 3) addressDemo();
    if (frame === 4 || frame === 5) dns(frame);
    if (frame === 6 && !reduced.matches) {
      stage.querySelectorAll(".sequence span").forEach((mark, i) =>
        animate(mark, [{opacity:.5}, {opacity:1}], 350, i * 380));
    }
    if ([7,8,9,15,17].includes(frame)) transmit(frame, step);
    if (frame >= 10 && frame <= 14) security(frame);
    if (frame === 16) $(".tower").classList.add("processing");
    if (frame === 18 && !reduced.matches) {
      animate(".finished .browser", [{scale:.8,opacity:0},{scale:1,opacity:1}], 690);
      reveal(".completed", 570);
    }
  }

  function setPaused(paused) {
    lesson.dataset.paused = String(paused);
    toggle.innerHTML = paused ? icon("play") + "Continuar" : icon("pause") + "Pausar";
  }

  function endReview() {
    if (document.activeElement === toggle) replay.focus({preventScroll:true});
    toggle.hidden = true;
    lesson.dataset.ended = "true";
  }

  function render({frame, paused, duration, isolated = false, atEnd = false}) {
    const entering = lesson.hidden;
    const wasFinished = lesson.dataset.frame === "18";
    if (entering) scene.showMode("learn");
    const [step, caption] = frames[frame];
    const finished = frame === 18;
    document.body.dataset.step = step;
    lesson.dataset.frame = frame;
    const chapter = [4, 6, 10, 15].findLastIndex(start => start <= frame);
    document.getElementById("protocols").hidden = isolated;
    document.getElementById("review-tools").hidden = !isolated;
    lesson.dataset.isolated = String(isolated);
    lesson.dataset.ended = "false";
    if (isolated) document.querySelector("#review-tools strong").textContent = ["DNS","TCP","TLS","HTTP"][chapter];
    document.querySelectorAll("#protocols button").forEach((button, i) => {
      button.disabled = false;
      if (i === chapter) button.setAttribute("aria-current","step");
      else button.removeAttribute("aria-current");
    });
    stage.innerHTML = markup(frame, step);
    document.getElementById("caption").textContent = caption;
    setPaused(paused);
    replay.hidden = toggle.hidden = finished && !isolated;
    lesson.querySelector(".end-actions").hidden = !finished || isolated;
    const progress = lesson.querySelector(".progress i");
    const first = isolated ? [4,6,10,15][chapter] : 2;
    const count = isolated ? [2,4,5,3][chapter] : 16;
    const fraction = (frame - first) / count;
    progress.style.transform = `scaleX(${fraction})`;
    if (!finished && !reduced.matches) {
      progress.animate([{transform:progress.style.transform}, {transform:`scaleX(${fraction + 1/count})`}],
        {duration, fill:"both"});
    }
    scene.connectBranch();
    illustrate(frame, step);
    if (isolated && atEnd) endReview();
    else if (finished) document.getElementById("practice-now").focus({preventScroll:true});
    else if (entering || wasFinished) toggle.focus({preventScroll:true});
  }

  window.lessonView = { render, setPaused, endReview };
})();
