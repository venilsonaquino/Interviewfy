(() => {
  "use strict";
  const root = document.getElementById("lab");
  const $ = selector => root.querySelector(selector);
  const button = action => $("[data-lab='"+action+"']");
  const slot = id => $("[data-slot='"+id+"']");
  const { t, main, piece, cores, icon, colors, names } = window.labView;
  const engine = window.labEngine;
  const duration = 1500;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const titles = [
    ["Servidor sobrecarregado","Overloaded server"], ["Faça um upgrade","Upgrade the server"],
    ["Elimine a fila","Clear the queue"], ["O mistério dos 100%","The 100% mystery"],
    ["Otimize o servidor","Optimize the server"]
  ];
  const goals = [
    ["Envie um vídeo, inicie e investigue quem está esperando.","Send a video, start and investigate what is waiting."],
    ["Prepare um vídeo e monte um servidor que termine em menos de 30 intervalos.","Prepare a video and build a server that finishes in under 30 intervals."],
    ["Faça as três resoluções avançarem juntas em um intervalo completo.","Make all three resolutions progress together for a full interval."],
    ["Observe a fila no pico de CPU.","Observe the queue at peak CPU usage."],
    ["Inicie V1, envie V2 enquanto ele roda e encontre a menor CPU que atende as seis conversões juntas.","Start V1, send V2 during the run and find the smallest CPU that can handle all six conversions together."]
  ];
  let sessions, session, view, drag, home, frame, last, panelReturn, comparison;
  const model = () => session.model;
  const onBoard = () => view === "server";
  const label = task => "V"+task.video+" · "+names[task.index];
  const power = () => model().running && !session.paused;
  const capacity = () => 4+model().slots.reduce((a,b)=>a+b,0);
  const activeCount = () => model().videos.filter(video=>!video.done).length;

  function newSession(mission=0) {
    return {
      model:engine.session(mission), mission, paused:false, repeat:false, elapsed:0,
      samples:Array.from({length:41},()=>[0,25]), events:[], sampleKey:null, inside:false,
      selected:null, unlocked:false, prompt:false, attempted:false, won:false, cleared:[], cpuChangedWhilePaused:false,
      snapshot:null, note:null, marked:new Set(), sampleNumber:0, fanAngle:0, fanSpeed:0
    };
  }

  function feedback(message="", preview=false) {
    const box=$(".lab-feedback");
    const inlet=$("#lab-preview");
    if(box && box.textContent!==message) box.textContent=message;
    if(inlet) inlet.textContent=preview?message:"";
  }

  function inspect(source,target) {
    const answer = (ok,pt,en) => ({ok,text:en?t(pt,en):pt});
    const reject = (pt,en) => answer(false,pt,en);
    const size=Number(source.slice(-1));
    if(source.startsWith("video")) {
      if(target!=="video") return reject("Use a entrada de vídeo.","Use the video inlet.");
      if(activeCount()>=6) return reject("Aguarde uma entrega para enviar outro vídeo.","Wait for a delivery before sending another video.");
      if(session.mission && model().videos.length >= (session.mission===5?2:1))
        return reject("Limite desta missão. Use Livre para enviar mais vídeos.","Mission limit reached. Use Free mode to send more videos.");
      if(session.mission===5 && model().videos.length===1 && !model().running)
        return reject("Inicie V1 para liberar o segundo envio.","Start V1 before sending a second video.");
      const demand=(model().running?model().queue.length+model().active.filter(item=>item.progress<90).length:activeCount()*3)+3;
      const busy=Math.min(demand,model().cores);
      return answer(true,`+1 vídeo · +3 conversões · ${busy}/${model().cores} núcleos · fila ${demand-busy}`,
        `+1 video · +3 conversions · ${busy}/${model().cores} cores · queue ${demand-busy}`);
    }
    if(session.won || [1,4].includes(session.mission) || session.mission===2&&model().running)
      return reject("A configuração está fixa neste momento.","The configuration is fixed right now.");
    if(/^r[0-3]$/.test(source)) {
      if(!model().slots[size]||target!=="bench") return reject("Devolva o módulo à bancada.","Return the module to the tray.");
      return answer(true,`RAM ${capacity()} → ${capacity()-model().slots[size]} GB`);
    }
    if(source.startsWith("cpu")) {
      if(target!=="cpu") return reject("Use o encaixe da CPU.","Use the CPU socket.");
      if(size===model().cores) return reject("CPU já instalada.","CPU already installed.");
      if([3,5].includes(session.mission)&&!session.unlocked)
        return reject("Siga o objetivo para liberar a troca.","Follow the objective to unlock the upgrade.");
      return answer(true,`CPU · ${cores(model().cores)} → ${cores(size)}`);
    }
    if(!/^r[0-3]$/.test(target)) return reject("Use um banco de RAM.","Use a RAM slot.");
    const bank=Number(target[1]), old=model().slots[bank], total=capacity()-old+size;
    if(old===size) return reject("Já há um módulo desse tamanho.","This slot already has that size.");
    if(total>12) return reject("Limite de 12 GB.","12 GB limit.");
    return answer(true,`RAM ${capacity()} → ${total} GB`);
  }

  function commit(source,target) {
    const check=inspect(source,target);
    if(!check.ok) return feedback(check.text);
    const size=Number(source.slice(-1));
    if(target==="video") {
      const wasRunning=model().running;
      const video=engine.add(model(),size);
      if(!video) return;
      if(!wasRunning && model().videos.length===1) {
        session.elapsed=0;
        session.sampleKey=null;
        session.paused=false;
      }
      session.selected=video.id;
      note("V"+video.id);
      window.labView.arrive?.();
      update();
      feedback(t(`V${video.id} recebido · 3 conversões`,`V${video.id} received · 3 conversions`));
      if(!reduced.matches) root.querySelectorAll(`[data-arrival="${video.id}"]`).forEach((card,i)=>
        card.animate([{opacity:0,transform:"translateX(-16px) scale(.9)"},{opacity:1,transform:"none"}],
          {duration:220+i*35,easing:"ease-out"}));
    } else {
      if(target==="cpu") {
        engine.cpu(model(),size);
        session.cpuChangedWhilePaused=session.paused && model().running;
        session.elapsed=0;
        last=performance.now();
      } else if(target==="bench") model().slots[size]=0;
      else model().slots[Number(target[1])]=size;
      note(target==="cpu"?"CPU":"RAM");
      hardware();
      update();
      feedback(check.text);
    }
    if(!session.paused) window.effects.sound("lock");
    clock(false);
  }

  function hardware() {
    root.dataset.ram=capacity();
    root.dataset.cores=model().cores;
    const cpu=slot("cpu");
    cpu.dataset.value=model().cores;
    cpu.innerHTML=piece("cpu",model().cores)+`<strong>CPU · ${cores(model().cores)}</strong>`;
    model().slots.forEach((size,index)=>{
      const bank=slot("r"+index);
      bank.dataset.value=size;
      bank.dataset.filled=Boolean(size);
      bank.innerHTML=`<span>B${index+1}</span>${size?piece("ram",size):""}<strong>${size?size+" GB":"+"}</strong>`;
      bank.setAttribute("aria-label",`RAM B${index+1} · ${size?size+" GB":t("Livre","Empty")}`);
      bank.nextElementSibling.hidden=!size;
    });
    root.querySelectorAll("[data-part]").forEach(part=>{
      part.dataset.installed=part.dataset.part==="cpu"+model().cores;
    });
  }

  function note(text) {
    session.events.push({text, at:session.sampleNumber});
    session.events=session.events.slice(-6);
  }

  function meter(id,value,percent,detail,index) {
    const box=$("#lab-"+id);
    box.dataset.high=percent>=90;
    box.querySelector("strong").textContent=value;
    box.querySelector("i").style.width=percent+"%";
    box.querySelector("small").textContent=detail;
    const points=session.samples.map((s,i)=>`${i*5},${34-s[index]*.32}`).join(" ");
    box.querySelector("polyline").setAttribute("points",points);
    box.querySelector("polygon").setAttribute("points",`0,36 ${points} 200,36`);
    let markers=box.querySelector(".lab-chart-markers");
    if(!markers) {
      markers=document.createElementNS("http://www.w3.org/2000/svg","g");
      markers.setAttribute("class","lab-chart-markers");
      box.querySelector("svg.lab-chart").append(markers);
    }
    markers.innerHTML=session.events.map(event=>{
      const x=200-5*(session.sampleNumber-event.at);
      return x<0?"":`<line x1="${x}" y1="2" x2="${x}" y2="35" stroke="currentColor" stroke-opacity=".55" stroke-dasharray="2 2"/>`;
    }).join("");
  }

  function monitor() {
    const step=Math.min(2,Math.floor(session.elapsed/500));
    const metrics=engine.metrics(model(),step);
    const sample=[metrics.cpu,100*metrics.used/metrics.total];
    const sampleKey=model().history.length*3+step;
    if(power() && session.sampleKey!==sampleKey) {
      session.samples.shift();
      session.samples.push(sample);
      session.sampleKey=sampleKey;
      session.sampleNumber++;
    } else if(!session.paused) session.samples[40]=sample;
    root.dataset.running=power();
    root.dataset.load=metrics.cpu>=90?"high":metrics.cpu>=50?"medium":"low";
    root.dataset.paused=session.paused;
    root.dataset.done=!model().running&&model().delivered>0;
    session.fanSpeed=(1+metrics.cpu/40)*.072;
    paintFan();
    $(".lab-phase").textContent=session.paused?t("Pausa","Paused"):model().running?
      [t("Leitura","Reading"),t("Conversão","Encoding"),t("Gravação","Writing")][step]:t("Pronto","Ready");
    const fmt=n=>n.toLocaleString(t("pt-BR","en-US"),{maximumFractionDigits:1});
    const coreLabel=model().cores===1?t("núcleo ocupado","core busy"):t("núcleos ocupados","cores busy");
    meter("cpu",Math.round(metrics.cpu)+"%",metrics.cpu,`${metrics.busy}/${model().cores} ${coreLabel}`,0);
    const brief=$("#lab-cpu-brief");
    if(brief) {
      brief.textContent=`CPU ${Math.round(metrics.cpu)}% · ${metrics.busy}/${cores(model().cores)}`;
      brief.dataset.high=metrics.cpu>=90;
    }
    meter("ram",`${fmt(metrics.used)} / ${metrics.total} GB`,sample[1],`${fmt(metrics.free)} GB ${t("livres","free")}`,1);
  }

  function card(task) {
    return `<span class="lab-task" data-arrival="${task.video}" style="--job:${colors[task.index]}">${label(task)}</span>`;
  }

  function paint() {
    if(reduced.matches) return;
    const phase=session.elapsed/duration;
    root.querySelectorAll("#lab-lanes .lx-lane i").forEach((node,index)=>{
      const task=model().active[index];
      if(!task) return;
      const x=Math.min(1,phase*3,task.progress<90?(1-phase)*4:1);
      node.style.left=`calc(${100*x}% - ${x*85}px)`;
    });
  }

  function paintFan() {
    const blades=$(".lab-fan g");
    if(!blades) return;
    blades.style.animation="none";
    blades.style.transform=reduced.matches?"none":`rotate(${session.fanAngle}deg)`;
  }

  function showVideo() {
    const video=model().videos.find(item=>String(item.id)===String(session.selected))||model().videos.at(-1);
    const jobs=$("#lab-jobs")||$(".lab-jobs");
    jobs.innerHTML=video?video.tasks.map(task=>`<div class="lab-job" style="--job:${colors[task.index]}">
      <strong>${label(task)}</strong><span>${task.progress===100?t("Concluída","Complete"):model().active.includes(task)?
      t("Em execução","Running"):model().running?t("Na fila","Queued"):t("Preparada","Ready")}</span><b>${task.progress}%</b>
      <div class="lab-bar"><i style="width:${task.progress}%"></i></div></div>`).join(""):"";
  }

  function panels() {
    const m=model(), waiting=m.running?m.queue.length:0, videos=activeCount();
    $("#lab-health").textContent=!m.running?t("Pronto","Ready"):m.streak>=2&&waiting?t("Congestionado","Congested"):
      waiting?t("Em espera","Waiting"):t("Sem espera","No wait");
    $("#lab-health").dataset.wait=waiting?m.streak>=2?"high":"yes":"no";
    const health=$("#lab-mini-health");
    if(health) {
      health.textContent=$("#lab-health").textContent;
      health.dataset.wait=$("#lab-health").dataset.wait;
    }
    const videoLabel=videos===1?t("vídeo ativo","active video"):t("vídeos ativos","active videos");
    $("#lab-totals").innerHTML=`<span>${videos} ${videoLabel}</span><span>${m.active.length} ${t("em execução","running")}</span><span>${waiting} ${t("na fila","queued")}</span>`;
    const demand=videos===0?t("Sem carga","No load"):videos===1?t("Baixa","Low"):videos===2?t("Média","Medium"):videos<=4?t("Alta","High"):t("Extrema","Extreme");
    const events=$("#lab-events");
    if(events) events.textContent=session.events.length?`${t("Eventos","Events")} · ${session.events.map(event=>event.text).join(" · ")}`:"";
    const choose=$("#lab-video");
    const options=m.videos.map(video=>`<option value="${video.id}">V${video.id}</option>`).join("");
    if(choose.dataset.count!==String(m.videos.at(-1)?.id||0)) {
      choose.innerHTML=options;
      choose.dataset.count=m.videos.at(-1)?.id||0;
    }
    choose.disabled=!m.videos.length;
    if(session.selected!=null) choose.value=session.selected;
    showVideo();
    const queued=m.running?m.queue:m.videos.filter(video=>!video.done).flatMap(video=>video.tasks);
    const leds=$("#lab-leds");
    if(leds) leds.innerHTML=Array.from({length:m.cores},(_,i)=>`<i data-active="${i<m.active.length}"></i>`).join("");
    const cards=$("#lab-cards");
    const restore=cards.contains(document.activeElement);
    const expanded=cards.querySelector("details")?.open||false;
    cards.innerHTML=`<h4 tabindex="-1">${m.running?t("Fila","Queue"):t("Preparados","Ready")} · ${queued.length} · ${demand}</h4>`+
      queued.slice(0,6).map(card).join("")+(queued.length>6?`<details ${expanded?"open":""}><summary>+${queued.length-6}</summary>${queued.slice(6).map(card).join("")}</details>`:"");
    if(restore) (cards.querySelector("summary")||cards.querySelector("h4")).focus({preventScroll:true});
    $("#lab-delivered").innerHTML=m.delivered?`<h4>${t("Entregues","Delivered")} · ${m.delivered}</h4>`+
      m.videos.filter(video=>video.done).map(video=>`<span class="lab-task" data-arrival="${video.id}">✓ V${video.id} · 480p / 720p / 1080p</span>`).join(""):"";
    const lanes=$("#lab-lanes");
    lanes.hidden=!m.running && !session.inside && !session.prompt;
    lanes.innerHTML=Array.from({length:m.cores},(_,index)=>{
      const task=m.active[index];
      return `<div class="lx-lane" data-busy="${Boolean(task)}" style="--job:${task?colors[task.index]:"#8390a0"}">
        <span>${t("Núcleo","Core")} ${index+1}</span><div>${task?`<i>${label(task)}</i>`:""}</div><b>${task?"CPU":t("Livre","Idle")}</b></div>`;
    }).join("");
    const traces=$("#lab-traces");
    if(traces && !traces.contains(lanes)) {
      traces.hidden=!session.inside;
      traces.innerHTML=history(m.history.slice(-3),m.cores);
    }
    paint();
  }

  function history(rows,count) {
    return Array.from({length:count},(_,i)=>`<div class="lx-tape"><span>${t("Núcleo","Core")} ${i+1}</span>
      ${rows.map(row=>row[i]?`<i style="--job:${colors[row[i].index]}">${label(row[i])}</i>`:"<i>–</i>").join("")}</div>`).join("");
  }

  function win() {
    session.won=true;
    session.paused=true;
    if(!session.cleared.includes(session.mission)) session.cleared.push(session.mission);
    session.note=[
      ["As outras duas conversões esperavam um núcleo.","The other two conversions were waiting for a core."],
      [`O lote terminou em ${model().history.length} intervalos. A referência usava 30.`,`The batch finished in ${model().history.length} intervals. The reference used 30.`],
      ["As três resoluções avançaram no mesmo intervalo.","All three resolutions progressed in the same interval."],
      ["Três núcleos ocupados. Nenhuma conversão esperando.","Three occupied cores. No conversion waiting."],
      ["Seis núcleos atenderam as seis conversões juntas.","Six cores handled all six conversions at once."]
    ][session.mission-1];
    window.effects.sound("finish");
  }

  function mission() {
    const box=$("#lab-mission");
    const n=session.mission;
    if(!n) { box.hidden=true; return; }
    box.hidden=false;
    const renderKey=JSON.stringify([n,session.won,session.prompt,session.note,session.attempted,t("pt","en")]);
    if(box.dataset.key===renderKey) return;
    box.dataset.key=renderKey;
    let controls="";
    if(session.won) {
      controls=`${action("review",t("Rever","Review"))}
        ${n<5?action("next",t("Próxima missão","Next mission")):action("speak",t("Ensaiar resposta","Rehearse"))}
        ${action("transfer",t("Levar ao Livre","Take to Free mode"))}`;
    } else if(session.prompt && n===1) {
      controls=`<fieldset><legend>${t("Quais resoluções estão esperando?","Which resolutions are waiting?")}</legend>
        ${names.map((name,i)=>`<label><input type="checkbox" data-answer="${i}" ${session.marked.has(i)?"checked":""}> ${name}</label>`).join(" ")}
        ${action("answer-cpu",t("Aguardam CPU","Waiting for CPU"))}${action("answer-ram",t("Aguardam RAM","Waiting for RAM"))}</fieldset>`;
    } else if(session.prompt && n===4) {
      controls=session.attempted==="evidence"?`<fieldset><legend>${t("Qual evidência você observou?","What did you observe?")}</legend>
        ${action("evidence",t("Fila vazia e três trilhas ocupadas","Empty queue and three busy cores"))}
        ${action("wrong",t("O medidor ficou vermelho","The meter turned red"))}</fieldset>`:
        `<fieldset><legend>${t("A CPU chegou a 100%. Há conversões esperando neste instante?","CPU hit 100%. Is any conversion waiting right now?")}</legend>
        ${action("answer-yes",t("Sim","Yes"))}${action("answer-no",t("Não","No"))}</fieldset>`;
    }
    box.innerHTML=`<h3>${session.won?"✓ ":""}${t(...titles[n-1])}</h3><p>${t(...goals[n-1])}</p>
      <p>${session.cleared.length}/5 ${t("missões concluídas","missions completed")}</p>
      <p role="status">${session.note?t(...session.note):""}</p><div class="lab-mission-actions">${controls}${action("reset",t("Tentar novamente","Try again"))}</div>`;
  }

  function action(key,text) {
    return `<button type="button" data-lab="${key}">${text}</button>`;
  }

  function update() {
    const m=model();
    const pending=!m.running&&activeCount()>0;
    const waitingRepeat=session.repeat&&!m.running&&m.delivered>0&&!pending;
    const play=button("pause");
    play.disabled=session.won||session.prompt&&[1,4].includes(session.mission)||(!m.running&&!pending&&!waitingRepeat);
    play.innerHTML=!m.running&&!waitingRepeat?icon("play")+t("Iniciar","Start"):
      session.paused?icon("play")+t("Continuar","Continue"):icon("pause")+t("Pausar","Pause");
    play.classList.toggle("primary",!m.running||session.paused);
    button("inside").innerHTML=icon("find")+(session.inside?t("Voltar ao servidor","Back to server"):t("Por baixo dos panos","Under the hood"));
    button("batch").hidden=Boolean(session.mission)||m.running||pending||!m.delivered;
    $("#lab-repeat").checked=session.repeat;
    $("#lab-repeat").closest("label").hidden=Boolean(session.mission);
    for(const key of ["compare","speak","cpu-detail"]) {
      const control=button(key);
      if(control) control.disabled=[1,4].includes(session.mission)&&!session.attempted&&!session.won;
    }
    $(".lab-goal").textContent=session.mission?"":t("Arraste um vídeo para o servidor e observe a demanda.","Drag a video into the server and observe the demand.");
    $(".lab-info").textContent=[1,4].includes(session.mission)&&!session.attempted?
      t("Observe a fila e as tarefas em execução.","Observe the queue and the tasks running."):
      m.streak>=2&&m.queue.length?t("Os núcleos estão ocupados e a fila persiste.","All cores are busy and the queue persists."):
      !m.running?t("Prepare a carga e clique em Iniciar.","Prepare the workload and press Start."):
      !m.queue.length?t("A CPU pode chegar a 100% mesmo com fila vazia.","CPU can reach 100% with an empty queue."):
      t("A fila aguarda a próxima distribuição. A RAM disponível já atende ao serviço.","The queue awaits the next dispatch. Available RAM already covers this service.");
    monitor();
    panels();
    mission();
  }

  function positions() {
    const items=root.querySelectorAll("#lab-cards .lab-task, #lab-lanes:not([hidden]) .lx-lane i");
    return new Map([...items].map(item=>[item.textContent,item.getBoundingClientRect()]));
  }

  function animateAssignments(before) {
    if(reduced.matches) return;
    for(const item of root.querySelectorAll("#lab-lanes:not([hidden]) .lx-lane i, #lab-cards .lab-task")) {
      const previous=before.get(item.textContent);
      if(!previous || previous.width===0) continue;
      const next=item.getBoundingClientRect();
      item.animate([{translate:`${previous.left-next.left}px ${previous.top-next.top}px`,opacity:.6},
        {translate:"0 0",opacity:1}],{duration:240,easing:"ease-out"});
    }
  }

  function inspectProgress(deliveries) {
    const m=model(), n=session.mission;
    if(deliveries.length) {
      note(deliveries.map(v=>"✓ V"+v.id).join(" · "));
      feedback(deliveries.map(v=>"V"+v.id).join(", ")+t(" entregue"," delivered"));
    }
    if(n===1&&m.history.length===2&&!session.attempted) {
      session.prompt=session.paused=true;
      session.snapshot=m.history.slice();
    }
    if(n===2&&deliveries.length) {
      if(m.history.length<30) win();
      else session.note=["30 intervalos. Observe a fila e tente uma CPU com mais núcleos.","30 intervals. Check the queue and try a CPU with more cores."];
    }
    if(n===3) {
      session.unlocked=true;
      if(m.history.at(-1)?.length===3&&!m.queue.length) win();
    }
    if(n===5) {
      if(m.streak>=2&&m.queue.length&&!session.unlocked) {
        session.paused=session.unlocked=true;
        session.note=["A fila persistiu. Escolha a menor CPU capaz de atender às seis saídas juntas.","The queue persisted. Choose the smallest CPU that can run all six outputs together."];
      }
      if(session.unlocked&&m.history.at(-1)?.length===6&&!m.queue.length) {
        if(m.cores===6) win();
        else {
          session.paused=true;
          session.note=["Fila vazia, com dois núcleos livres. Experimente seis núcleos.","Empty queue, with two idle cores. Try six cores."];
        }
      }
    }
  }

  function animate(now) {
    frame=null;
    if(!onBoard()||session.paused||document.hidden) return;
    const m=model();
    const delta=Math.max(0,now-last);
    session.elapsed+=delta;
    if(power()) {
      session.fanAngle=(session.fanAngle+delta*session.fanSpeed)%360;
      paintFan();
    }
    last=now;
    if(m.running&&session.mission===4&&!session.prompt&&!session.attempted&&session.elapsed>=550) {
      session.elapsed=550;
      session.prompt=session.paused=true;
      session.snapshot=m.active.map(task=>({...task}));
      update();
    } else if(session.elapsed>=duration) {
      session.elapsed=0;
      const before=positions();
      if(m.running) {
        const deliveries=engine.finish(m);
        inspectProgress(deliveries);
        if(!session.won&&deliveries.length) window.effects.sound("finish");
        update();
        if(deliveries.length&&!reduced.matches) {
          for(const video of deliveries) {
            $(`#lab-delivered [data-arrival="${video.id}"]`)?.animate(
              [{scale:".82",opacity:0},{scale:"1.04",opacity:1},{scale:"1",opacity:1}],
              {duration:330,easing:"ease-out"});
          }
        }
      } else if(session.repeat&&engine.repeat(m)) {
        session.selected=m.videos[0]?.id;
        engine.start(m);
        update();
      }
      if(!session.paused) animateAssignments(before);
    } else {
      if(session.sampleKey!==model().history.length*3+Math.floor(session.elapsed/500)&&model().running) monitor();
      paint();
    }
    clock(false,false);
  }

  function clock(cancel=true,resetLast=true) {
    if(cancel&&frame!=null) { cancelAnimationFrame(frame); frame=null; }
    if(resetLast&&frame==null) last=performance.now();
    if(onBoard()&&!session.paused&&!document.hidden&&(model().running||session.repeat&&model().delivered)&&frame==null)
      frame=requestAnimationFrame(animate);
  }

  function render() {
    drag?.destroy();
    drag=null;
    root.dataset.view=view;
    root.dataset.mode=session?.mission?"mission":"free";
    if(onBoard()) {
      root.innerHTML=main(session.mission?"mission":"free");
      hardware();
      update();
      drag=window.labDrag.bind(root,{inspect,commit,feedback,t});
    } else if(view==="modes") {
      root.innerHTML=window.labView.choose();
    } else {
      renderOverlay();
    }
  }

  function show(next,focusAction,scroll=0) {
    view=next;
    window.effects.silence();
    render();
    clock();
    window.scrollTo(0,scroll);
    (button(focusAction)||$("h2")||button("home"))?.focus({preventScroll:true});
  }

  function renderOverlay() {
    const back=action("back",t("Voltar ao laboratório","Back to lab"));
    let markup="";
    if(view==="compare") {
      const {count, left, right, step, sameRam}=comparison;
      const sections=[left,right].map((m,i)=>`<section><h3>${sameRam?cores(m.cores):t(i?"Atual":"Inicial",i?"Current":"Initial")+" · "+cores(m.cores)}</h3>
        <p>${t("Pico de CPU","Peak CPU")} ${Math.round(100*Math.min(count*3,m.cores)/m.cores)}% · ${t("Fila","Queue")} ${Math.max(0,count*3-m.cores)}</p>
        <p>${t("RAM livre no pico","Free RAM at peak")} ${((sameRam?capacity():i?capacity():session.mission===4?12:4)-3.6).toLocaleString(t("pt-BR","en-US"),{minimumFractionDigits:1,maximumFractionDigits:1})} GB</p>
        <p>${m.history.length} ${t("intervalos simulados até concluir","simulated intervals to completion")}</p>
        ${history(m.history.slice(0,step),m.cores)}
        ${[0,1,2].map(index=>{
          const progress=m.history.slice(0,step).flat().filter(task=>task.video===1&&task.index===index).at(-1)?.progress||0;
          return `<div class="lab-job" style="--job:${colors[index]}"><strong>V1 · ${names[index]}</strong><b>${progress}%</b><div class="lab-bar"><i style="width:${progress}%"></i></div></div>`;
        }).join("")}</section>`).join("");
      const context=sameRam?`<p class="lx-context">${t("CPU instalada","Installed CPU")} · ${cores(model().cores)}.
        ${t("Os dois exemplos usam a mesma RAM","Both examples use the same RAM")} (${capacity()} GB).
        ${session.mission?"":t("Use Comparar para incluir o servidor atual.","Choose Compare to include your current server.")}</p>`:"";
      markup=`<h2 tabindex="-1">${sameRam?t("Exemplo · 1 e 3 núcleos","Example · 1 and 3 cores"):t("Comparar o mesmo lote","Compare the same workload")}</h2>
        ${context}<div class="lx-pair">${sections}</div>
        <p id="lab-step" class="lx-step">${t("Intervalo","Interval")} ${step}/3${step===3?t(" · Fim do exemplo"," · End of example"):""}</p>
        <button type="button" data-lab="step" aria-describedby="lab-step">${step===3?t("Rever os 3 intervalos","Replay all 3 intervals"):t("Avançar um intervalo","Advance one interval")}</button>`;
    } else if(view==="review") {
      const rows=session.mission===4&&session.snapshot?[session.snapshot]:model().history.slice(-3);
      const decisive=session.mission===1?`<p class="lx-decisive"><strong>${t("Em execução no núcleo 1","Running on core 1")}</strong> · ${model().active.map(label).join(", ")}
        <br><strong>${t("Na fila da CPU","Waiting for CPU")}</strong> · ${model().queue.map(label).join(", ")}</p>
        <h3 class="lx-history-title">${t("Histórico dos dois intervalos anteriores","History of the previous two intervals")}</h3>`:"";
      markup=`<h2 tabindex="-1">${t("Resultado da missão","Mission result")}</h2><p>${session.note?t(...session.note):""}</p>
        ${decisive}${history(rows,model().cores)}`;
    } else if(view==="speak") {
      markup=`<h2 tabindex="-1">${t("Como você distinguiria uma CPU muito ocupada de um servidor com conversões esperando? O que mudaria ao acrescentar RAM ou núcleos neste cenário?","How would you tell a busy CPU from a server with conversions waiting? What would change if you added RAM or cores in this scenario?")}</h2>
        ${action("check",t("Conferir minha resposta","Check my answer"))}`;
    } else {
      markup=`<h2 tabindex="-1">${t("Confira sua resposta","Check your answer")}</h2>
        <ol><li>${t("CPU a 100% indica ocupação plena. Investigue se há fila.","CPU at 100% signals full utilization. Check for a queue.")}</li>
        <li>${t("A memória disponível já atende ao serviço da simulação.","Available memory already covers the simulated service.")}</li>
        <li>${t("Cada núcleo pode atender uma conversão por intervalo. Mais vídeos podem saturar a nova configuração.","Each core can serve one conversion per interval. More videos can saturate the new configuration.")}</li></ol>
        ${action("again",t("Ensaiar de novo","Rehearse again"))}`;
    }
    root.innerHTML=`<div class="lx-page">${markup}<div class="lab-actions">${back}</div></div>`;
  }

  function openOverlay(next,source) {
    panelReturn={source,scroll:window.scrollY};
    show(next);
  }

  function compare(sameRam,source) {
    const m=model();
    const count=activeCount()||m.lastLoad.length;
    if(!count) return feedback(t("Envie um vídeo antes de comparar.","Send a video before comparing."));
    const left=sameRam?1:[1,1,1,2,3,3][session.mission];
    const right=sameRam?3:m.cores;
    comparison={count,left:engine.reference(left,count),right:engine.reference(right,count),sameRam,step:0};
    openOverlay("compare",source);
  }

  function selectSession(key) {
    sessions[key] ||= newSession(key==="mission"?1:0);
    session=sessions[key];
    show("server");
  }

  function reset(n=session.mission) {
    const key=session.mission?"mission":"free";
    const cleared=session.cleared;
    session=sessions[key]=newSession(n);
    session.cleared=cleared;
    show("server");
  }

  function answer(key) {
    session.attempted=true;
    if(key==="answer-cpu"&&session.marked.size===2&&session.marked.has(0)&&session.marked.has(1)||key==="evidence") win();
    else if(key==="answer-no") { session.attempted="evidence"; session.note=["Agora aponte as duas evidências.","Now identify the two pieces of evidence."]; }
    else if(key==="answer-ram") session.note=[
      `No pico, ainda há ${(capacity()-3.6).toLocaleString("pt-BR",{maximumFractionDigits:1})} GB de RAM livre. Siga o cartão até o núcleo.`,
      `At peak, ${(capacity()-3.6).toFixed(1)} GB of RAM is still free. Follow the card to the core.`
    ];
    else session.note=["Observe quais cartões ficaram na fila e quais estão nos núcleos.","Check which cards stayed in the queue and which reached the cores."];
    update();
    $("#lab-mission h3")?.setAttribute("tabindex","-1");
    $("#lab-mission h3")?.focus({preventScroll:true});
  }

  root.addEventListener("change",event=>{
    const el=event.target;
    if(el.id==="lab-repeat") {
      session.repeat=el.checked;
      if(!model().running) session.elapsed=0;
      update();
      clock();
    } else if(el.id==="lab-video") {
      session.selected=el.value;
      showVideo();
    } else if(el.dataset.answer!=null) {
      const value=Number(el.dataset.answer);
      if(el.checked) session.marked.add(value);
      else session.marked.delete(value);
    }
  });

  root.addEventListener("click",event=>{
    const el=event.target.closest("button");
    if(!el||el.disabled) return;
    if(el.dataset.remove!=null) {
      drag.cancel();
      const check=inspect("r"+el.dataset.remove,"bench");
      if(!check.ok) return feedback(check.text);
      commit("r"+el.dataset.remove,"bench");
      slot("r"+el.dataset.remove).focus();
      return;
    }
    const key=el.dataset.lab;
    if(!key) return;
    drag?.cancel();
    switch(key) {
      case "home": return home();
      case "mission": case "free": return selectSession(key);
      case "switch": case "modes": return show("modes",session.mission?"mission":"free");
      case "reset": return reset();
      case "next": return reset(session.mission+1);
      case "transfer":
        if(sessions.free&&!window.confirm(t("Substituir a sessão Livre atual?","Replace the current Free mode session?"))) return;
        sessions.free=newSession();
        sessions.free.model.cores=model().cores;
        sessions.free.model.slots=model().slots.slice();
        return selectSession("free");
      case "pause": {
        const before=positions();
        if(session.paused) {
          if(session.cpuChangedWhilePaused) engine.redistribute(model());
          session.cpuChangedWhilePaused=false;
          session.paused=false;
        }
        else if(engine.start(model())) session.elapsed=0;
        else session.paused=true;
        update();
        if(!session.paused) animateAssignments(before);
        window.effects.silence();
        return clock();
      }
      case "batch":
        if(model().videos.length>6) feedback(t("Preparando os seis últimos vídeos.","Preparing the six most recent videos."));
        engine.repeat(model());
        session.paused=false;
        session.selected=model().videos[0]?.id;
        session.elapsed=0;
        update();
        return clock();
      case "inside":
        session.inside=!session.inside;
        update();
        if(session.inside) $("#lab-lanes").scrollIntoView({block:"nearest"});
        return;
      case "compare": return compare(session.mission===4,key);
      case "cpu-detail": return compare(true,key);
      case "step":
        comparison.step=comparison.step===3?0:comparison.step+1;
        renderOverlay();
        button("step").focus();
        return;
      case "review": case "speak": return openOverlay(key,key);
      case "again": return show("speak");
      case "check": return show("check");
      case "back": return show("server",panelReturn.source,panelReturn.scroll);
      case "answer-cpu": case "answer-ram": case "answer-no": case "answer-yes": case "evidence": case "wrong": return answer(key);
    }
  });

  document.addEventListener("visibilitychange",()=>{
    if(!sessions) return;
    drag?.cancel();
    clock();
  });
  document.getElementById("language").addEventListener("change",()=>{
    if(sessions) render();
  });
  window.lab={
    start(onExit) {
      sessions={};
      session=null;
      home=onExit;
      root.hidden=false;
      show("modes","mission");
    },
    stop() {
      cancelAnimationFrame(frame);
      frame=null;
      drag?.destroy();
      drag=null;
      window.effects.silence();
      sessions=session=home=null;
      root.hidden=true;
      root.replaceChildren();
    }
  };
})();
