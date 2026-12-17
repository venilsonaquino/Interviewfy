(()=>{
  "use strict";
  const t = (pt,en) => document.documentElement.lang === "en-US" ? en : pt;
  const names = ["480p","720p","1080p"];
  const colors = ["#ff994d","#82baff","#6de4b5"];
  const cores = n => n+" "+(n===1?t("núcleo","core"):t("núcleos","cores"));
  const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
  const action = (name,label,svg="") => `<button data-lab="${name}">${svg?icon(svg):""}${label}</button>`;
  const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
  function piece(kind,n) {
    const ram=kind==="ram";
    const drawing = ram ? `
      <rect x="2" y="3" width="176" height="49" rx="4" fill="#10584e" stroke="#54caa4" stroke-width="2"/>
      <path d="M8 52H82M92 52h80" stroke="#f8cb6a" stroke-width="10" stroke-dasharray="4 1.5"/>
      ${repeat(8,i=>`<g transform="translate(${9+i*21} 12)"><rect width="16" height="29" rx="2" fill="#111c2b" stroke="#060f1d"/><path d="M2 3h12M2 7h7" stroke="#49556b"/><circle cx="12" cy="25" r="1.4" fill="#617384"/></g>`)}
      <path d="M8 7H173M8 45h164" stroke="#74c4a1" stroke-dasharray="13 3"/>` : `
      <rect x="5" y="5" width="90" height="90" rx="8" fill="#156560" stroke="#63c3aa" stroke-width="2"/>
      <path d="M10 5h80M10 95h80M5 10v80M95 10v80" stroke="#ecc664" stroke-width="8" stroke-dasharray="4 3"/>
      <rect x="14" y="14" width="72" height="72" rx="5" fill="#a0b4cd" stroke="#d5e4ef" stroke-width="2"/>
      <path d="M15 16H84L16 83Z" fill="#d8e6ef"/>
      <rect x="22" y="22" width="56" height="56" rx="4" fill="#131d2e" stroke="#637790" stroke-width="3"/>
      ${repeat(n,i=>`<rect x="${28+i*46/n}" y="30" width="${46/n-2}" height="40" rx="2" fill="${colors[n-1]}"/><path d="M${30+i*46/n} 33v33" stroke="#ffffff70" stroke-width="2"/>`)}`;
    return `<svg class="lab-piece" viewBox="0 0 ${ram?"180 60":"100 100"}" stroke="none" fill="none" aria-hidden="true">${drawing}</svg>`;
  }
  const fan = `<svg class="lab-fan" viewBox="0 0 100 100" aria-hidden="true" fill="none">
    <circle cx="50" cy="50" r="46" fill="#080e19" stroke="#627088" stroke-width="3"/>
    <circle cx="50" cy="50" r="42" stroke="#ff9649"/>
    <g fill="#505f79" stroke="#8498ad">${repeat(8,i=>`<path transform="rotate(${45*i} 50 50)" d="M47 38Q22 19 43 13Q59 8 54 38Z"/>`)}</g>
    <circle cx="50" cy="50" r="13" fill="#1b2435" stroke="#627188"/><circle cx="50" cy="50" r="6" fill="#ff9044"/>
  </svg>`;

  function board() {
    const parts = ["ram","cpu"].map(kind=> (kind==="ram"?[1,2,4]:[1,2,3]).map(n=>
      `<button data-part="${kind+n}" aria-label="${kind==="ram"?"RAM "+n+" GB":"CPU "+cores(n)}">${piece(kind,n)}<strong>${kind==="ram"?n+" GB":cores(n)}</strong></button>`).join("")).join("");
    return `<div class="lab-build">
      <div class="lab-board">
        <div class="lab-cpu-area"><button data-slot="cpu"></button>${fan}</div>
        <div class="lab-banks">${repeat(4,i=>`<div class="lab-bank">
          <button data-slot="r${i}"></button>
          <button class="lab-remove" data-remove="${i}" aria-label="${t("Remover módulo","Remove module")} B${i+1}" hidden>×</button>
        </div>`)}</div>
      </div>
      <div class="lab-feedback" role="status" aria-live="polite"></div>
      <div class="lab-bench" data-bench tabindex="-1" aria-label="${t("Bancada de peças","Parts tray")}">
        <p>${t("Arraste uma peça para instalar ou substituir.","Drag a part to install or replace it.")}</p>
        <div class="lab-parts">${parts}</div>
      </div>
    </div>`;
  }

  function monitor(){
    return `<div class="lab-monitor">
      <h3>${t("Conversão de vídeo","Video conversion")}<small class="lab-phase"></small></h3>
      <div class="lab-meters">${["cpu","ram"].map(id=>`<div id="lab-${id}"><span>${id.toUpperCase()}<em>${t("Uso alto","High load")}</em></span><strong></strong><div class="lab-bar"><i></i></div><small></small>
        <svg class="lab-chart" viewBox="0 0 200 36" preserveAspectRatio="none" aria-hidden="true"><polygon/><polyline/></svg></div>`).join("")}</div>
      <div class="lab-jobs">${names.map((res,i)=>`<div class="lab-job" style="--job:${colors[i]}"><strong>${res}</strong><span></span><b></b><div class="lab-bar"><i></i></div></div>`).join("")}</div>
      <div class="lab-queue"></div>
      <p class="lab-info"></p>
      <div id="lab-traces" hidden></div>
    </div>`;
  }

  function main(){
    return `<div class="lab-top">
      ${action("home",t("Voltar ao início","Back to home"),"return")}
      <span>${t("Simulação","Simulation")}</span><h2 tabindex="-1">${t("Assuma o servidor","Take control of the server")}</h2>
      ${action("pause",t("Pausar","Pause"),"pause")}${action("reset",t("Reiniciar laboratório","Reset lab"),"restart")}
    </div>
    <div class="lab-controls"><p class="lab-goal" role="status"></p>
    <label><input type="checkbox" id="lab-repeat"> ${t("Repetir lotes","Repeat batches")}</label></div>
    <div class="lab-layout">${board()}${monitor()}</div>
    <div class="lab-actions">
      ${action("inside",t("Por baixo dos panos","Under the hood"),"find")}
      ${action("compare",t("Comparar","Compare"))}
      ${action("speak",t("Ensaiar resposta","Rehearse your answer"),"book")}
      ${action("batch",t("Rodar novo lote","Run new batch"),"play")}
    </div>`;
  }

  function tape(history,n){
    return repeat(n,i=>`<div class="lx-tape"><span>${t("Núcleo","Core")} ${i+1}</span>${history.map(row=>{
      const job=row[i];
      return job==null?`<i>–</i>`:`<i style="--job:${colors[job]}">${names[job]}</i>`;
    }).join("")}</div>`);
  }
  function reference(n,ram,title){
    const m=window.labEngine.create(n);
    for(let i=0;i<3;i++)window.labEngine.tick(m);
    return `<section><h3>${title}</h3><strong>${cores(n)} · ${ram} GB RAM</strong>
      <p>${t("RAM livre no pico","Free RAM at peak")} · ${(ram-3.6).toFixed(1)} GB</p>
      <p>${t("Pico de CPU","Peak CPU")} 100% · ${n} ${t("em execução","running")} · ${3-n} ${t("na fila","queued")}</p>
      ${tape(m.history,n)}</section>`;
  }
  function overlay(view,m,ram){
    const back=action("back",t("Voltar ao laboratório","Back to lab"),"return");
    if(view==="compare")return `<div class="lx-page"><h2 tabindex="-1">${t("Comparar configurações","Compare configurations")}</h2>
      <p>${t("Referência · Os três primeiros intervalos do mesmo lote","Reference · First three intervals of the same batch")}</p>
      <div class="lx-pair">${reference(1,4,t("Inicial","Initial"))}${reference(m.cores,ram,t("Atual","Current"))}</div>
      <p>${t("A RAM disponível já atendia ao serviço. A quantidade de núcleos determina quantas conversões podem avançar juntas neste modelo.","The service already had enough RAM. In this model the core count determines how many conversions can progress together.")}</p>${back}</div>`;
    if(view==="speak")return `<div class="lx-page"><b>${t("Sua vez na entrevista","Your turn to answer")}</b>
      <h2 tabindex="-1">${t("Neste servidor, o que aconteceria se você adicionasse apenas memória? E se trocasse a CPU de um núcleo por uma de três? Explique o que aconteceria com a fila em cada caso.","What would happen if you only added memory? What if you replaced the single-core CPU with a three-core CPU? Explain what would happen to the queue in each case.")}</h2>
      <p>${t("Responda em voz alta. Sua voz não será gravada.","Answer out loud. Your voice won’t be recorded.")}</p>
      <div>${action("check",t("Conferir minha resposta","Check my answer"))}${back}</div></div>`;
    return `<div class="lx-page"><h2 tabindex="-1">${t("O que você conseguiu explicar?","What were you able to explain?")}</h2>
      <ol><li>${t("O serviço já tinha RAM suficiente. Adicionar memória só aumentou a área livre.","The service had enough RAM. Adding memory only increased the free space.")}</li>
      <li>${t("Um núcleo alternava entre as conversões. Duas aguardavam sua vez.","One core switched between conversions. Two waited for their turn.")}</li>
      <li>${t("Com três núcleos, cada resolução pôde avançar no mesmo intervalo, mesmo com uso de CPU em 100%.","With three cores, all three resolutions could advance in the same interval even at 100% CPU usage.")}</li></ol>
      <div>${action("again",t("Ensaiar de novo","Try again"))}${back}</div></div>`;
  }
  window.labView={t,main,piece,tape,overlay,cores,colors,names,icon};
})();
