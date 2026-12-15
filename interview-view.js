(() => {
  "use strict";

  const { icon, browser } = scene.parts;
  const stage = document.getElementById("stage");
  const footer = document.querySelector("footer");
  const points = [
    ["DNS", "Expliquei que o navegador consulta o DNS para descobrir o IP de google.com? No exemplo, o endereço é 142.250.79.46."],
    ["TCP", "Expliquei que o navegador envia SYN, o servidor responde com SYN-ACK e o navegador envia ACK? A conexão se estabelece depois da terceira mensagem."],
    ["TLS", "Expliquei como o certificado permite verificar a identidade do servidor e como as chaves protegem a comunicação? Na cena, os dados capturados ficam ilegíveis."],
    ["HTTP", "Expliquei que o navegador envia o GET, o servidor processa o pedido e devolve 200 OK com o HTML, e o navegador exibe a página?"]
  ];
  let readingY = 0;

  function speak() {
    const first = !stage.querySelector(".self-check");
    footer.hidden = false;
    stage.innerHTML = `<div class="finished oral">
      <div class="oral-art" aria-hidden="true">${browser(true)}</div>
      <h2>Sua vez na entrevista</h2>
      <p tabindex="-1" aria-describedby="oral-instructions">${document.querySelector(".opening h1").innerHTML}</p>
      <span id="oral-instructions">Responda em voz alta, no seu ritmo. Sua voz não será gravada.</span>
      <button id="check-answer" class="primary">Conferir minha resposta ${icon("arrow")}</button>
    </div>`;
    stage.querySelector(".oral-art .url span").textContent = "google.com";
    window.scrollTo(0,0);
    stage.querySelector("p").focus({preventScroll:true});
    if (first && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage.querySelector(".oral-art").animate([
        {transform:"translateY(65%) scale(1.72)"}, {transform:"none"}
      ], {duration:750, easing:"ease-out"});
      stage.querySelector("p").animate([{opacity:0},{opacity:1}], {duration:450,delay:420,fill:"backwards"});
    }
  }

  function card([name, text], i) {
    return `<section class="point" aria-labelledby="point-${i}" style="--i:${i}">
      <div class="point-heading">
        <h3 id="point-${i}"><b>0${i+1}</b>${name}</h3>
        <button data-review="${i}" aria-label="Rever trecho de ${name}">${icon("play")}Rever trecho</button>
      </div>
      <p>${text}</p>
      <div role="group" aria-label="Minha resposta sobre ${name}">
        <button data-point="${i}" data-value="explained">${icon("check")}Expliquei</button>
        <button data-point="${i}" data-value="review">${icon("replay")}Quero rever</button>
      </div>
    </section>`;
  }

  function update(marks) {
    for (const button of stage.querySelectorAll("[data-point]")) {
      button.setAttribute("aria-pressed", String(marks[button.dataset.point] === button.dataset.value));
    }
  }

  function check(marks, returnIndex) {
    const returning = Number.isInteger(returnIndex);
    footer.hidden = true;
    stage.innerHTML = `<div class="self-check ${returning ? "" : "reveal-points"}">
      <h2 tabindex="-1">O que você conseguiu explicar?</h2>
      <div class="points">${points.map(card).join("")}</div>
      <div class="check-actions">
        <button class="player-button" id="home">Voltar ao início</button>
        <button class="primary" id="retry">${icon("restart")}Ensaiar de novo</button>
      </div>
    </div>`;
    update(marks);
    window.scrollTo(0, returning ? readingY : 0);
    const target = returning ? stage.querySelector(`[data-review="${returnIndex}"]`) : stage.querySelector("h2");
    target.focus({preventScroll:true});
    const bounds = target.getBoundingClientRect();
    if (returning && (bounds.top < 0 || bounds.bottom > innerHeight)) target.scrollIntoView({block:"nearest"});
  }

  stage.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || document.body.dataset.step !== "finish") return;
    if (button.id === "check-answer") interview.check();
    if (button.id === "retry") interview.start();
    if (button.id === "home") window.app.menu();
    if (button.dataset.point !== undefined) interview.mark(Number(button.dataset.point), button.dataset.value);
    if (button.dataset.review !== undefined) {
      readingY = window.scrollY;
      interview.review(Number(button.dataset.review));
    }
  });
  document.getElementById("return-check").onclick = () => interview.resume();
  window.interviewView = {speak, check, update};
})();
