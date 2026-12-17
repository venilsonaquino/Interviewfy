(() => {
  "use strict";

  const root = document.getElementById("challenge2");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const stores = ["Amazon", "Mercado Livre", "Magazine Luiza"];
  const prices = ["R$ 249,90", "R$ 229,90", "R$ 239,90"];
  const sizes = ["480p", "720p", "1080p"];
  const headings = [
    ["Ato 1 · ComparaJá", "Por que o preço demora tanto a aparecer?", "Ver o resultado"],
    ["Ato 1 · Previsão", "Dá para esperar menos com o mesmo núcleo?", "Rodar as três juntas"],
    ["Ato 1 · Concorrência", "As três esperas cabem no mesmo intervalo.", "Testar com vídeo"],
    ["Ato 2 · Nova previsão", "E se a tarefa for converter um vídeo?", "Rodar com 1 núcleo"],
    ["Ato 2 · Alternância", "Um núcleo, uma conversão por vez.", "Distribuir em 3 núcleos"],
    ["Ato 2 · Paralelismo", "Cada núcleo processa uma resolução.", "Ensaiar resposta"],
    ["Sua vez na entrevista", "Por que um núcleo bastou para reduzir a espera pelas três lojas, mas não para executar as três conversões de vídeo ao mesmo tempo?", "Conferir minha resposta"],
    ["Conferência", "O que você conseguiu explicar?", "Ensaiar de novo"]
  ];
  const points = [
    [3, "Consultas às lojas", "As consultas são independentes. Enquanto as respostas não chegam, a espera de uma loja pode coincidir com a das outras."],
    [5, "Conversões em um núcleo", "As conversões exigem processamento. O núcleo pode alternar entre as três, executando uma por vez."],
    [6, "Conversões em três núcleos", "Quando cada núcleo recebe uma resolução, as três conversões podem ser executadas ao mesmo tempo."]
  ];
  const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
  const chip = `<span class="d2-chip"><svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3"/>
    </svg>1 núcleo</span>`;

  // The server and its routes stay in the same place in both scenarios.
  const machine = `<svg class="d2-machine" viewBox="0 0 180 206" aria-hidden="true">
    <defs>
      <linearGradient id="d2-face" x2="0" y2="1"><stop stop-color="#464f63"/><stop offset="1" stop-color="#242c3e"/></linearGradient>
      <linearGradient id="d2-lid" x2="1" y2=".7"><stop stop-color="#8690a9"/><stop offset="1" stop-color="#434d61"/></linearGradient>
    </defs>
    <g stroke-width="1">
      <path d="M22 32 49 11H158L131 32Z" fill="url(#d2-lid)" stroke="#8d9ab6"/>
      <path d="M131 32 158 11V168L131 191Z" fill="#202635" stroke="#5f6b81"/>
      <rect x="22" y="32" width="109" height="159" rx="3" fill="url(#d2-face)" stroke="#76849b"/>
      ${Array.from({length:5}, (_,i)=>`<g transform="translate(30 ${43+i*23})">
        <rect width="93" height="17" rx="3" fill="#0b111f" stroke="#536077"/>
        <path stroke="#303c54" stroke-width="4" d="M8 8h40"/>
        <circle cx="70" cy="8" r="2.4" fill="#68edba"/><circle cx="81" cy="8" r="2.4" fill="#ff9d46"/>
      </g>`).join("")}
      <path stroke="#101721" stroke-width="4" d="M141 148l10-9m-10 18 10-9m-10 18 10-9"/>
      <path d="M72 163a8 8 0 1 0 9 0m-4.5-3v9" stroke="#76b8ff" stroke-width="2.5"/>
    </g>
  </svg>`;
  const headphones = `<svg class="d2-product" viewBox="0 0 115 98" aria-hidden="true">
    <g transform="rotate(-20 57 49)">
      <path d="M21 62V48a36 36 0 0 1 72 0v14" stroke="#0b0c19" stroke-width="15"/>
      <path d="M21 61V47a36 36 0 0 1 72 0v14" stroke="#7775ca" stroke-width="10"/>
      <path d="M17 53V47a40 40 0 0 1 80 0" stroke="#cac5ff" stroke-width="2.5"/>
      ${[0,1].map(i=>`<g transform="${i?"translate(114 0) scale(-1 1)":""}">
        <rect x="23" y="49" width="15" height="40" rx="7" fill="#222337" stroke="#8a8cab"/>
        <rect x="13" y="52" width="15" height="34" rx="7" fill="#625fb4" stroke="#ab9aff"/>
        <rect x="10" y="58" width="8" height="20" rx="4" fill="#bbb1fb" stroke="#9385df"/>
      </g>`).join("")}
    </g></svg>`;
  const landscape = `<svg class="d2-landscape" viewBox="0 0 160 90" aria-hidden="true">
    <defs><linearGradient id="d2-sunset" x2="0" y2="1"><stop stop-color="#72569e"/><stop offset="1" stop-color="#ff8754"/></linearGradient></defs>
    <path fill="url(#d2-sunset)" d="M0 0h160v90H0z"/><circle fill="#ffc789" cx="107" cy="42" r="19"/>
    <path fill="#5b385a" d="M0 74 47 35 69 58 88 30 160 90H0z"/>
    <path fill="#271e3e" d="M0 77 34 57 80 82 127 47 160 68V90H0z"/>
    <circle fill="#181327b3" stroke="#fff9" cx="80" cy="45" r="17"/><path fill="#fff" d="M76 37v16l12-8z"/>
  </svg>`;

  function network(video) {
    const source = video ? `${landscape}<strong>Upload de vídeo</strong><small>${icon("check")}Enviado</small>` :
      `<div class="d2-product-row">${headphones}<strong>ComparaJá</strong></div>
        <span class="d2-search">${icon("find")}fone bluetooth</span>`;
    const routes = (video ? sizes : stores).map((name,i) => `
      <div class="d2-target" data-i="${i}">
        ${video ? `<div class="d2-film">${icon("play")}</div>` : `<div class="d2-ring"><b></b></div>`}
        <div><strong>${name}</strong><small>${video ? "Aguardando" : "Na fila"}</small></div>
      </div>`).join("");
    return `<div class="d2-map">
      <div class="d2-source"><div class="d2-chrome"><i></i><i></i><i></i></div>${source}</div>
      <div class="d2-server">${machine}${chip}</div>
      <svg class="d2-links" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
        <path d="M276 150H458" stroke="var(--orange)"/>
        ${[46,150,254].map((y,i)=>`<g data-i="${i}">
          <path d="M510 150C644 150 608 ${y} 780 ${y}"/>
          <circle r="6"/>
        </g>`).join("")}
      </svg>
      <div class="d2-targets">${routes}</div>
    </div>
    ${video ? `<p class="d2-note">Iniciar as três juntas também resolve este caso?</p>` :
      `<div class="d2-total"><span>Tempo total</span><b class="d2-time"></b><div><i></i></div></div>`}`;
  }

  function ruler(concurrent, compare) {
    const bars = stores.map((name, i) => `<div class="d2-line" data-i="${i}">
      <span>${name}</span><div class="d2-rail"><i style="left:${concurrent?0:i*100/3}%">${compare?"":"2 s"}</i></div>
      <strong>${prices[i]}</strong>
    </div>`).join("");
    const cpu = `<div class="d2-line d2-cpu"><span>CPU · 1 núcleo</span><div class="d2-rail">
      ${Array.from({length:concurrent?1:3},(_,i)=>`<i style="left:${i*100/3}%"></i>`).join("")}
    </div></div>`;
    return `<div class="d2-chart ${concurrent?"d2-concurrent":"d2-sequential"}">
      <div class="d2-label"><b>${concurrent?"Juntas":"Uma consulta por vez"}</b>
        <strong class="${concurrent||!compare?"d2-time":""}">${concurrent?"":"6,0 s"}</strong></div>
      <div class="d2-plot">${bars}${compare?cpu:""}
        <div class="d2-line d2-axis"><div><span>0 s</span><span>2 s</span><span>4 s</span><span>6 s</span></div></div>
      </div>
    </div>`;
  }

  function comparison() {
    return `<div class="d2-compare">${ruler(false,true)}${ruler(true,true)}</div>
      <div class="d2-legend"><span>CPU livre durante a espera</span><span>Envio ou processamento da resposta</span></div>
      <p class="d2-why"><span>As chamadas iniciam as consultas independentes.</span>
        <code>Promise.all</code> <span>aguarda as três respostas.</span></p>`;
  }

  function prediction() {
    return `<div class="d2-serial">${chip}${ruler(false,false)}
      <p class="d2-best">${icon("check")}<span>O menor preço do exemplo é R$ 229,90, no Mercado Livre.</span></p></div>
      <div class="d2-predict"><strong>E se as três consultas começarem juntas?</strong>
      <span>As consultas são independentes. Faça sua previsão antes de rodar.</span></div>`;
  }

  function conversion(parallel) {
    const tape = `<div class="d2-tape">
      <div class="d2-label"><b>${parallel?"Antes · 1 núcleo":"Núcleo 1"}</b>
        ${parallel?"":`<span class="d2-running"><span>Em execução</span> <b></b></span>`}</div>
      <div class="d2-blocks">${Array.from({length:9},(_,i)=>`<span data-i="${i%3}">${sizes[i%3]}</span>`).join("")}
        ${parallel?"":`<i></i>`}</div>
    </div>`;
    const bars = `<div class="d2-tasks">
      <div class="d2-label">${parallel?`<b>Agora · 3 núcleos</b>`:`${chip}<b>Processando · 100%</b>`}</div>
      ${sizes.map((size,i)=>`<div class="d2-work" data-i="${i}">
        ${parallel?`<span>Núcleo ${i+1}</span>`:""}<strong>${size}</strong>
        <div class="d2-fill"><i></i></div><b></b>${parallel?'<i class="d2-spark" aria-hidden="true"></i>':""}</div>`).join("")}
    </div>`;
    return (parallel?tape+bars:bars+tape) + `<p class="d2-note">${parallel?
      "Aqui, três tarefas podem ser executadas ao mesmo tempo.":
      "O que muda se cada resolução tiver o próprio núcleo?"}</p>`;
  }

  function interview() {
    return `<div class="d2-wave" aria-hidden="true">${[12,25,46,30,66,43,91,58,24,41,65,28,13].map(h=>`<i style="height:${h}%"></i>`).join("")}</div>
      <h2 id="d2-title" tabindex="-1">${headings[6][1]}</h2>
      <p class="d2-note">Responda em voz alta. Sua voz não será gravada.</p>`;
  }

  function checklist() {
    return points.map(([id,name,text],i)=>`<div class="d2-point">
      <b>0${i+1}</b><div><strong id="d2-point-${id}">${name}</strong><p>${text}</p></div>
      <button class="player-button" data-action="review" data-scene="${id}" aria-describedby="d2-point-${id}">${icon("replay")}Rever cena</button>
    </div>`).join("");
  }

  const scenes = [()=>network(false), prediction, comparison, ()=>network(true),
    ()=>conversion(false), ()=>conversion(true), interview, checklist];

  function render({scene, review, duration}) {
    const [act, title, next] = headings[scene-1];
    root.dataset.scene = scene;
    root.dataset.review = review;
    root.innerHTML = `
      <div class="d2-nav">
        <button data-action="home" aria-label="Voltar ao início">${icon("arrow")}<span>Início</span></button>
        <div><span>Desafio 2</span><b>Preveja e rode</b></div>
        <div class="d2-steps" aria-hidden="true">${headings.map((_,i)=>`<i class="${i<scene?"d2-on":""}"></i>`).join("")}</div>
        <span class="d2-count">0${scene} / 08</span>
      </div>
      <div class="d2-frame">
        <div class="d2-act">${act}</div>
        ${scene===7?"":`<h2 id="d2-title" tabindex="-1">${title}</h2>`}
        <div class="d2-stage">${scenes[scene-1]()}</div>
        <div class="d2-actions">
          ${duration?`<div class="d2-playback">
            <button class="player-button" data-action="toggle"></button>
            <button class="player-button" data-action="replay">${icon("replay")}Rever cena</button>
          </div>`:""}
          ${review?`<button class="primary" data-action="return">${icon("return")}Voltar à conferência</button>`:
          `<button class="primary" data-action="next">${next}${icon("arrow")}</button>`}
        </div>
      </div>`;
    if (scene===1) {
      root.querySelectorAll(".d2-links g").forEach(group=>{
        group.pathLength = group.firstElementChild.getTotalLength();
      });
    }
  }

  const clamp = n => Math.max(0, Math.min(n, 1));

  function seconds(ms) {
    const result = (Math.floor(ms/100)/10).toFixed(1);
    return (document.documentElement.lang === "pt-BR" ? result.replace(".", ",") : result) + " s";
  }

  function write(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  function updateNetwork(elapsed) {
    write(root.querySelector(".d2-time"), seconds(elapsed));
    root.querySelector(".d2-total i").style.transform = `scaleX(${elapsed/6000})`;
    const routes = root.querySelectorAll(".d2-links g");
    root.querySelectorAll(".d2-target").forEach((target,i)=>{
      const fraction = clamp((elapsed - i*2000)/2000);
      const active = fraction<1 && elapsed>=i*2000;
      const status = fraction===1 ? "received" : active ? "sending" : "queued";
      const route = routes[i];
      if (target.dataset.status !== status) {
        target.dataset.status = route.dataset.status = status;
        target.querySelector("small").textContent = fraction===1 ? prices[i] : active ? "Consultando" : "Na fila";
      }
      write(target.querySelector("b"), seconds(fraction*2000));
      target.style.setProperty("--angle", fraction*360+"deg");
      if (active && !motion.matches) {
        const distance = clamp(Math.min(fraction,1-fraction)*3);
        const p = route.firstElementChild.getPointAtLength(route.pathLength * distance);
        route.lastElementChild.setAttribute("transform", `translate(${p.x} ${p.y})`);
      }
    });
  }

  function updateConversion({elapsed, duration, scene, done}) {
    const parallel = scene===6;
    const fraction = elapsed/duration;
    const slice = Math.min(8, Math.floor(fraction*9));
    if (!parallel) {
      const blocks = root.querySelectorAll(".d2-blocks span");
      blocks.forEach((el,i)=>el.classList.toggle("d2-current",i===slice));
      root.querySelector(".d2-blocks i").style.left = `${fraction*100}%`;
      write(root.querySelector(".d2-running b"), sizes[slice%3]);
    }
    root.querySelectorAll(".d2-work").forEach((row,i)=>{
      // At the freeze frame the first two tasks have completed 60%, the third 54%.
      const active = parallel ? !done : i===slice%3;
      const portions = [0,3,6].reduce((sum,offset)=>sum+clamp(fraction*9-offset-i),0);
      const percent = parallel ? fraction*100 : portions*(i===2?18:20);
      const value = Math.floor(percent);
      if (row.dataset.active !== String(active)) row.dataset.active = active;
      if (row.dataset.progress !== String(value)) row.dataset.progress = value;
      row.style.setProperty("--work", percent+"%");
      if (parallel) {
        // Lift a signal from each time slice to the corresponding core.
        const spark = row.querySelector(".d2-spark");
        const travel = clamp(elapsed / 540);
        spark.hidden = motion.matches || travel===1;
        if (!spark.hidden) {
          const block = root.querySelectorAll(".d2-blocks span")[i+3];
          const target = row.querySelector(".d2-fill");
          const x = block.parentElement.offsetLeft + block.offsetLeft + block.offsetWidth/2;
          const y = block.parentElement.offsetTop + block.offsetHeight/2;
          const dx = target.offsetLeft + target.offsetWidth*fraction - x;
          const dy = target.offsetTop + target.offsetHeight/2 - y;
          spark.style.transform = `translate(${x+dx*travel}px,${y+dy*travel*travel}px)`;
        }
      }
      const label = row.querySelector("b");
      if (parallel && done) {
        label.innerHTML = `${icon("check")}<span>100%</span>`;
      } else {
        write(label, `${value}%`);
      }
    });
  }

  function update(state) {
    const {elapsed, duration, scene, done, paused, review} = state;
    const status = done ? "done" : paused ? "paused" : "playing";
    const toggle = root.querySelector('[data-action="toggle"]');
    if (root.dataset.state !== status || (toggle && !toggle.firstChild)) {
      root.dataset.state = status;
      if (toggle) {
        toggle.hidden = done;
        toggle.innerHTML = paused ? `${icon("play")}Continuar` : `${icon("pause")}Pausar`;
      }
      if (!review) root.querySelector('[data-action="next"]').disabled = scene!==1 && !done;
      if (scene===5 && done) {
        root.querySelector(".d2-running span").textContent = "Instante da execução";
        root.querySelector(".d2-tasks .d2-label b").textContent = "Uso da CPU · 100%";
      }
    }
    if (!duration) return;
    // Reduced motion keeps the same clock, with discrete updates and no moving particles.
    const time = motion.matches && !done ? Math.floor(elapsed/500)*500 : elapsed;
    if (scene===1) updateNetwork(time);
    if (scene===3) {
      write(root.querySelector(".d2-time"), seconds(time));
      const chart = root.querySelector(".d2-concurrent");
      chart.style.setProperty("--reveal", time/duration*100+"%");
      // The CPU starts each call in turn. Keep the waits on the same 2 s scale.
      chart.querySelectorAll("[data-i]").forEach((row,i)=>{
        const delay = i*45;
        const reveal = clamp((time-delay)/(duration-delay));
        row.style.setProperty("--reveal", reveal*100+"%");
        row.style.setProperty("--pulse", time<delay?"0":"1");
      });
    }
    if (scene===5 || scene===6) updateConversion({...state, elapsed:time});
  }

  window.challengeView = { render, update };
})();
