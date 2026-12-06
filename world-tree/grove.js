(() => {
  "use strict";
  const R=Grove,$=id=>document.getElementById(id);
  const match=$("match"),canvases=[$("you"),$("orrin")];
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const saveKey="world-tree.twin-groves.v1.";
  const keyFor=mode=>saveKey+(mode==="tutorial"?"tutorial.v2":mode);
  let s,busy=false,run=0,animation=null;
  let idleFrame=null,lastFrame=0;
  let groves=null;
  let watchPackets=[],watchStep=0;
  const glyph=k=>'<i class="energy-glyph" style="--emblem:var(--emblem-'+k+')" aria-hidden="true"></i>';
  const cap=key=>key[0].toUpperCase()+key.slice(1);
  const read=mode=>{try{return JSON.parse(localStorage.getItem(keyFor(mode)));}catch{return null;}};
  const save=()=>{try{localStorage.setItem(keyFor(s.mode),JSON.stringify(s));}catch{}};
  const format=stock=>R.energies.filter(k=>stock[k]>0).map(k=>stock[k]+" "+cap(k)).join(" · ");
  const tokens=(stock,bank=null)=>R.energies.filter(k=>stock[k]>0).map(k=>
    '<span class="move-token '+(bank&&bank[k]<stock[k]?"unmet":"")+'" data-packet="'+k+'" style="--energy:'+R.colors[k]+'">'+
    glyph(k)+stock[k]+" "+cap(k)+'</span>').join("");
  const scars={
    blossom:{name:"Returning Blossom",copy:"The next seed needs 1 Light and 1 Wind instead of 2 each."},
    nursery:{name:"Nursery Hollow",copy:"Your tree makes 1 extra Earth on every future pulse."}
  };
  function graftEffect(p,id,bonus,base){
    const grown=R.pulse({...p,grown:p.grown.concat(id)},bonus);
    const extra=Object.fromEntries(R.energies.map(k=>[k,grown.gain[k]-base.gain[k]]));
    if(id==="amber"&&grown.charged)return "Next pulse charges the ring.";
    const added=format(extra);
    return added?"Next pulse also makes "+added+".":"Needs more fresh energy to fire.";
  }
  function placeGroves(){
    const indexes=s.conditions?.sites||[0,1];
    groves=indexes.map((index,i)=>({
      ...R.sites[index],shape:s.conditions?(s.conditions.seed^(i===0?0x15c31a:0xd7a4d7))>>>0:0,
      lineage:s.conditions?.recipe
    }));
    groves.forEach((site,i)=>{
      const panel=canvases[i].closest(".grove");
      panel.style.setProperty("--grove-art",'url("art/'+site.art+'.webp")');
      panel.style.setProperty("--grove-tint",site.tint);
      $(i?"siteOrrin":"siteYou").textContent=site.name;
      canvases[i].setAttribute("aria-label",(i?"Orrin’s tree":"Your tree")+" in "+site.name);
    });
  }
  function home(){
    run++;busy=false;animation=null;match.hidden=true;$("home").hidden=false;
    if(idleFrame!==null){cancelAnimationFrame(idleFrame);idleFrame=null;}
    $("tutorial").textContent=read("tutorial")?.winner===null?"Resume Tutorial Duel":"Play Tutorial Duel";
    const resumable=read("standard")?.winner===null;
    $("standard").textContent=resumable?"Resume Standard Duel":"Standard Duel";
    $("freshStandard").hidden=!resumable;
  }
  function enter(mode,restart=false){
    const old=restart?null:read(mode);
    s=old?.winner===null?old:R.fresh(mode);
    run++;busy=false;watchStep=0;$("home").hidden=true;match.hidden=false;
    $("matchMode").textContent=mode==="tutorial"?"Tutorial Duel":"Standard Duel";
    placeGroves();save();render();startIdle();
    if(s.active===1)orrin(run);
  }
  function draw(){
    if(!s)return;
    const time=reduced.matches?0:performance.now()/1000;
    canvases.forEach((canvas,i)=>drawGrove(canvas,s.trees[i],i===1,animation?.who===i?animation:null,time,groves[i]));
  }
  function startIdle(){
    if(idleFrame!==null||reduced.matches||match.hidden)return;
    function frame(now){
      if(match.hidden||reduced.matches){idleFrame=null;return;}
      if(!animation&&now-lastFrame>=45){lastFrame=now;draw();}
      idleFrame=requestAnimationFrame(frame);
    }
    idleFrame=requestAnimationFrame(frame);
  }
  function describePacket(packet){
    if(packet.amount===0)return "Amber Ring is charging for the next pulse.";
    const name=graftName(packet.to);
    return name+(name==="Roots"?" make ":" makes ")+packet.amount+" "+cap(packet.energy)+(packet.favored?" with the grove bonus.":".");
  }
  function graftName(id){
    return id==="root"&&!s.trees[0].grown.includes("root")?"Roots":R.grafts[id].name;
  }
  function packetInputs(packet){
    const sources=[packet.from].flat().filter(Boolean);
    return sources.map(id=>id===packet.to?"This graft":graftName(id)).join(" + ");
  }
  function focusWatch(index,following=false){
    const packet=watchPackets[index];
    if(!packet)return;
    if(!following)watchStep=index;
    $("flow").querySelectorAll(".flow-node").forEach((el,i)=>el.setAttribute("aria-pressed",i===index));
    const inputs=packetInputs(packet);
    const name=graftName(packet.to);
    const trigger=packet.amount===0?inputs+" supplies Space to charge the ring.":
      inputs?"Receives energy from "+inputs+".":packet.to==="amber"?"Releases the charge stored on an earlier pulse.":"Your roots wake first when you pulse.";
    const reason=name==="Roots"?"Earth pays for grafts and helps grow the Rootseed.":GroveGrowth.reasons[packet.to];
    $("watchDetail").innerHTML='<section class="watch-detail-inner" style="--energy:'+R.colors[packet.energy]+'">'+glyph(packet.energy)+
      '<div><strong>'+name+'</strong><p>'+trigger+' '+describePacket(packet)+'</p><p class="flow-purpose">'+reason+'</p></div></section>';
    $("watchMessage").textContent=following?"Step "+(index+1)+" of "+watchPackets.length+" · "+describePacket(packet):
      "Select a stage to see what feeds it and why it matters.";
  }
  function renderWatch(preview,live,won){
    const flow=$("flow");
    watchPackets=live||preview.packets;
    flow.classList.toggle("running",Boolean(live));
    $("watchState").textContent=live?"Energy flowing":animation?.who===1?"Orrin’s turn":won?"Duel complete":"Next pulse";
    $("watchHarvest").innerHTML='<span>Pulse total</span>'+tokens(live?animation.gain:preview.gain);
    flow.innerHTML=watchPackets.map((packet,index)=>{
      const name=packet.amount===0?"Amber Ring charges":graftName(packet.to);
      const from=packetInputs(packet);
      return '<button type="button" class="flow-node" data-step="'+index+'" data-node="'+packet.to+'" data-amount="'+packet.amount+'" style="--energy:'+R.colors[packet.energy]+'">'+
        '<span class="flow-glyph">'+glyph(packet.energy)+'</span><span class="flow-title">'+name+'</span>'+
        '<small>'+(packet.amount===0?"Time on the next pulse":"+"+packet.amount+" "+cap(packet.energy))+'</small>'+
        (from?'<span class="flow-input">From '+from+'</span>':"")+
        (packet.favored?'<span class="flow-bonus">Grove bonus +1</span>':"")+'</button>';
    }).join("");
    focusWatch(live?0:Math.min(watchStep,watchPackets.length-1),Boolean(live));
  }
  function button(id,name,copy,cls="",amounts=null,effect="",reason=""){
    const disabled=busy||s.active===1||!R.legal(s,id);
    const energy=R.grafts[id]?.energy||(id==="pulse"||id==="nursery"?"earth":id==="blossom"?"light":null);
    const mark=id==="pulse"?'<i class="pulse-talisman" aria-hidden="true"></i>':
      R.grafts[id]?'<i class="graft-art" style="--portrait:var(--graft-'+id+')" aria-hidden="true"></i>':
      energy?glyph(energy):'<i class="seed-button-icon" aria-hidden="true"></i>';
    const style=energy?' style="--energy:'+R.colors[energy]+'"':"";
    const priced=amounts?'<span class="move-tokens">'+tokens(amounts,id==="pulse"?null:s.trees[0].bank)+'</span>':"";
    const pulseTrack=id==="pulse"?'<span class="pulse-track" aria-hidden="true"></span>':"";
    return '<button type="button" data-move="'+id+'" class="'+cls+'"'+style+' '+(disabled?"disabled":"")+'><span class="action-icon">'+mark+'</span><span class="action-label"><b>'+name+'</b>'+(copy?'<small>'+copy+'</small>':"")+
      (reason?'<small class="growth-why"><b>Why grow it</b> '+reason+'</small>':"")+priced+
      (effect?'<span class="graft-effect">'+effect+'</span>':"")+'</span>'+pulseTrack+'</button>';
  }
  function renderAdvice(preview,won,awaitingReply,choosingScar,group){
    const guide=$("moveGuide");
    guide.hidden=s.mode!=="tutorial"||won||awaitingReply;
    if(guide.hidden){guide.replaceChildren();return;}
    if(busy||s.active===1){
      guide.innerHTML='<strong>Planning your next turn</strong><p>See the suggestion when play comes back to you.</p>';
      return;
    }
    const {move,title,why}=GroveAdvice.get(s,preview);
    guide.innerHTML=(move?'<small class="move-kicker">Suggested move</small>':"")+'<strong>'+title+'</strong><p id="moveReason">'+why+'</p>';
    const button=move&&group.querySelector('[data-move="'+move+'"]');
    if(button&&!button.disabled){
      button.classList.add("recommended");
      button.setAttribute("aria-describedby","moveReason");
      if(!choosingScar)group.prepend(button);
    }
  }
  function endNote(p,cost){
    if(s.winner==="draw")return "Both keepers completed their Worldseed in round "+s.round+".";
    if(s.winner===1&&p.seeds===2){
      const shortage=format(Object.fromEntries(Object.entries(cost).map(([k,n])=>[k,n-p.bank[k]])));
      if(!shortage&&s.filledRecipeOnLastPulse)return "Your final Pulse filled the recipe. Growing the Worldseed takes a separate turn.";
      return shortage?"You were "+shortage+" short of the Worldseed.":"You had the energy at the end. Orrin already scored his Worldseed.";
    }
    return "Your tree grew "+p.seeds+" of 3 seeds.";
  }
  function render(){
    if(match.hidden)return;
    const p=s.trees[0],seed=R.seeds[p.seeds],cost=R.recipe(p,s),omen=R.omen(s),preview=R.pulse(p,omen);
    const choosingScar=p.seeds===1&&!p.scar,won=s.winner!==null;
    const awaitingReply=s.finalReply&&s.first===0;
    const live=animation?.who===0&&animation.packets;
    $("status").textContent=won?"Duel complete":live?"Your tree is pulsing":s.finalReply?
      (awaitingReply?"Orrin’s final reply":busy?"Orrin grew his Worldseed":"Your turn · Final reply"):
      (s.active===1||animation?.who===1)?"Orrin’s turn":busy?"Your tree is growing":"Round "+s.round+" · Your turn";
    for(const [i,id] of ["scoreYou","scoreOrrin"].entries()){
      const n=s.trees[i].seeds;
      $(id).innerHTML='<span class="seed-icons" aria-hidden="true">'+'<i class="ripe"></i>'.repeat(n)+"<i></i>".repeat(3-n)+'</span><span>'+n+' / 3 seeds</span>';
    }
    $("bank").innerHTML=R.energies.map(k=>{
      const total=p.bank[k]-(live?animation.gain[k]:0);
      const income=(live?animation.gain:preview.gain)[k];
      return '<button type="button" class="vial" data-energy="'+k+'" aria-haspopup="dialog" style="--t:'+R.colors[k]+'">'+glyph(k)+
        '<span class="vial-art" aria-hidden="true"></span>'+
        '<span class="energy-aura" aria-hidden="true"></span><span class="vial-caption"><span>'+cap(k)+'</span><b class="counter '+(total?"":"empty")+'">'+total+'</b></span>'+
        (income?'<span class="vial-income" aria-label="'+income+' on pulse">+'+income+'</span>':"")+'<span class="energy-added" aria-hidden="true"></span></button>';
    }).join("");
    renderWatch(preview,live,won);
    const stages='<ol class="seed-journey" aria-label="Seed progress">'+R.seeds.map((stage,i)=>
      '<li class="'+(i<p.seeds?"grown":i===p.seeds?"current":"later")+'"'+(i===p.seeds?' aria-current="step"':"")+'><i aria-hidden="true"></i>'+stage.name+'</li>').join("")+'</ol>';
    const lineage=s.conditions?R.recipes[s.conditions.recipe].name:null;
    const seedName=p.seeds===2&&lineage?lineage+" Worldseed":seed?.name;
    const finalRecipe=s.conditions&&p.seeds<2?'<details class="final-recipe"><summary>'+lineage+' Worldseed</summary><p>'+format(R.recipes[s.conditions.recipe].cost)+'</p></details>':"";
    const milestone=p.seeds===2&&!s.equalTurns?"Your third seed wins the duel.":GroveGrowth.milestones[p.seeds];
    const whySeed=p.seeds===1&&s.conditions?milestone+" The Skyseed also reveals the last two wild grafts.":milestone;
    const reply=$("finalReply");
    reply.hidden=!s.finalReply;
    if(s.finalReply)reply.textContent=awaitingReply?
      "You grew your third seed. Orrin has one final turn.":
      p.seeds===2&&R.legal(s,"seed")?"Orrin grew his third seed. Grow your Worldseed this turn to tie.":
      "Orrin grew his third seed. You have one final turn.";
    $("goal").innerHTML=won?stages+'<h2>'+(s.winner==="draw"?"Draw · 3 seeds each":s.winner===0?"You grew the Worldseed":"Orrin grew the Worldseed")+
      '</h2><p>'+endNote(p,cost)+'</p>':
      awaitingReply?stages+'<h2>Your Worldseed is grown</h2>':
      stages+'<h2>Next seed · '+seedName+'</h2><div class="recipe">'+Object.entries(cost).map(([k,n])=>'<span class="chip '+(p.bank[k]<n?"short":"")+'" style="--energy:'+R.colors[k]+'">'+glyph(k)+cap(k)+' '+p.bank[k]+' / '+n+'</span>').join("")+'</div><p>'+whySeed+'</p>'+finalRecipe;
    const forecast=$("forecast");
    forecast.hidden=!omen||won||awaitingReply;
    if(!forecast.hidden){
      const next=R.omen(s,s.round+1),benefits=preview.packets.some(packet=>packet.favored);
      forecast.innerHTML='<div><strong>Grove bonus</strong><span style="--energy:'+R.colors[omen]+'">'+glyph(omen)+cap(omen)+'</span></div>'+
        '<p>Both trees make 1 extra '+cap(omen)+' if they produce it. '+(benefits?"Your pulse qualifies. ":"")+'Next round <b style="color:'+R.colors[next]+'">'+cap(next)+'</b>.</p>';
    }
    const group=$("actions");
    if(won)group.innerHTML=s.mode==="tutorial"?
      '<button id="nextDuel" class="gold">'+(read("standard")?.winner===null?"Resume Standard Duel":"Play Standard Duel")+'</button><button id="replayTutorial">Replay Tutorial Duel</button>':
      '<button id="nextDuel" class="gold">Play again</button>';
    else if(awaitingReply)group.replaceChildren();
    else if(choosingScar){
      const description=s.conditions?{
        blossom:"Skyseed will cost 2 Light and 2 Wind. Pick this to fill the recipe sooner. You still get your turn.",
        nursery:"Every later pulse earns 1 extra Earth. Pick this to help pay for grafts such as Star Gate. You still get your turn."
      }:null;
      group.innerHTML='<section class="grow-bed"><h3>Choose what grows from the scar</h3>'+Object.entries(scars).map(([id,info])=>
        button(id,info.name,description?.[id]||info.copy,"grow")).join("")+'</section>';
    }
    else{
      const snapshot={...s,active:0};
      const canHarvest=R.legal(snapshot,"seed");
      const available=R.offers(p,s,0),nextOmen=R.omen(s,s.round+1),following=R.pulse(p,nextOmen);
      const graftButton=(id,style="grow")=>{
        const report=GroveAdvice.graftCard(s,id);
        const effect=[graftEffect(p,id,nextOmen,following),report.tradeoff].filter(Boolean).join(" ");
        const graft=R.grafts[id];
        return button(id,(R.wildIds.includes(id)?"Claim ":"Grow ")+graft.name,graft.copy,style,graft.cost,effect,report.why);
      };
      const wild=s.conditions?.wild.filter(id=>R.grafts[id].stage<=p.seeds)||[];
      const planted=animation?.who===0?animation.id:null;
      const graft=R.grafts[planted];
      const growth=graft?'<div class="graft-bloom" style="--energy:'+R.colors[graft.energy]+'"><i class="graft-art" style="--portrait:var(--graft-'+planted+')" aria-hidden="true"></i><span><b>'+graft.name+'</b><small>Taking root…</small></span></div>':"";
      const pulseCopy=live?"Energy is entering your reserve.":GroveAdvice.pulseCard(s,preview);
      group.innerHTML=button("pulse",live?"Pulse flowing":"Pulse tree",pulseCopy,live?"gold pulse-running":"gold",live?animation.gain:preview.gain)+
        '<section class="grow-bed"><h3>Grow</h3><p class="grow-note">'+GroveAdvice.growNote(s,preview,canHarvest)+'</p>'+growth+
        button("seed","Grow "+seed.name,GroveAdvice.seedCard(s),canHarvest?"grow":"",cost)+
        (available.length?'<p class="graft-heading">Grafts improve future pulses</p>':"")+
        available.filter(id=>!R.wildIds.includes(id)).map(id=>graftButton(id)).join("")+
        (wild.length?'<details class="wild-market" '+(available.some(id=>wild.includes(id))?"open":"")+'><summary>Wild grafts · one of each</summary>'+
          wild.map(id=>available.includes(id)?graftButton(id,"grow wild"):p.grown.includes(id)?"":'<div class="wild-status">'+R.grafts[id].name+
            ' <small>'+(s.trees[1].grown.includes(id)?"Orrin claimed it":"Needs a compatible canopy graft")+'</small></div>').join("")+'</details>':"")+
        '</section>';
    }
    renderAdvice(preview,won,awaitingReply,choosingScar,group);
    $("lastMove").textContent=s.log.at(-1)||"";
    $("nextDuel")?.addEventListener("click",()=>enter("standard"));
    $("replayTutorial")?.addEventListener("click",()=>enter("tutorial",true));
    draw();
  }
  function animate(result,token){
    const start=performance.now(),len=reduced.matches?70:result.packets?Math.max(500,result.packets.length*240):680;
    return new Promise(done=>{
      let lastStep=-1;
      const pulseButton=result.who===0&&result.packets?document.querySelector(".pulse-running"):null;
      const balances=result.who===0&&result.packets?
        Object.fromEntries(R.energies.map(k=>[k,s.trees[0].bank[k]-result.gain[k]])):null;
      function frame(now){
        if(token!==run){done();return;}
        animation={...result,u:Math.min(1,(now-start)/len)};
        draw();
        if(balances){
          pulseButton?.style.setProperty("--pulse-progress",String(animation.u));
          const step=Math.min(result.packets.length-1,Math.floor(animation.u*result.packets.length));
          if(step!==lastStep){
            const packet=result.packets[step];
            for(let i=lastStep+1;i<=step;i++){
              const landed=result.packets[i];
              balances[landed.energy]+=landed.amount;
            }
            lastStep=step;
            document.querySelectorAll(".flow-node").forEach((el,i)=>{el.classList.toggle("lit",i===step);el.classList.toggle("finished",i<step);});
            pulseButton?.querySelectorAll("[data-packet]").forEach(el=>{
              el.classList.toggle("arriving",packet.amount>0&&el.dataset.packet===packet.energy);
              el.classList.toggle("landed",balances[el.dataset.packet]>s.trees[0].bank[el.dataset.packet]-result.gain[el.dataset.packet]);
            });
            document.querySelectorAll(".stock .vial").forEach(el=>{
              const active=packet.amount>0&&el.dataset.energy===packet.energy;
              el.classList.toggle("receiving",active);
              const counter=el.querySelector(".counter"),value=balances[el.dataset.energy];
              counter.textContent=value;counter.classList.toggle("empty",value===0);
              if(active)el.querySelector(".energy-added").textContent="+"+packet.amount;
            });
            focusWatch(step,true);
            $("watchHarvest").querySelectorAll("[data-packet]").forEach(el=>el.classList.toggle("arriving",packet.amount>0&&el.dataset.packet===packet.energy));
          }
        }
        if(animation.u<1)requestAnimationFrame(frame);
        else{animation=null;done();}
      }
      requestAnimationFrame(frame);
    });
  }
  async function move(id,token){
    const before=s.trees[s.active];
    const count=before.grown.length+before.seeds;
    const playerReply=s.finalReply&&s.active===0;
    const result=R.apply(s,id);
    if(!result)return;
    if(playerReply&&id==="pulse"&&s.winner===1)s.filledRecipeOnLastPulse=true;
    const who=result.who?"Orrin":"You";
    const msg=id==="pulse"?who+" gathered "+format(result.gain)+".":id==="seed"?who+" grew the "+R.seeds[result.seed].name+".":who+" grew "+(R.grafts[id]||scars[id]).name+".";
    s.log.push(msg);if(s.log.length>12)s.log.shift();
    animation={...result,count,u:0};
    save();render();await animate({...result,count},token);
  }
  async function orrin(token){
    busy=true;
    while(token===run&&s.active===1&&s.winner===null)await move(R.suggest(s,s.opponentPath),token);
    if(token===run){busy=false;render();}
  }
  $("actions").addEventListener("click",async e=>{
    const id=e.target.closest("[data-move]")?.dataset.move;
    if(!id||busy||s.active!==0||!R.legal(s,id))return;
    const token=run;
    busy=true;await move(id,token);
    if(token!==run)return;
    await orrin(token);
  });
  $("menu").onclick=home;
  $("tutorial").onclick=()=>enter("tutorial");
  $("standard").onclick=()=>enter("standard");
  $("help").onclick=$("energyGuide").onclick=()=>GroveGuide.guide();
  $("graftCatalog").onclick=()=>GroveGuide.catalog(s);
  $("bank").addEventListener("click",e=>{
    const energy=e.target.closest("[data-energy]")?.dataset.energy;
    if(energy)GroveGuide.guide(energy);
  });
  $("flow").addEventListener("click",e=>{
    const step=e.target.closest("[data-step]");
    if(step)focusWatch(Number(step.dataset.step));
  });
  $("freshStandard").onclick=()=>{$("restart").returnValue="cancel";$("restart").showModal();};
  $("restart").addEventListener("close",()=>{if($("restart").returnValue==="confirm")enter("standard",true);});
  const observer=new ResizeObserver(draw);canvases.forEach(c=>observer.observe(c));
  reduced.addEventListener("change",()=>{draw();startIdle();});
  window.addEventListener("grove-art-ready",draw);
  home();
  const launch=new URLSearchParams(location.search);
  if(launch.get("tutorial")==="1"||launch.get("walkthrough")==="1")enter("tutorial");
})();
