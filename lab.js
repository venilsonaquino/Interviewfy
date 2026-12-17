(()=>{
  "use strict";
  const root=document.getElementById("lab");
  const $=s=>root.querySelector(s);
  const button=key=>$(`[data-lab="${key}"]`);
  const {t,main,overlay,tape,names,colors,piece,cores,icon}=window.labView;
  const engine=window.labEngine;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const duration=1500;
  let started, repeat, samples, sampleIndex;
  const running=()=>started&&!paused&&!done();
  const cycling=()=>repeat&&done();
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
    const bank=Number(target[1]), old=model.slots[bank], total=ram()-old+value;
    if(old===value)return reject(t("Já há um módulo desse tamanho.","This slot already has that size."));
    if(total>12)return reject(t("Este módulo ultrapassa o limite de 12 GB.","This module exceeds the 12 GB limit."));
    const swap=old?`B${bank+1} · ${old} → ${value} GB · `:"";
    return {ok:true,text:`${swap}RAM ${ram()} → ${total} GB`};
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

  function meter(id,value,percent,detail,index){
    const box=$("#lab-"+id);
    box.dataset.high=percent>=90;
    box.querySelector("strong").textContent=value;
    box.querySelector("i").style.width=percent+"%";
    box.querySelector("small").textContent=detail;
    const points=samples.map((s,i)=>`${200-5*(samples.length-i-1)},${34-s[index]*.32}`).join(" ");
    box.querySelector("polyline").setAttribute("points",points);
    box.querySelector("polygon").setAttribute("points",`0,36 ${points} 200,36`);
  }
  // Three samples per interval. Buffer use depends on the work, not installed capacity.
  function monitor(){
    const idle=!started||done(), n=idle?0:active().length;
    const step=Math.floor(elapsed/500);
    // A video segment spans several scheduler slices. Hold peaks long enough to inspect.
    const index=(model.history.length*3+step)%15;
    const phase=idle?0:index===0||index===8?1:index===7||index>=13?3:2;
    const demand=[38,100,96,94,100,98,91,64,42,95,100,93,98,72,57];
    const cpu=Math.round(demand[index]*n/model.cores);
    const used=[1,2.4,3.6,2.8][phase], percent=100*used/ram();
    const fmt=x=>String(+x.toFixed(1)).replace(".",t(",","."));
    const sample=[cpu,percent];
    if(sampleIndex!==step){
      samples.shift();
      samples.push(sample);
      sampleIndex=step;
    }else samples[samples.length-1]=sample;
    root.dataset.running=running();
    root.dataset.load=cpu>=90?"high":cpu>=50?"medium":"low";
    // Adjust speed without jumping to a different angle at each phase boundary.
    const fan=$(".lab-fan g").getAnimations()[0];
    if(fan)fan.updatePlaybackRate(1+cpu/40);
    $(".lab-phase").textContent=!started?t("Pronto","Ready"):paused?t("Pausa","Paused"):
      [t("Concluído","Done"),t("Leitura","Reading"),t("Conversão","Encoding"),t("Gravação","Writing")][phase];
    meter("cpu",cpu+"%",cpu,`${n} / ${cores(model.cores)} ${t("em uso","in use")}`,0);
    meter("ram",`${fmt(used)} / ${ram()} GB`,percent,`${fmt(ram()-used)} GB ${t("livres","free")}`,1);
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
    const tasks=started?active():[];
    const rest=model.queue.slice(tasks.length);
    root.dataset.paused=paused;
    root.dataset.done=done();
    const goal=$(".lab-goal");
    goal.dataset.won=reached;
    const message=reached?t("✓ Missão cumprida! As três resoluções avançaram juntas.","✓ Mission complete! All three resolutions advanced together."):
      t("Faça as três conversões avançarem ao mesmo tempo. O que você mudaria neste servidor?","Make all three conversions progress at once. What would you change on this server?");
    if(goal.textContent!==message)goal.textContent=message;
    $("#lab-repeat").checked=repeat;
    button("pause").hidden=done()&&!repeat;
    button("pause").classList.toggle("primary",!started||paused);
    button("pause").innerHTML=!started?icon("play")+t("Iniciar","Start"):paused?icon("play")+t("Continuar","Continue"):icon("pause")+t("Pausar","Pause");
    button("batch").hidden=!done()||repeat;
    button("batch").classList.add("primary");
    button("inside").innerHTML=icon("find")+(view==="inside"?t("Voltar ao servidor","Back to server"):t("Por baixo dos panos","Under the hood"));
    button("speak").classList.toggle("primary",running());
    monitor();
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
    $(".lab-info").textContent=!started?t("Monte o servidor e clique em Iniciar. Você pode trocar peças durante a simulação.","Build your server and press Start. Swap parts during the simulation."):
      cycling()?t("Lote concluído. Próximo lote na sequência.","Batch complete. Next batch queued."):
      done()?t("Lote concluído. Experimente outro lote com estas peças.","Batch complete. Try another batch with these parts."):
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
  function newBatch(){
    const next=engine.create(model.cores);
    next.slots=model.slots.slice();
    model=next;
    elapsed=0;
    reached=paused=false;
    started=true;
  }
  function animate(now){
    if(!model||paused||!started||(done()&&!repeat)||!visible()||document.hidden)return;
    elapsed+=Math.max(0,now-last);
    last=now;
    if(elapsed>=duration){
      elapsed%=duration;
      if(cycling())newBatch();
      else{
        if(active().length===3)reached=true;
        engine.tick(model);
      }
      const shiftFocus=done()&&!repeat&&document.activeElement===button("pause");
      update();
      if(shiftFocus)button("batch").focus();
      window.effects.sound(done()?"finish":"click");
    } else {
      if(sampleIndex!==Math.floor(elapsed/500))monitor();
      paint();
    }
    if(!done()||repeat)frame=requestAnimationFrame(animate);
  }
  function clock(){
    cancelAnimationFrame(frame);
    window.effects.silence();
    last=performance.now();
    if(started&&!paused&&visible()&&(!done()||repeat)&&!document.hidden)frame=requestAnimationFrame(animate);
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
    started=repeat=false;
    samples=Array.from({length:41},()=>[0,25]);
    sampleIndex=0;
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
  root.addEventListener("change",event=>{
    if(event.target.id!=="lab-repeat")return;
    repeat=event.target.checked;
    if(done()){
      elapsed=0;
      paused=false;
      update();
      clock();
    }
  });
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
        paused=started&&!paused;
        started=true;
        update();
        clock();
        break;
      case "batch":{
        newBatch();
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
