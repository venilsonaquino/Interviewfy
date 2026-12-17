(()=>{
  "use strict";
  const root=document.getElementById("lab");
  const $=s=>root.querySelector(s);
  const button=key=>$(`[data-lab="${key}"]`);
  const {t,main,overlay,tape,names,colors,piece,cores,icon}=window.labView;
  const engine=window.labEngine;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const duration=1500;
  let model, paused, view, previousView, sourceAction, scroll, drag, home, frame, last, elapsed, reached;
  const ram=()=>4+model.slots.reduce((sum,n)=>sum+n,0);
  const visible=()=>view==="server"||view==="inside";
  const done=()=>model.queue.length===0;
  const active=()=>model.queue.slice(0,model.cores);
  const slot=key=>$(`[data-slot="${key}"]`);

  function feedback(text){
    $(".lab-feedback").textContent=text||t("4 GB fixos · 4 bancos de RAM · Máximo de 12 GB","4 GB built in · 4 RAM slots · 12 GB maximum");
  }
  function inspect(source,target){
    const reject=text=>({ok:false,text});
    const value=Number(source.at(-1));
    if(/^r\d$/.test(source)){
      const size=model.slots[value];
      if(!size||target!=="bench")return reject(t("Devolva o módulo à bancada.","Return the module to the tray."));
      return {ok:true,text:`RAM  ${ram()} GB → ${ram()-size} GB`};
    }
    if(source.startsWith("cpu")){
      if(target!=="cpu")return reject(t("Use o encaixe da CPU.","Use the CPU socket."));
      if(model.cores===value)return reject(t("CPU já instalada.","CPU already installed."));
      return {ok:true,text:`CPU  ${cores(model.cores)} → ${cores(value)}`};
    }
    if(!/^r\d$/.test(target))return reject(t("Use um banco de RAM livre.","Use an empty RAM slot."));
    if(ram()===12)return reject(t("Limite de 12 GB atingido. Remova um módulo.","12 GB limit reached. Remove a module."));
    if(model.slots.every(Boolean))return reject(t("Bancos cheios. Retire um módulo.","All slots are full. Remove a module."));
    if(model.slots[Number(target[1])])return reject(t("Banco ocupado. Escolha outro.","Slot occupied. Choose another."));
    if(ram()+value>12)return reject(t("Este módulo ultrapassa o limite de 12 GB.","This module exceeds the 12 GB limit."));
    return {ok:true,text:`RAM  ${ram()} GB → ${ram()+value} GB ${t("de","of")} 12 GB`};
  }

  function commit(source,target){
    const result=inspect(source,target);
    if(!result.ok)return feedback(result.text);
    const value=Number(source.at(-1));
    if(target==="bench")model.slots[value]=0;
    else if(target==="cpu"){
      model.cores=value;
      if(!done()){
        reached=false;
        // Give the new lanes a full interval, keeping the queue and completed work.
        elapsed=0;
        last=performance.now();
      }
    }
    else model.slots[Number(target[1])]=value;
    hardware();
    update();
    feedback(target!=="cpu"&&ram()===12?t("Limite de 12 GB atingido.","12 GB limit reached."):result.text);
    if(!paused)window.effects.sound("lock");
  }

  function hardware(){
    root.dataset.ram=ram();
    root.dataset.cores=model.cores;
    const cpu=slot("cpu");
    cpu.dataset.value=model.cores;
    cpu.innerHTML=piece("cpu",model.cores)+`<strong>CPU · ${cores(model.cores)}</strong>`;
    model.slots.forEach((n,i)=>{
      const el=slot("r"+i);
      el.dataset.value=n;
      el.dataset.filled=!!n;
      el.innerHTML=`<span>B${i+1}</span>${n?piece("ram",n):""}<strong>${n?n+" GB":"+"}</strong>`;
      el.setAttribute("aria-label",`RAM B${i+1} · ${n?n+" GB":t("Livre","Empty")}`);
      el.nextElementSibling.hidden=!n;
    });
    root.querySelectorAll("[data-part]").forEach(el=>{
      el.dataset.installed=el.dataset.part==="cpu"+model.cores;
    });
  }

  function meter(id,value,percent,detail){
    const box=$("#lab-"+id);
    box.querySelector("strong").textContent=value;
    box.querySelector("i").style.width=percent+"%";
    box.querySelector("small").textContent=detail;
  }
  function traces(tasks){
    const group=$("#lab-traces");
    group.hidden=view!=="inside";
    if(group.hidden)return;
    const rows=model.history.slice(-3);
    const lanes=Math.max(model.cores,...rows.map(arr=>arr.length));
    group.innerHTML=`<h4>${paused?t("Próxima distribuição","Next assignments"):t("Dentro do processador","Inside the processor")}</h4>
      ${Array.from({length:model.cores},(_,i)=>{
        const id=tasks[i];
        return `<div class="lx-lane" style="--job:${colors[id]||"#9aa4b7"}">
          <span>${t("Núcleo","Core")} ${i+1}</span><div>${id==null?"":`<i>${names[id]}</i>`}</div><b>${id==null?t("Livre","Idle"):"CPU"}</b></div>`;
      }).join("")}
      ${rows.length?`<h4>${t("Últimos intervalos","Recent intervals")}</h4>${tape(rows,lanes)}`:""}`;
  }
  function update(){
    const tasks=active();
    const rest=model.queue.slice(tasks.length);
    const usage=Math.round(100*tasks.length/model.cores);
    const free=ram()-3;
    root.dataset.paused=paused;
    root.dataset.done=done();
    const goal=$(".lab-goal");
    goal.dataset.won=reached;
    const message=reached?t("✓ Missão cumprida! As três resoluções avançaram juntas.","✓ Mission complete! All three resolutions advanced together."):
      t("Faça as três conversões avançarem ao mesmo tempo. O que você mudaria neste servidor?","Make all three conversions progress at once. What would you change on this server?");
    if(goal.textContent!==message)goal.textContent=message;
    button("pause").hidden=done();
    button("pause").innerHTML=paused?icon("play")+t("Continuar","Continue"):icon("pause")+t("Pausar","Pause");
    button("batch").hidden=!done();
    button("batch").classList.add("primary");
    button("inside").innerHTML=icon("find")+(view==="inside"?t("Voltar ao servidor","Back to server"):t("Por baixo dos panos","Under the hood"));
    button("speak").classList.toggle("primary",!done());
    meter("cpu",usage+"%",usage,`${tasks.length} / ${cores(model.cores)} ${t("em uso","in use")}`);
    meter("ram",`3 / ${ram()} GB`,300/ram(),`${free} GB ${t(free===1?"livre":"livres","free")} · ${t("máx.","max.")} 12 GB`);
    root.querySelectorAll(".lab-job").forEach((row,i)=>{
      const n=tasks.indexOf(i);
      row.dataset.active=n!==-1;
      row.querySelector("span").textContent=model.progress[i]===100?t("Concluída","Complete"):
        n===-1?t("Na fila","Queued"):t("Núcleo ","Core ")+(n+1);
      row.querySelector("b").textContent=model.progress[i]+"%";
      row.querySelector("i").style.width=model.progress[i]+"%";
    });
    $(".lab-queue").textContent=(paused?t("Prévia · ","Preview · "):"")+tasks.length+t(" em execução · "," running · ")+
      (rest.length?t("Fila","Queue")+" ("+rest.length+")  "+rest.map(j=>names[j]).join(" / "):t("Fila vazia","Empty queue"));
    $(".lab-info").textContent=done()?t("Lote concluído. Experimente outro lote com estas peças.","Batch complete. Try another batch with these parts."):
      tasks.length===3?t("Cada resolução tem um núcleo. A CPU pode estar em 100% sem fila.","Each resolution has a core. CPU usage can reach 100% without a queue."):
      ram()>4&&rest.length?t("Já havia RAM livre. As conversões na fila aguardam a CPU.","There was already free RAM. Queued conversions are waiting for CPU time."):
      rest.length?t("Observe quais resoluções avançam a cada intervalo.","Watch which resolutions progress in each interval."):
      t("Todas as tarefas restantes têm um núcleo disponível.","Each remaining task has an available core.");
    traces(tasks);
    paint();
  }

  function paint(){
    if(reduced.matches)return;
    const phase=elapsed/duration;
    root.querySelectorAll(".lx-lane i").forEach((node,i)=>{
      const returns=model.progress[active()[i]]<90;
      const x=Math.min(1,phase*3,returns?(1-phase)*4:1);
      node.style.left=`calc(${100*x}% - ${x*52}px)`;
    });
  }
  function animate(now){
    if(!model||paused||done()||!visible()||document.hidden)return;
    elapsed+=Math.max(0,now-last);
    last=now;
    if(elapsed>=duration){
      elapsed%=duration;
      if(active().length===3)reached=true;
      engine.tick(model);
      const shiftFocus=done()&&document.activeElement===button("pause");
      update();
      if(shiftFocus)button("batch").focus();
      window.effects.sound(done()?"finish":"click");
    } else paint();
    if(!done())frame=requestAnimationFrame(animate);
  }
  function clock(){
    cancelAnimationFrame(frame);
    window.effects.silence();
    last=performance.now();
    if(!paused&&visible()&&!done()&&!document.hidden)frame=requestAnimationFrame(animate);
  }
  function render(){
    drag?.destroy();
    root.dataset.view=view;
    if(visible()){
      root.innerHTML=main();
      hardware();
      update();
      feedback();
      drag=window.labDrag.bind(root,{inspect,commit,feedback,t});
    } else {
      drag=null;
      root.innerHTML=overlay(view,model,ram());
      $("h2").id="d2-title";
    }
  }
  function show(next,focus){
    view=next;
    render();
    clock();
    window.scrollTo(0,focus?scroll:0);
    (focus?button(focus):$("h2")).focus({preventScroll:true});
  }
  function start(onExit){
    home=onExit;
    root.hidden=false;
    model=engine.create();
    elapsed=0;
    reached=paused=false;
    show("server");
  }
  function stop(){
    cancelAnimationFrame(frame);
    drag?.destroy();
    window.effects.silence();
    model=drag=home=null;
    root.hidden=true;
    root.replaceChildren();
  }
  root.addEventListener("click",event=>{
    const el=event.target.closest("button");
    if(!el||el.disabled)return;
    if(el.dataset.remove!=null){
      drag.cancel();
      const key="r"+el.dataset.remove;
      commit(key,"bench");
      slot(key).focus({preventScroll:true});
      return;
    }
    const action=el.dataset.lab;
    if(!action)return;
    drag?.cancel();
    switch(action){
      case "home":return home();
      case "reset":return start(home);
      case "pause":
        paused=!paused;
        update();
        clock();
        break;
      case "batch":{
        const next=engine.create(model.cores);
        next.slots=model.slots.slice();
        model=next;
        elapsed=0;
        reached=paused=false;
        feedback();
        update();
        clock();
        button("pause").focus();
        break;
      }
      case "inside":
        view=view==="inside"?"server":"inside";
        root.dataset.view=view;
        feedback();
        update();
        if(!reduced.matches)$(".lab-monitor").animate([{scale:".965",opacity:.6},{scale:"1",opacity:1}],{duration:270});
        if(view==="inside"&&$("#lab-traces").getBoundingClientRect().bottom>innerHeight)$("#lab-traces").scrollIntoView({block:"nearest"});
        break;
      case "compare":case "speak":
        previousView=view;
        sourceAction=action;
        scroll=window.scrollY;
        show(action);
        break;
      case "check":show("check");break;
      case "again":show("speak");break;
      case "back":show(previousView,sourceAction);break;
    }
  });
  document.addEventListener("visibilitychange",()=>{
    if(!model)return;
    drag?.cancel();
    clock();
  });
  document.getElementById("language").addEventListener("change",()=>{
    if(model)render();
  });
  window.lab={start,stop};
})();
