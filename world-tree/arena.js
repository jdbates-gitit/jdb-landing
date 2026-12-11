(() => {
  "use strict";
  const R=ArenaRules,$=id=>document.getElementById(id),canvas=$("tree"),rivalCanvas=$("rivalTree");
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const storage="world-tree.living-grove.v1.";
  const gameModes={tutorial:"Tutorial Duel",standard:"Standard Duel",draft:"Draft Duel",workshop:"Grove Workshop",challenge:"Grove Challenge"};
  const cap=key=>key[0].toUpperCase()+key.slice(1);
  const name=move=>move.type==="graft"||move.type==="draft"?R.grafts[move.id].name:move.type==="scar"?R.scars[move.id].name:
    move.type==="gift"?R.gifts[move.id].name:"Pulse";
  const energyWords={
    earth:"Pays for roots and grafts. A rich root network feeds Soul and Heartwood.",
    soul:"Feeds root combos, Breezebloom’s Wind, and Moon Loom’s Space.",
    light:"Feeds canopy grafts and helps make Space alongside Wind.",
    wind:"Feeds canopy grafts and helps make Space or Time alongside Light.",
    space:"Feeds Starfall and Aurora. Amber Ring makes Time from Space, and Falling Stars makes Light and Wind.",
    time:"Feeds Heartwood and Solstice. Chronicle Bloom can turn Time into more Time and Space."
  };
  const regionIntro={
    roots:"Expand your Earth and Soul income. These energies feed the whole tree.",
    west:"The west bough uses fresh energy it makes plus what comes from your roots.",
    east:"The east bough uses fresh energy it makes plus what comes from your roots.",
    bridge:"Choose one bridge. It connects both boughs immediately. Its own bonus needs the fresh energy on the card.",
    crown:"Skyseed opens the crown. Year Rings makes Time from Earth, and Star Gate makes Space from Light and Wind.",
    seeds:"Choose a recipe that matches the tree you’re growing.",
    worlds:"Plant with saved energy. Then feed the seed twice with fresh energy made during a Pulse."
  };
  const worldRoutes={
    heart:"Earth and Soul can power Time from rich roots. Space and a mixed canopy are other ways to make Time.",
    star:"Light and Wind on the same bough can open Space. Linking the boughs lets the crown draw on both.",
    storm:"A Wind-heavy canopy can turn Wind and Light into Time. Time from the roots can feed the same seed.",
    aurora:"Soul and Light together can open Space. Soul from the roots or a bright bough both count toward feeding."
  };
  const energyRoutes={
    space:"For Star Gate, make 2 Light and 2 Wind on one bough or connect the boughs with a bridge. For a Soul and Light tree, try Moon Loom.",
    time:"After Skyseed, grow Year Rings for 4 saved Earth. It needs 3 fresh Earth each Pulse. Nursery Hollow supplies all 3. Returning Blossom trees can grow Stonewell Root to get there."
  };
  const milestones=["Rootseed","Skyseed","Worldseed","Canopyseed","Elder Seed","Groveseed","Eternal Seed","Daughterseed","Forestseed"];
  const seedNotes=["Ripens immediately and opens the bridge and more graft slots.","Ripens immediately and opens the crown, where you can build a Worldseed’s feeding engine.",
    "Plant it, then feed it with two qualifying Pulses.","Adds growing room and opens the three Elder grafts.",
    "Opens Groveseed recipes.","Adds room and unlocks area upgrades.","Opens space for grafts and the six Daughterseeds.","Adds a permanent source of fresh energy at the roots.","Completes your nine-seed tree."];
  const seedNote=stage=>stage===6&&R.seedTarget(s)===7?"Your seventh seed finishes the duel.":stage===4&&R.seedTarget(s)===5?"Your fifth seed finishes the duel.":seedNotes[stage];
  const seedTray=tree=>tree.seeds===2?"worlds":"seeds";
  const tile=key=>'art/energy-'+key+'.webp';
  const energyStyle=key=>'style="--energy:'+R.colors[key]+';--emblem:var(--emblem-'+key+')"';
  const energyText=stock=>R.energies.filter(key=>stock[key]>0).map(key=>stock[key]+" "+cap(key)).join(" · ");
  const tokens=stock=>R.energies.filter(key=>stock[key]>0).map(key=>'<span class="energy-word" '+energyStyle(key)+'>'+stock[key]+" "+cap(key)+'</span>').join(" · ");
  const outputBadges=makes=>'<small class="energy-output"><span>Makes</span>'+
    R.energies.filter(key=>makes[key]>0).map(key=>'<span class="energy-word" '+energyStyle(key)+'>'+cap(key)+'</span>').join("")+'</small>';
  const energyLink=key=>'<button type="button" data-find-energy="'+key+'">'+cap(key)+' sources</button>';
  function inputGapText(item){
    if(!Object.keys(item.missing).length)return "Its inputs arrive too late in the Pulse.";
    return "Needs "+energyText(item.missing)+" more in reach this Pulse. It can draw from "+
      item.areas.map(area=>R.regions[area].name).join(" + ")+"."+(item.split?" The other bough has the missing energy. A bridge can share it.":"");
  }
  const diff=(after,before)=>Object.fromEntries(R.energies.map(key=>[key,after[key]-before[key]]));
  const shortage=(stock,need)=>Object.fromEntries(Object.entries(need).map(([key,value])=>[key,value-stock[key]]));
  const wait=delay=>new Promise(resolve=>setTimeout(resolve,delay));
  const read=mode=>{try{return JSON.parse(localStorage.getItem(storage+mode));}catch{return null;}};
  function save(){
    try{
      const key=storage+s.mode;
      if(hasPersisted&&localStorage.getItem(key)===null)return false;
      localStorage.setItem(key,JSON.stringify(s));
      hasPersisted=true;
    }catch{}
    return true;
  }
  let s=null,run=0,busy=false,viewer=0,tray=null,selection=null,replacing=null,motion=null,frame=0,latestFrame=0,latestRivalFrame=0;
  let hasPersisted=false,deleteModes=[];
  let recommendation=null,adviceState=null,restartMode="standard",restartLesson=null,engineTarget=null,growArea="roots";
  let pathStage=null,compareOpen=true;
  const edition=()=>s.edition||1;
  const gamePulse=(tree,bonus)=>R.pulseFor(s,tree,bonus);
  const collected=pulse=>pulse.collected||pulse.gain;
  function growthLine(pulse,target){
    const count=pulse.activeGrafts,credit=pulse.harvest?.growth||0;
    return credit?count+" grafts + "+credit+" from fruit · "+R.growthCount(pulse)+" / "+target+" growth":
      count+" / "+target+" grafts firing";
  }
  function fruitGuide(world){
    const recipe=edition()>=12&&R.harvestRecipes[world];
    if(!recipe)return "";
    return recipe.combos.map(combo=>combo.map(graftName).join(" + ")).join(" or ");
  }
  function fruitStatus(tree,pulse){
    const guide=fruitGuide(tree.world?.id),harvest=pulse.harvest;
    if(!guide&&!harvest)return "";
    const soil=(harvest?.freshSources||[]).map(pair=>graftName(pair.from)+" + "+graftName(pair.to)+
      " return "+pair.amount+" fresh Earth after the grafts fire.").join(" ");
    return '<section class="seed-path stage-path"><b>'+(harvest?.name||"Worldseed harvest")+'</b>'+
      (soil?'<p>'+soil+'</p>':"")+
      (harvest?.growth?'<p>'+harvest.sources.map(graftName).join(" + ")+' fire together. Your ripe fruit adds '+
        harvest.reserveEarth+' Earth to your reserve and '+harvest.growth+' toward growth milestones.</p>':
        guide?'<p>Fire '+guide+' on one Pulse with ripe fruit to gain 4 saved Earth and 2 toward growth milestones.</p>':"")+'</section>';
  }
  function soilNote(id){
    if(edition()<12)return "";
    const pair=R.harvestSoil.find(pair=>pair.from===id||pair.to===id);
    return pair?graftName(pair.from)+" and "+graftName(pair.to)+" return "+pair.amount+" Earth to the roots when both fire.":"";
  }
  const cardFor=id=>R.graftCard(id,edition());
  const upgradeTraitText=trait=>"An area upgrade here also makes 1 extra "+cap(trait.energy)+" when it fires.";

  function home(){
    endRehearsal();
    if($("plantDecision").open)$("plantDecision").close();
    run++;s=null;hasPersisted=false;motion=null;busy=false;
    cancelAnimationFrame(frame);frame=0;
    $("arenaHome").hidden=false;$("arenaMatch").hidden=true;$("tray").hidden=true;
    for(const mode of ["tutorial","standard","draft"]){
      const resumable=read(mode)?.winner===null;
      $(mode).textContent=(resumable?"Resume ":"Play ")+cap(mode)+" Duel";
      $("new"+cap(mode)).hidden=!resumable;
    }
    const unfinished=read("challenge")?.winner===null;
    $("challenge").textContent=unfinished?"Resume Challenge":"Grove Challenges";
    $("newChallenge").hidden=!unfinished;
    const savedWorkshop=read("workshop")?.winner===null;
    $("workshop").textContent=savedWorkshop?"Resume Workshop":"Grove Workshop";
    $("newWorkshop").hidden=!savedWorkshop;
  }
  function renderSavedGames(message=""){
    let modes=[];
    try{modes=Object.keys(gameModes).filter(mode=>localStorage.getItem(storage+mode)!==null);}
    catch{message="This browser isn’t allowing access to saved games.";}
    $("saveList").innerHTML=modes.map(mode=>{
      const state=read(mode);
      const status=state?(state.winner===null?"In progress":"Finished"):"Save data found";
      return '<li><div><b>'+gameModes[mode]+'</b><small>'+status+'</small></div>'+
        '<button type="button" data-delete-save="'+mode+'" aria-label="Delete '+gameModes[mode]+' save">Delete</button></li>';
    }).join("");
    $("saveStatus").textContent=message||(!modes.length?"No saved games in this browser.":"");
    $("saveList").hidden=!modes.length;
    $("deleteAllSaves").hidden=!modes.length;
    return modes;
  }
  function confirmSaveDeletion(mode){
    deleteModes=mode?[mode]:renderSavedGames();
    if(!deleteModes.length)return;
    const title=mode?"Delete "+gameModes[mode]+" save?":"Delete all Living Grove saves?";
    $("deleteSaveTitle").textContent=title;
    $("deleteSaveCopy").textContent=mode?"This permanently deletes your "+gameModes[mode]+" progress in this browser.":
      "This permanently deletes these Living Grove saves in this browser. "+deleteModes.map(id=>gameModes[id]).join(", ")+".";
    $("deleteSaveCommit").textContent=mode?"Delete save":"Delete all saves";
    $("deleteSaveConfirm").returnValue="cancel";
    $("deleteSaveConfirm").showModal();
  }
  function enter(mode,restart=false,lessonId=null){
    $("groveDetails").setAttribute("aria-expanded","false");
    $("groveDetails").textContent="Grove details";
    const previous=restart?null:read(mode);
    if(mode==="tutorial"&&previous?.winner!==null&&!lessonId){$("lessonPicker").showModal();return;}
    if(mode==="challenge"&&previous?.winner!==null&&!lessonId){$("challengePicker").showModal();return;}
    if(mode==="workshop"&&previous?.winner!==null&&!lessonId){$("workshopPicker").showModal();return;}
    const lesson=R.tutorialPaths[lessonId];
    s=previous?.winner===null?previous:mode==="challenge"?R.challengeStart(lessonId):mode==="workshop"?
      R.workshopStart(Date.now(),lessonId==="sky"):R.fresh(mode,lesson?582+lesson.grove*13:Date.now(),lessonId);
    if(s===previous){
      if(s.treeForm===undefined){
        try{s.treeForm=localStorage.getItem("world-tree.appearance.form")||"";}catch{s.treeForm="";}
      }
    }else{
      s.treeForm=ArenaNature.randomPlayerForm(s.seed);
    }
    ArenaNature.selectSpecimen(s.treeForm);
    clearFinishedTrack();
    run++;hasPersisted=false;busy=false;motion=null;viewer=0;tray=null;selection=null;replacing=null;adviceState=null;engineTarget=null;growArea="roots";
    $("arenaHome").hidden=true;$("arenaMatch").hidden=false;
    $("modeLabel").textContent="Living Grove · "+cap(mode)+" Duel"+(edition()>=4?"":" · Earlier rules");
    if(R.tutorialPaths[s.lesson])$("modeLabel").textContent="Tutorial · "+(R.tutorialLesson(s)?.name||"Free play");
    if(s.mode==="challenge")$("modeLabel").textContent="Grove Challenge";
    if(R.workshop(s))$("modeLabel").textContent="Grove Workshop";
    $("modeLabel").textContent+=" · "+ArenaNature.formFor(s.seed,false).name;
    save();render();startAmbient();
    if(s.active===1)reply(run);
  }
  function projected(){
    const tree=s.trees[0],before=R.inspectPulse(s,tree,R.omen(s));
    if(viewer!==0||!selection)return {before};
    let preview=null,changed=null;
    if(selection.type==="graft"&&!R.graftStatus(s,0,selection)){
      preview=R.graftEntry(s,selection,0);
      changed=R.afterGrowth(s,tree,selection,0);
    }
    if(selection.type==="specialize"&&!R.specializationStatus(s,0,selection)||
      selection.type==="channel"&&!R.channelStatus(s,0,selection))changed=R.afterEngineChange(tree,selection);
    if(!changed)return {before};
    const nextBonus=R.omen(s,s.round+1);
    return {before,preview,changed,comparison:gamePulse(tree,nextBonus),after:R.inspectPulse(s,changed,nextBonus)};
  }
  function previewMothHelp(move,tree){
    if(s.mode!=="standard"||s.final||s.active!==0||busy||!R.legal(s,move)||R.mothFor(s,0)?.status!=="resting")return "";
    const next={...s,round:s.round+1,trees:[tree,s.trees[1]]};
    for(const route of R.mothRoutes(next)){
      const flight=R.mothFlight(next,route);
      if(!flight.wakes.includes(move.id))continue;
      const receiver=route.target===move.id?"this graft":graftName(route.target)+" and then "+graftName(move.id);
      return "Your Bridge Moth can bring 1 "+cap(route.energy)+" from "+graftName(route.source)+" to wake "+receiver+" on your next Pulse. You choose whether to use its one flight.";
    }
    return "";
  }
  function channelOffer(){
    const tree=s.trees[0],flight=R.mothFor(s,0)?.flight;
    if(!flight||s.active!==0||busy||s.winner!==null||s.final||!R.legal(s,{type:"pulse"}))return null;
    const move={type:"channel",source:flight.source,id:flight.target,energy:flight.energy};
    if(R.channelStatus(s,0,move))return null;
    const bonus=R.omen(s,s.round+1),before=collected(gamePulse(tree,bonus));
    const after=collected(gamePulse(R.afterEngineChange(tree,move),bonus));
    const gain=energyText(diff(after,before)),lost=energyText(diff(before,after));
    const effect=(gain?"Next Pulse adds "+gain:"No extra energy next Pulse")+(lost?". Gives up "+lost:"")+".";
    return {move,effect,price:energyText(R.channelCost)+" · 1 turn"};
  }
  function setScenery(){
    const scene=$("groveScene"),view=ArenaNature.sceneFor(s.seed,viewer===1,s.lesson);
    const rival=ArenaNature.sceneFor(s.seed,true,s.lesson);
    scene.dataset.grove=view.id;
    scene.style.setProperty("--grove-art",'url("art/'+view.art+'")');
    scene.style.setProperty("--grove-anchor",view.anchor+"%");
    rivalCanvas.dataset.grove=rival.id;
    rivalCanvas.style.setProperty("--rival-art",'url("art/'+rival.art+'")');
    rivalCanvas.style.setProperty("--rival-anchor",rival.anchor+"%");
  }
  let keeperForecasts=[],previewForecast=null,mothPerch=null;
  let rehearsal=null,previewTimer=0;
  function endRehearsal(){
    clearTimeout(previewTimer);rehearsal=null;
    $("rehearsal").hidden=true;$("rehearse").setAttribute("aria-expanded","false");
  }
  function showStep(step,auto=false){
    if(!rehearsal)return;
    clearTimeout(previewTimer);
    rehearsal.step=step;rehearsal.start=performance.now();rehearsal.animate=auto;
    const packet=rehearsal.event,tree=s.trees[0];
    const root=packet.packets.filter(p=>p.to==="base").map(p=>p.amount+" "+cap(p.energy)).join(" + ");
    const dormant=packet.dormant[0],active=packet.activeGrafts;
    let fruit="The tree would collect "+energyText(packet.collected)+".";
    if(tree.world&&tree.world.pulses<2){
      const missing=shortage(packet.gain,R.seedCards(s,2)[tree.world.id].feed);
      fruit=energyText(missing)?"Fruit stays at "+tree.world.pulses+"/2. This Pulse is short "+energyText(missing)+".":
        "This would feed your Worldseed ("+(tree.world.pulses+1)+"/2).";
    }else if(tree.seeds===2)fruit+=" Plant a Worldseed to start feeding fruit.";
    else if(tree.seeds<2)fruit+=" Saved energy pays for your "+milestones[tree.seeds]+".";
    else if(tree.seeds===4&&R.elderPulseReady(packet))fruit+=" This qualifies as an Elder feed.";
    else if(tree.seeds===6&&R.grandPulseReady(packet,s))fruit+=" This qualifies as a Grand Pulse.";
    $("previewLine").textContent=[root+" starts at the roots. This preview is free.",
      active+" graft"+(active===1?" fires":"s fire")+"."+ (dormant?" "+R.grafts[dormant.id].name+" rests. "+inputGapText(dormant):active?" Every graft fires.":" Grow a graft to use the root energy."),fruit][step];
    [...$("previewSteps").children].forEach((button,i)=>button.setAttribute("aria-pressed",String(i===step)));
    draw();
    if(auto&&step<2)previewTimer=setTimeout(()=>showStep(step+1,true),1550);
  }
  function draw(now=performance.now(),force=true){
    if($("arenaMatch").hidden||!s)return;
    const u=motion?Math.min(1,(now-motion.start)/motion.duration):0;
    const viewMotion=rehearsal&&viewer===0?{event:rehearsal.event,u:Math.min(.99,
      (rehearsal.step+(rehearsal.animate&&!reduce.matches?Math.min(.98,(now-rehearsal.start)/1550):.55))/3)}:
      motion?.event.who===viewer?{...motion,u}:null;
    const preview=viewer===0&&(selection?.type==="graft"&&!R.graftStatus(s,0,selection)||
      selection?.type==="specialize"&&!R.specializationStatus(s,0,selection)||
      selection?.type==="channel"&&!R.channelStatus(s,0,selection))?selection:null;
    const time=reduce.matches?0:now/1000;
    const inspected=tray==="graftinfo"?selection?.id:null;
    ArenaArt.draw(canvas,s.trees[viewer],s.seed,viewer===1,time,viewMotion,preview,false,s.lesson,
      {edition:edition(),forecast:keeperForecasts[viewer],previewForecast:preview?previewForecast:null,inspectId:inspected,
        step:rehearsal?.step,moth:viewer===0&&mothPerch?{status:"resting",perch:mothPerch}:R.mothFor(s,viewer)});
    canvas.dataset.grafts=s.trees[viewer].grafts.length;
    if(s.mode!=="challenge"&&!R.workshop(s)&&(force||now-latestRivalFrame>=77)){
      latestRivalFrame=now;
      const rivalMotion=motion?.event.who===1?{...motion,u}:null;
      ArenaArt.draw(rivalCanvas,s.trees[1],s.seed,true,time,rivalMotion,null,true,s.lesson,
        {edition:edition(),forecast:keeperForecasts[1],inspectId:viewer===1?inspected:null,moth:R.mothFor(s,1)});
      rivalCanvas.dataset.grafts=s.trees[1].grafts.length;
    }
  }
  function startAmbient(){
    if(frame||reduce.matches||$("arenaMatch").hidden)return;
    const tick=now=>{
      if($("arenaMatch").hidden||reduce.matches){frame=0;return;}
      if(now-latestFrame>=33){latestFrame=now;draw(now,false);}
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
  }
  function spaceRegionMarks(container,width,height,rival){
    // Keep short or twisting crowns from putting two controls on the same branch.
    const occupied=rival.hidden?[]:[{l:rival.offsetLeft,t:rival.offsetTop,r:rival.offsetLeft+rival.offsetWidth,b:rival.offsetTop+rival.offsetHeight}];
    const marks=Array.from(container.children,button=>({button,x:button.offsetLeft,y:button.offsetTop,w:button.offsetWidth,h:button.offsetHeight}));
    for(const {button,x,y,w,h} of marks){
      const gap=5,halfW=w/2,halfH=h/2;
      const xs=[x],ys=[y];
      for(const box of occupied){
        xs.push(box.l-halfW-gap,box.r+halfW+gap);
        ys.push(box.t-halfH-gap,box.b+halfH+gap);
      }
      let best=null;
      for(const cx of xs)for(const cy of ys){
        const box={l:cx-halfW,r:cx+halfW,t:cy-halfH,b:cy+halfH};
        if(box.l<0||box.r>width||box.t<0||box.b>height)continue;
        if(occupied.some(o=>box.l<o.r+gap&&box.r>o.l-gap&&box.t<o.b+gap&&box.b>o.t-gap))continue;
        const distance=(cx-x)**2+(cy-y)**2;
        if(!best||distance<best.distance)best={cx,cy,box,distance};
      }
      if(best){
        occupied.push(best.box);
        if(best.distance){button.style.left=best.cx+"px";button.style.top=best.cy+"px";}
      }
    }
  }
  function updateMarks(before){
    if($("arenaMatch").hidden||!s)return;
    const tree=s.trees[0],spots=ArenaArt.screenMarks(canvas,tree,s.seed);
    const viewed=s.trees[viewer],graftSpots=ArenaArt.screenGrafts(canvas,viewed,s.seed,viewer===1);
    const rival=$("rivalPreview"),width=canvas.clientWidth,height=canvas.clientHeight;
    if(!rival.hidden&&width>730){
      const clearance=viewer===1?60:24;
      const room=Math.max(53,height-rival.offsetHeight-clearance);
      const candidates=[53,Math.round((53+room)/2),room];
      let best=Infinity,position=candidates[0];
      for(const top of candidates){
        const overlaps=Object.values(graftSpots).filter(([x,y])=>
          x*width>=rival.offsetLeft-18&&x*width<=rival.offsetLeft+rival.offsetWidth+18&&
          y*height>=top-18&&y*height<=top+rival.offsetHeight+18).length;
        if(overlaps<best){best=overlaps;position=top;}
      }
      rival.style.setProperty("--rival-top",position+"px");
    }else rival.style.removeProperty("--rival-top");
    const rivalTop=rival.offsetTop,rivalBottom=rivalTop+rival.offsetHeight;
    $("regionMarks").hidden=viewer===1;
    $("regionMarks").innerHTML=Object.entries(R.regions).map(([region,item])=>{
      const [x,y]=spots[region],max=R.slots(tree,region,s),has=tree.grafts.filter(graft=>graft.region===region).length;
      const overlap=!rival.hidden&&x*width+55>rival.offsetLeft&&y*height+23>rivalTop&&y*height-23<rivalBottom;
      const markerY=overlap?(rivalBottom+29<height?(rivalBottom+29)/height:Math.max(.10,(rivalTop-29)/height)):y;
      const status=max?has+" / "+max+" grafts":region==="bridge"?"After Rootseed":"After Skyseed";
      return '<button class="region-mark '+(max?"":"closed")+'" data-region="'+region+'" aria-pressed="'+(tray===region)+'" style="top:'+markerY*100+'%;left:'+x*100+'%;--energy:'+R.colors[item.energy]+'"><b>'+item.name+'</b><small>'+status+'</small></button>';
    }).join("");
    if(viewer===0&&width>730)spaceRegionMarks($("regionMarks"),width,height,rival);
    const current=(viewer===0&&before)||R.inspectPulse(s,viewed,R.omen(s));
    const buds=viewer===0?budView:null;
    const firing=ArenaBotany.read(current.packets);
    const seedNames=ArenaArt.screenSeeds(canvas,viewed,s.seed,viewer===1).map(([x,y],i)=>{
      const label=milestones[i]+" · earned seed "+(i+1);
      return '<button type="button" class="pod-mark" data-pod="'+i+'" title="'+label+'" aria-label="Inspect '+label+
        '" style="left:'+x*100+'%;top:'+y*100+'%"></button>';
    }).join("");
    const budSpot=buds&&graftSpots[buds.source];
    const budButton=budSpot?'<button type="button" class="branch-buds" aria-label="Inspect flowering branch" style="left:'+budSpot[0]*100+'%;top:'+budSpot[1]*100+'%;--bud:'+R.colors[buds.energy]+'">✿</button>':"";
    $("graftMarks").innerHTML=budButton+seedNames+viewed.grafts.map(entry=>{
      const [x,y]=graftSpots[entry.id];
      if(!(x>0&&x<1&&y>0&&y<1))return "";
      const card=R.specialization(entry,edition())||cardFor(entry.id);
      const label=graftLabel(entry),output=firing.get(entry.id)?.outputs;
      const status=output?"Fires next Pulse · "+energyText(output):"Dormant next Pulse";
      return '<button type="button" class="graft-mark '+(buds?.wakes.includes(entry.id)?"flower-wake":"")+'" aria-label="Inspect '+label+'" aria-description="'+status+'" data-inspect-graft="'+entry.id+
        '" aria-pressed="'+(tray==="graftinfo"&&selection?.id===entry.id)+'" data-edge="'+(x<.18?"left":x>.82?"right":"middle")+
        '" data-tip-side="'+(y<.22?"below":"above")+'" style="left:'+x*100+'%;top:'+y*100+'%;--graft-color:'+R.colors[Object.keys(card.makes)[0]]+
        '"><span class="graft-tip" aria-hidden="true"><b>'+label+'</b><small>'+status+'</small></span></button>';
    }).join("");
  }
  const sameMove=(left,right)=>left?.type===right.type&&left.id===right.id&&left.region===right.region&&left.replace===right.replace&&
    left.path===right.path&&left.source===right.source&&left.energy===right.energy;
  const graftName=id=>id==="base"?"Roots":R.grafts[id].name;
  const graftLabel=entry=>R.specialization(entry,edition())?.name||graftName(entry.id);
  const graftOptions=(region,replace=null)=>Object.keys(R.grafts).filter(id=>R.grafts[id].region===region||
    (R.grafts[id].region==="bough"&&R.boughs.includes(region))).map(id=>{
    const graft=cardFor(id),cost=R.graftCost(s,id,0);
    const move={type:"graft",id,region,...(replace?{replace}:{})};
    const linkedStars=id==="falling"&&cost.space;
    const trait=R.groveTrait(s);
    const boostedUpgrade=graft.upgrade&&trait?.region===region;
    const tag=graft.wild?"Shared wild graft":graft.upgrade?"Area upgrade":trait?.graft===id&&trait.region===region?trait.name:
      id==="bridge"&&cost.earth<graft.cost.earth?"Light bonus · 1 Earth off":
      linkedStars?"Linked recipe":"";
    return {
      move,title:graft.name,energy:Object.keys(graft.makes)[0],makes:graft.makes,needs:graft.needs,cost,
      desc:linkedStars?"When Living Bridge and Star Gate fire together, make 2 Light and 2 Wind from fresh Space.":
        graft.why+(boostedUpgrade?" "+upgradeTraitText(trait):""),
      status:R.graftStatus(s,0,move),tag
    };
  });
  const canBuy=card=>!card.status&&(Boolean(card.harvest)||R.enough(s.trees[0].bank,card.cost));
  const visibleOptions=cards=>cards.filter(card=>!card.cost||canBuy(card));
  function seedOffers(tree,pulse){
    if(s.mode==="challenge"||s.winner!==null||R.drafting(s)||tree.seeds===1&&!tree.scar||
      R.giftDue(s,tree))return [];
    const finale=edition()>=12&&tree.seeds===6;
    const blocked=R.seedBlock(tree);
    if(blocked&&!finale)return [];
    const forecast=finale?(pulse||gamePulse(tree,R.omen(s))):null;
    return Object.entries(R.seedCards(s,tree.seeds)).flatMap(([id,card])=>{
      if(!blocked&&R.enough(tree.bank,R.costOfSeed(tree,id,s)))return [[id,card]];
      const harvest=forecast&&R.eternalHarvest(s,tree,id,forecast);
      return harvest?[[id,card,harvest]]:[];
    });
  }
  function marketOffers(){
    if(!s.market||s.winner!==null||R.finished(s,s.trees[0]))return [];
    const latest=s.market.reveals.at(-1)?.id;
    return Object.keys(R.regions).flatMap(region=>graftOptions(region)).filter(card=>s.wild.includes(card.move.id)&&canBuy(card))
      .map(card=>({...card,tag:R.regions[card.move.region].name+(latest===card.move.id?" · Latest reveal":"")}));
  }
  function options(){
    const tree=s.trees[0];
    if(R.drafting(s))return R.draftMoves(s).map(move=>{
      const graft=cardFor(move.id);
      return {move,title:graft.name,energy:Object.keys(graft.makes)[0],makes:graft.makes,desc:graft.why,
        status:"Free starter",tag:R.regions[move.region].name};
    });
    if(tree.seeds===1&&!tree.scar)return Object.entries(R.scars).map(([id,item])=>({
      move:{type:"scar",id},title:item.name,energy:id==="blossom"?"light":"earth",desc:item.why,status:"Free choice"
    }));
    if(R.giftDue(s,tree))return Object.entries(R.gifts).filter(([id])=>!tree.gifts?.includes(id)).map(([id,item])=>({
      move:{type:"gift",id},title:item.name,energy:id,desc:"+1 fresh "+cap(id)+" on every Pulse. Uses no graft slot.",status:"Free choice"
    }));
    if(tray==="specialize"){
      return tree.grafts.filter(entry=>entry.id===engineTarget).flatMap(entry=>{
        const paths=R.specializations[entry.id];
        return Object.entries(entry.path?{...paths,base:cardFor(entry.id)}:paths).map(([path,item])=>{
          const move={type:"specialize",id:entry.id,path};
          return {move,title:item.name,energy:Object.keys(item.makes)[0],makes:item.makes,needs:item.needs,desc:item.why,cost:R.specializationCost(move),
            status:R.specializationStatus(s,0,move),tag:path==="base"?"Restore original":graftName(entry.id)};
        });
      });
    }
    if(tray==="channels")return R.channelOptions(tree).filter(move=>move.id===engineTarget).map(move=>{
      const source=R.owned(tree,move.source);
      return {move,title:graftLabel(source)+" → "+graftLabel(R.owned(tree,move.id)),energy:move.energy,
        desc:"Give the receiver access to 1 fresh "+cap(move.energy)+" from "+R.regions[source.region].name+".",
        status:R.channelStatus(s,0,move),cost:R.channelCost};
    });
    if(tray==="seeds"){
      return seedOffers(tree).map(([id,item,harvest])=>({
        move:{type:"seed",id},title:item.name,energy:Object.keys(item.cost).at(-1),cost:R.costOfSeed(tree,id,s),harvest,
        tag:harvest?"Pulse & plant · one turn":"",
        desc:tree.seeds===7?"Your roots make +2 "+cap(id)+" on every Pulse. Produce "+R.offshootTarget(id)+" fresh "+cap(id)+" to unlock Forestseeds. The matching Forestseed costs 6 less Earth.":
          tree.seeds===8&&id===tree.offshoot?"Costs 6 less Earth because it matches your offshoot. Grow it to finish.":harvest?"Collect this Pulse, then spend the seed price immediately.":tree.seeds===5&&edition()>=11&&id!=="root"?
          "Spend more of your "+cap(id)+" reserve to save Earth for an area upgrade.":seedNote(tree.seeds)
      }));
    }
    if(tray==="elder")return Object.keys(R.regions).flatMap(region=>graftOptions(region)).filter(card=>R.isElderGraft(card.move.id))
      .filter(card=>!R.grafts[card.move.id].wild||s.wild.includes(card.move.id))
      .map(card=>({...card,tag:R.regions[card.move.region].name}));
    if(tray==="upgrades")return Object.keys(R.regions).flatMap(region=>graftOptions(region)).filter(card=>R.isAreaUpgrade(card.move.id))
      .map(card=>({...card,tag:R.regions[card.move.region].name}));
    if(tray==="market")return marketOffers();
    return graftOptions(tray,replacing);
  }

  function noGrowthCopy(tree,cards){
    if(tray==="upgrades"&&tree.seeds<6)return "Area upgrades open after Groveseed.";
    if(tray==="specialize"&&tree.seeds<2)return "Specialization opens after Skyseed.";
    if(tray==="channels"&&tree.seeds<1)return "Energy Channels open after Rootseed.";
    if(Object.hasOwn(R.regions,tray)){
      const capacity=R.slots(tree,tray,s);
      if(!capacity)return tray==="bridge"?"The bridge opens after Rootseed.":"The crown opens after Skyseed.";
      const filled=tree.grafts.filter(entry=>entry.region===tray).length>=capacity;
      if(filled&&!replacing)return $("pruneControls").hidden?
        "All graft slots are filled here. Check another area or grow your next seed.":
        "All graft slots are filled here. Choose Replace a graft to change what’s growing.";
    }
    if(cards.some(card=>!card.status))return "Nothing affordable here yet. Pulse to save energy, or check another section.";
    return "No new growth available here right now.";
  }
  function feedGap(gain,feed){
    return Object.entries(feed).reduce((gap,[key,amount])=>gap+Math.max(0,amount-gain[key]),0);
  }
  function trackedRecipe(){
    const tree=s.trees[0],pin=s.trackedSeed;
    if(!pin||s.winner!==null||s.mode==="challenge"||
      !(pin.stage===tree.seeds||pin.stage===2&&tree.seeds<2)||
      pin.stage===2&&tree.world&&tree.world.id!==pin.id)return null;
    const cards=R.seedCards(s,pin.stage);
    return Object.hasOwn(cards,pin.id)?{...pin,card:cards[pin.id]}:null;
  }
  function clearFinishedTrack(){
    if(s.trackedSeed&&!trackedRecipe())delete s.trackedSeed;
  }
  const trackCost=(tree,stage,id)=>R.costOfSeed(stage===tree.seeds?tree:{...tree,seeds:stage},id,s);
  const needsSaved=(bank,cost)=>tokens(shortage(bank,cost));
  const roundWord=()=>R.workshop(s)?"turn":"round";
  function feedingRounds(gainAt,feed,first,count){
    const rounds=[];
    for(let i=0;i<s.cycle.length*count&&rounds.length<count;i++){
      const when=first+i;
      if(R.enough(gainAt(when),feed))rounds.push(when);
    }
    return rounds;
  }
  // Keep the four recipes comparable under the same upcoming grove bonuses.
  function worldFits(tree,round){
    const planted=Boolean(tree.world),first=round+Number(!planted);
    const gains=s.cycle.map((_,i)=>gamePulse(tree,R.omen(s,first+i)).gain);
    return Object.entries(R.seedCards(s,2)).map(([id,card])=>{
      const best=gains.reduce((a,b)=>feedGap(a,card.feed)<=feedGap(b,card.feed)?a:b);
      const gap=feedGap(best,card.feed);
      const gainAt=turn=>gains[(turn-first)%gains.length];
      const feeds=feedingRounds(gainAt,card.feed,first,2);
      const wait=feeds.length?feeds[0]-first:Infinity;
      const consecutive=feeds[1]===first+1;
      const shortKeys=R.energies.filter(key=>card.feed[key]>Math.min(gainAt(first)[key],gainAt(first+1)[key]));
      const cost=trackCost(tree,2,id),savedGap=feedGap(tree.bank,cost);
      return {id,card,gap,wait,feeds,consecutive,shortKeys,savedGap,missing:shortage(best,card.feed)};
    }).sort((a,b)=>a.gap-b.gap||a.savedGap-b.savedGap||a.wait-b.wait);
  }
  function trackButton(stage,id){
    const pinned=s.trackedSeed?.stage===stage&&s.trackedSeed.id===id;
    const name=R.seedCards(s,stage)[id].name;
    return '<button type="button" class="track-recipe" data-track-stage="'+stage+'" data-track-seed="'+id+
      '" aria-label="'+(pinned?"Stop tracking ":"Track ")+name+'">'+(pinned?"Stop tracking":"Track this seed")+'</button>';
  }
  // A grove cycle repeats while a keeper only Pulses. Cache each bonus once to
  // find the first legal planting turn and the two actual feeding opportunities.
  function feedCalendar(tree,target,round){
    const {card,stage,id}=target;
    if(stage!==2||tree.seeds!==stage)return "";
    const planted=tree.world?.id===id,bank={...tree.bank},cost=trackCost(tree,stage,id);
    const forecasts=new Map();
    function gainAt(turn){
      const bonus=R.omen(s,turn);
      if(!forecasts.has(bonus))forecasts.set(bonus,gamePulse(tree,bonus));
      return forecasts.get(bonus).gain;
    }
    let plantRound=round;
    if(!planted){
      const maxGap=Math.max(0,...Object.values(shortage(bank,cost)));
      const limit=round+s.cycle.length*maxGap;
      while(!R.enough(bank,cost)&&plantRound<limit){
        const bonus=R.omen(s,plantRound);
        gainAt(plantRound++);
        const income=collected(forecasts.get(bonus));
        for(const key of R.energies)bank[key]+=income[key];
      }
      if(!R.enough(bank,cost))return "Tap "+R.energies.filter(key=>bank[key]<cost[key]).map(cap).join(" or ")+" to find a source for the planting cost.";
    }
    const first=planted?round:plantRound+1,needed=planted?2-tree.world.pulses:2;
    const rounds=feedingRounds(gainAt,card.feed,first,needed);
    if(!rounds.length){
      const best=[...forecasts.values()].reduce((a,b)=>feedGap(a.gain,card.feed)<=feedGap(b.gain,card.feed)?a:b);
      const gap=shortage(best.gain,card.feed);
      return "Grow a source before "+(planted?"feeding":"planting")+". Even your best Pulse needs "+energyText(gap)+" more. Tap "+cap(R.energies.find(key=>gap[key]>0))+" to see sources.";
    }
    const plant=planted?"":plantRound===round?"If planted this turn, ":"If you save with Pulses and plant in "+roundWord()+" "+plantRound+", ";
    return plant+(planted?"Feed":"feed")+" in "+roundWord()+(rounds.length===1?" ":"s ")+
      rounds.map(when=>when+" ("+cap(R.omen(s,when))+")").join(" and ")+".";
  }
  function milestoneStatus(tree,pulse){
    if(tree.seeds===3)return tree.awakened?"Tree awakened":
      R.growthCount(pulse)>=R.awakeningTarget?"Next Pulse awakens your tree":growthLine(pulse,R.awakeningTarget)+" toward Awakening";
    if(tree.seeds===4)return (tree.elderPulses||0)+" / "+R.elderPulseTarget+" Elder Pulses"+
      ((tree.elderPulses||0)>=R.elderPulseTarget?" complete":R.elderPulseReady(pulse)?" · next Pulse qualifies":" · next Pulse falls short");
    if(tree.seeds===8)return offshootProgress(tree,pulse);
    if(tree.seeds===6)return tree.grandPulse?"Grand Pulse complete":
      R.grandPulseReady(pulse,s)?"Next Pulse qualifies as a Grand Pulse":"A qualifying Grand Pulse is still needed";
    return "";
  }
  function feedOutlook(gainAt,feed,start,count){
    const gaps=Array.from({length:count},(_,i)=>energyText(shortage(gainAt(start+i),feed)));
    if(count===2&&gaps[0]&&gaps[0]===gaps[1])return "Both Pulses need "+gaps[0]+" more.";
    const missed=gaps.flatMap((gap,i)=>gap?[(i?"Second":"Next")+" Pulse needs "+gap+" more"]:[]);
    return missed.length?missed.join(". "):count===1?"Final feed covered":"Next two feeds covered";
  }
  function trackLines(tree,target,pulse,round){
    const {card,stage,id}=target,planted=stage===2&&tree.world?.id===id;
    const missing=needsSaved(tree.bank,trackCost(tree,stage,id));
    const saved=planted?"Planted":missing?"Need "+missing:"Ready";
    const price=stage===2&&!planted?' · Cost '+energyText(trackCost(tree,stage,id)):'';
    const reserve='<small><b>'+(stage===2?'Saved to plant':'Saved to grow')+'</b> '+saved+price+'</small>';
    if(stage!==2){
      const gate=milestoneStatus(tree,pulse);
      const closing=stage===6&&R.eternalHarvest(s,tree,id,pulse);
      return reserve+(closing?'<small><b>Pulse &amp; plant</b> Ready this turn</small>':
        gate?'<small><b>Milestone</b> '+gate+'</small>':"");
    }
    const start=round+Number(!planted);
    const outlook=feedOutlook(turn=>gamePulse(tree,R.omen(s,turn)).gain,card.feed,start,planted?2-tree.world.pulses:2);
    return reserve+'<small><b>Fresh per feed</b> '+(planted?tree.world.pulses+' / 2 fed · ':
      missing||tree.seeds<2?'At current output, if planted this turn · ':'If planted now · ')+outlook+'</small>';
  }
  function trackComparison(target,selected,forecast){
    if(!forecast.after||busy||s.active!==0||!R.legal(s,selected.move))return "";
    const next=s.round+1,final=s.final&&!R.workshop(s);
    function comparison(move){
      const copy=JSON.parse(JSON.stringify(s));
      R.apply(copy,move);
      const after=copy.trees[0];
      if(after.seeds>target.stage)return "Seed earned.";
      if(final)return "The final reply ends here.";
      const pulse=move.type==="pulse"?gamePulse(after,R.omen(s,next)):forecast.after;
      const timing=target.stage===2?feedCalendar(after,target,next):"";
      return trackLines(after,target,pulse,next)+(timing?'<small>'+timing+'</small>':"");
    }
    return '<details class="track-compare"'+(compareOpen?' open':'')+'><summary>'+target.card.name+' · compare turns</summary>'+
      '<div><p><strong>Pulse now</strong>'+comparison({type:"pulse"})+'</p><p><strong>'+selected.title+' now</strong>'+
      comparison(selected.move)+'</p></div></details>';
  }
  function helpfulGrafts(tree,feed,planted){
    const bonus=R.omen(s,s.round+(planted?1:2)),before=gamePulse(tree,bonus).gain;
    const initialGap=feedGap(before,feed);
    const choices=[];
    for(const region of Object.keys(R.regions))for(const card of graftOptions(region)){
      if(card.status)continue;
      const graft=R.graftEntry(s,card.move,0);
      const after=gamePulse({...tree,grafts:tree.grafts.concat(graft)},bonus).gain;
      const gap=feedGap(after,feed),score=initialGap-gap;
      if(score>0)choices.push({...card,gap,score,missing:shortage(after,feed),affordable:canBuy(card)});
    }
    choices.sort((a,b)=>Number(b.affordable)-Number(a.affordable)||b.score-a.score);
    return choices.filter((card,index)=>choices.findIndex(choice=>choice.move.id===card.move.id)===index).slice(0,2);
  }
  function worldGuide(tree,id,world,plan){
    const {planted,refund,firstFeed,feedRounds}=plan;
    const clear=R.enough(firstFeed.gain,world.feed),feedMissing=shortage(firstFeed.gain,world.feed);
    const freshEnough=feedRounds.length>0;
    const keys=R.energies.filter(key=>key in world.feed||!planted&&key in world.cost);
    const meter=(saved,wanted,plus="")=>wanted===undefined?"<td>–</td>":
      '<td class="'+(saved>=wanted?"met":"short")+'">'+plus+saved+" / "+wanted+'</td>';
    const rows=keys.map(key=>'<tr><th scope="row"><span class="energy-word" '+energyStyle(key)+'>'+cap(key)+'</span></th>'+
      (planted?"":meter(tree.bank[key],world.cost[key]))+meter(firstFeed.gain[key],world.feed[key],"+")+'</tr>').join("");
    const canPlant=!busy&&s.active===0&&R.legal(s,{type:"seed",id});
    const goal=planted?"Feeding progress · "+tree.world.pulses+" of 2 Pulses.":
      "Planting takes a turn. The table shows the first pulse after planting.";
    const timing=freshEnough?'<p class="world-feed-plan">With your current tree, Pulse on '+
      feedRounds.map(round=>(R.workshop(s)?"turn ":"round ")+round+" ("+cap(R.omen(s,round))+" bonus)").join(" and ")+
      (feedRounds.length===1?" to ripen this seed.":" to feed this seed twice.")+'</p>':"";
    const dormant=tree.grafts.filter(graft=>!firstFeed.packets.some(packet=>packet.to===graft.id)&&
      Object.keys(cardFor(graft.id).makes).some(key=>feedMissing[key]>0)).slice(0,2);
    const helpers=clear||s.mode!=="tutorial"?[]:helpfulGrafts(tree,world.feed,planted);
    const sources=R.energies.filter(key=>feedMissing[key]>0).map(energyLink).join("");
    const why=clear?"":'<div class="world-sources"><strong>How to make the missing energy</strong>'+
      (helpers.length?'<div class="world-graft-links">'+helpers.map(card=>graftGuideRow(card,
        (card.gap?"After growing, still need "+tokens(card.missing)+" per feed.":"This graft would make the first feeding Pulse qualify.")+
        (card.affordable?"":" · Need to buy: "+tokens(shortage(tree.bank,card.cost))))).join("")+'</div>':"")+
      dormant.map(({id})=>'<p><b>'+graftName(id)+' is dormant.</b> It needs '+tokens(cardFor(id).needs||{})+' on the same pulse.</p>').join("")+
      '<p>'+worldRoutes[id]+'</p><div class="path-links">'+sources+'</div></div>';
    const short=!freshEnough?'<p class="world-warning">'+
      (planted?"Your tree can’t feed this seed yet. ":"Grow before planting. Your tree can’t feed this seed yet. ")+
      'The '+(planted?"next":"first")+" feeding Pulse needs "+tokens(feedMissing)+' more. Grow an energy source'+
      (planted?" or lift the seed for a full planting refund.": " first.")+'</p>':"";
    const early=canPlant&&!clear&&freshEnough?'<p class="world-warning">You can pay to plant now. The first feeding Pulse is short '+tokens(feedMissing)+
      '. A later grove bonus can cover it.</p>':"";
    const recovery=refund?'<div class="world-recovery"><button type="button" id="liftWorldseed" '+
      (!busy&&s.active===0&&R.legal(s,{type:"lift"})?"":"disabled")+'>Lift planted Worldseed</button><p>Get back '+tokens(refund)+'. Uses one turn'+
      (tree.world.pulses?" and clears its feeding progress":"")+'.</p></div>':"";
    const signature=fruitGuide(id);
    return '<section class="world-guide" id="worldGuide"><p>'+goal+'</p>'+
      (signature?'<p>After ripening, each Pulse where '+signature+' fire together earns 4 extra saved Earth and 2 toward growth milestones.</p>':"")+
      '<table aria-label="Compare saved energy with fresh pulse output"><thead><tr><th scope="col">Energy</th>'+
      (planted?"":'<th scope="col">Saved to plant</th>')+'<th scope="col">'+
      (planted?"Next feeding pulse":"First feed after planting")+
      '</th></tr></thead><tbody>'+rows+'</tbody></table>'+short+early+timing+why+trackButton(2,id)+
      (canPlant?'<button id="commit" class="'+(freshEnough?"gold":"quiet")+'">'+
        (freshEnough?"Plant ":"Plant anyway · ")+world.name+'</button>':"")+recovery+'</section>';
  }
  function renderWorlds(current,offers,refund){
    const tree=s.trees[0];
    const cards=refund?[[tree.world.id,R.seedCards(s,2)[tree.world.id]]]:offers;
    const forecasts=new Map(s.cycle.map(energy=>[energy,energy===R.omen(s)?current:gamePulse(tree,energy)]));
    const pulseAt=round=>forecasts.get(R.omen(s,round));
    const choices=cards.map(([id,world])=>{
      const planted=tree.world?.id===id;
      const feedStart=s.round+Number(!planted);
      const firstFeed=pulseAt(feedStart);
      const gaps=[...forecasts.values()].map(pulse=>feedGap(pulse.gain,world.feed));
      const bestGap=Math.min(...gaps),firstGap=feedGap(firstFeed.gain,world.feed);
      const feedsNeeded=planted?2-tree.world.pulses:2;
      const feedRounds=feedingRounds(round=>pulseAt(round).gain,world.feed,feedStart,feedsNeeded);
      return {id,world,planted,firstFeed,firstGap,bestGap,feedRounds,ripeRound:feedRounds.at(-1)??Number.MAX_SAFE_INTEGER};
    }).sort((a,b)=>a.ripeRound-b.ripeRound||a.bestGap-b.bestGap||a.firstGap-b.firstGap);
    const selected=selection?.type==="world"?selection.id:null;
    const active=choices.some(item=>item.id===selected)?selected:choices.length===1?choices[0].id:null;
    $("choices").innerHTML=choices.map(item=>{
      const {id,world,planted,firstFeed,feedRounds}=item;
      const matched=active===id;
      const start=s.round+Number(!planted),needed=planted?2-tree.world.pulses:2;
      const outlook=feedOutlook(turn=>pulseAt(turn).gain,world.feed,start,needed);
      const ready=feedRounds.length===needed&&feedRounds[needed-1]===start+needed-1;
      const status=(planted?"Planted · "+tree.world.pulses+" / 2 fed. ":"If planted now · ")+
        outlook;
      return '<article class="world-card"><button type="button" class="choice world-choice" data-world="'+id+
        '" aria-expanded="'+matched+'"><img src="art/worldseed-'+id+'.webp" alt=""><span class="choice-body"><b>'+world.name+'</b>'+
        (planted?"":'<small><strong>Plant</strong> '+tokens(world.cost)+'</small>')+
        '<small><strong>Each feed</strong> '+tokens(world.feed)+'</small><small class="world-status'+
        (!ready?" world-short":"")+'">'+
        status+
        '</small></span></button>'+(matched?worldGuide(tree,id,world,{planted,refund,firstFeed,feedRounds}):"")+'</article>';
    }).join("");
    $("commit")?.addEventListener("click",()=>act({type:"seed",id:active}));
    $("liftWorldseed")?.addEventListener("click",confirmLift);
  }
  function confirmLift(){
    const tree=s.trees[0],refund=R.worldseedRefund(s,tree);
    if(busy||s.active!==0||!refund||!R.legal(s,{type:"lift"}))return;
    const title=R.seedCards(s,2)[tree.world.id].name;
    $("liftTitle").textContent="Lift "+title+"?";
    $("liftCopy").innerHTML="You get back "+tokens(refund)+" and can plant a different Worldseed on a later turn. Lifting uses one turn"+
      (tree.world.pulses?" and clears this seed’s feeding progress":"")+".";
    const dialog=$("liftConfirm");
    dialog.returnValue="keep";
    dialog.showModal();
  }
  function renderFlow(pulse,record=false){
    const steps=new Map();
    for(const packet of pulse.packets){
      if(!steps.has(packet.to))steps.set(packet.to,{makes:{},from:new Set(),favored:[],tempest:false,trait:null});
      const step=steps.get(packet.to);
      step.makes[packet.energy]=packet.amount;
      for(const source of packet.from)step.from.add(source);
      if(packet.favored)step.favored.push(cap(packet.energy));
      if(packet.tempest)step.tempest=true;
      if(packet.trait)step.trait=packet.trait;
      if(packet.channel)step.channel=packet.channel;
      if(packet.specialization)step.specialization=packet.specialization;
      if(packet.harvestSoil)step.soil=packet.amount;
    }
    $("choices").innerHTML=[...steps].map(([id,step])=>{
      const inputs=[...step.from];
      const label=step.specialization||graftName(id);
      const title=record||id==="base"?'<b>'+label+'</b>':inspectLink(id,label);
      return '<article class="flow-step" data-source="'+id+'"><img src="'+tile(Object.keys(step.makes)[0])+'" alt="">'+title+
        '<small>'+tokens(step.makes)+'</small>'+(inputs.length?'<small>Fed by '+
          inputs.map(source=>steps.get(source)?.specialization||graftName(source)).join(" + ")+'</small>':"")+
        (step.tempest?'<small>Tempest surge adds 1 Time</small>':"")+
        (step.soil?'<small>Returns '+step.soil+' Earth after the grafts fire</small>':"")+
        (step.trait?'<small>Grove trait · '+step.trait+'</small>':"")+
        (step.channel?'<small class="channel-note">Channel · 1 '+cap(step.channel.energy)+' from '+graftName(step.channel.source)+'</small>':"")+
        (!record&&id==="base"&&s.trees[0].gifts?.length?'<small>Free gifts · '+s.trees[0].gifts.map(key=>R.gifts[key].name+" +1 "+cap(key)).join(" · ")+'</small>':"")+
        (step.favored.length?'<small>Includes this round’s '+step.favored.join(", ")+' bonus</small>':"")+'</article>';
    }).join("");
    if(record)return;
    const tree=s.trees[0];
    const fruit=fruitStatus(tree,pulse);
    if(fruit)$("choices").insertAdjacentHTML("afterbegin",fruit);
    if(pulse.dormant.length)$("choices").insertAdjacentHTML("afterbegin",'<section class="dormant-grafts"><strong>Dormant on this Pulse</strong>'+
      pulse.dormant.map(item=>'<article class="flow-step dormant">'+inspectLink(item.id,graftLabel(R.owned(tree,item.id)))+'<small>'+
        inputGapText(item)+'</small></article>').join("")+'</section>');
    if(s.mode!=="challenge"&&tree.seeds<R.seedTarget(s))$("choices").insertAdjacentHTML("afterbegin",
      '<button type="button" data-seed-paths>Explore seed paths</button>');
    const elder=tree.seeds===4&&tree.elderPulses<R.elderPulseTarget;
    const grand=R.seedTarget(s)>=7&&tree.seeds===6&&!tree.grandPulse;
    if(grand&&R.expansion(s))$("choices").insertAdjacentHTML("afterbegin",
      '<button type="button" data-grand-routes>Compare Grand Pulse routes</button>');
    if(s.mode==="tutorial"&&R.hasAwakening(s)&&(!tree.awakened&&R.growthCount(pulse)<R.awakeningTarget||elder&&R.growthCount(pulse)<R.elderGraftTarget||grand&&!R.grandPulseReady(pulse,s))){
      const bonus=R.omen(s,s.round+1),base=R.growthCount(gamePulse(tree,bonus));
      const upgrades=Object.keys(R.regions).flatMap(region=>graftOptions(region)).filter(canBuy).map(card=>{
        const graft=R.graftEntry(s,card.move,0);
        const count=R.growthCount(gamePulse({...tree,grafts:[...tree.grafts,graft]},bonus));
        return {card,count};
      }).filter(({count})=>count>base).sort((a,b)=>b.count-a.count);
      const seen=new Set();
      const links=upgrades.filter(({card})=>{
        if(seen.has(card.move.id))return false;
        seen.add(card.move.id);return true;
      }).slice(0,3).map(({card,count})=>graftGuideRow(card,count+" toward the milestone next round"));
      if(links.length)$("choices").insertAdjacentHTML("afterbegin",'<div class="world-graft-links awakening-options"><strong>'+
        (grand?"Grow toward a Grand Pulse":elder?"Grow toward your Elder Pulses":"Grow toward Awakening")+'</strong>'+links.join("")+'</div>');
    }
  }
  function eternalProgress(tree,pulse,fromRoutes){
    const ready=R.grandProgress(s,pulse).find(row=>row.ready);
    const unlock=tree.grandPulse?"Complete · "+grandName(tree.grandRoute):
      ready?ready.route.name+" qualifies on this Pulse.":"Still growing toward a qualifying Pulse.";
    const paid=Object.keys(R.seedCards(s,6)).filter(id=>R.enough(tree.bank,R.costOfSeed(tree,id,s)));
    const recipes=R.seedCards(s,6);
    const reserve=paid.length?paid.map(id=>recipes[id].name).join(" or ")+" funded.":seedSavingsHint(tree,pulse);
    const closing=seedOffers(tree,pulse).filter(([,card,harvest])=>harvest).map(([,card])=>card.name);
    const button=fromRoutes?'<button type="button" data-seed-paths>Compare Eternal Seeds</button>':
      '<button type="button" data-grand-routes>Compare Grand Pulse routes</button>';
    return '<section class="seed-path stage-path eternal-progress"><b>Your seventh seed</b><ol>'+
      '<li><strong>Unlock it</strong><span>'+unlock+'</span></li>'+
      '<li><strong>Grow it</strong><span>'+reserve+'</span></li></ol>'+
      (closing.length?'<p>Pulse &amp; plant is ready for '+closing.join(" or ")+'. One turn collects energy and pays for your chosen seed.</p>':"")+
      button+'</section>';
  }
  function renderGrand(pulse){
    const tree=s.trees[0];
    const summary=tree.seeds===6?eternalProgress(tree,pulse,true):"";
    $("choices").innerHTML=summary+fruitStatus(tree,pulse)+R.grandProgress(s,pulse).map(({route,local,hasUpgrade,missing,ready})=>{
      const localLine=route.area?" · "+local+" / "+route.local+" in "+R.regions[route.area].name:"";
      const energy=energyText(route.need);
      return '<article class="engine-card '+(ready?'engine-ready':'')+'"><img src="'+tile(route.energy)+'" alt="">'+
        '<div><b>'+route.name+'</b><small>'+growthLine(pulse,route.count)+localLine+'</small>'+
        '<small>'+(hasUpgrade?'Area upgrade firing':'Needs an area upgrade firing')+'</small>'+
        (energy?'<small>Fresh target · '+tokens(route.need)+'</small>':'')+
        (Object.keys(missing).length?'<small>Still need '+tokens(missing)+' on this Pulse</small>':'')+
        (ready?'<strong>Ready on this Pulse</strong>':'')+'</div></article>';
    }).join("");
  }
  function renderSeedPaths(tree,pulse){
    const stage=pathStage===2&&tree.seeds<2?2:tree.seeds;
    const offers=seedOffers(tree);
    const seePurchases=offers.length?'<button type="button" data-buy-seeds>See available seeds</button>':"";
    const stageButton=tree.seeds<2?'<button type="button" data-path-stage="'+(stage===2?tree.seeds:2)+'">'+
      (stage===2?'Back to '+milestones[tree.seeds]+' recipes':'Look ahead to Worldseeds')+'</button>':"";
    const gate=stage===6&&R.expansion(s)?eternalProgress(tree,pulse,false):stage>=3?'<section class="seed-path stage-path"><b>'+milestones[stage]+'</b><p>'+
      (milestoneStatus(tree,pulse)||seedNote(stage))+'</p></section>':"";
    const pin=trackedRecipe();
    const fits=stage===2?worldFits(tree,s.round):null;
    const recipes=fits?fits.map(fit=>[fit.id,fit.card]):Object.entries(R.seedCards(s,stage));
    $("choices").innerHTML=stageButton+gate+seePurchases+recipes
      .filter(([id])=>stage!==2||!tree.world||id===tree.world.id).map(([id,card])=>{
        const cost=trackCost(tree,stage,id),saved=needsSaved(tree.bank,cost);
        const closing=stage===6&&offers.some(([key,,harvest])=>key===id&&harvest);
        const fit=fits?.find(item=>item.id===id);
        const missing=fit?.gap?fit.missing:shortage(tree.bank,cost);
        const status=closing?"Pulse & plant this turn":fit?(fit.gap?"Grow a source · best Pulse needs "+tokens(fit.missing)+" more":
          "Your tree can feed this seed · "+(fit.wait?"with a grove bonus":"first feed covered")):
          saved?"Still need saved "+saved:"Saved energy ready";
        const pinned=pin?.stage===stage&&pin.id===id;
        return '<details class="seed-path"'+(pinned?' open':'')+'><summary><b>'+card.name+'</b>'+
          (pinned?'<span class="track-label">Tracking</span>':'')+'<small>'+status+'</small></summary>'+
          '<div>'+(stage===7?'<p>Adds 2 '+cap(id)+' at the roots of every Pulse. Grow this to start feeding your offshoot.</p>':
          stage===8&&id===tree.offshoot?'<p>Your offshoot saves 6 Earth on this Forestseed.</p>':
          card.feed?'<p>'+worldRoutes[id]+'</p>':'')+'<small>'+(card.feed?"Saved to plant":"Saved to grow")+' · '+tokens(cost)+'</small>'+
          (card.feed?'<small>Fresh on each of two Pulses · '+tokens(card.feed)+'</small>':'')+
          '<div class="path-links">'+trackButton(stage,id)+R.energies.filter(key=>missing[key]>0).map(energyLink).join("")+'</div></div></details>';
      }).join("");
  }
  function renderGraftInfo(pulse){
    const tree=s.trees[viewer],entry=R.owned(tree,selection.id);
    if(!entry){
      $("trayTitle").textContent="Graft details";
      $("regionIntro").textContent="Select a graft on the tree to inspect it.";
      $("choices").replaceChildren();
      return;
    }
    const card=R.specialization(entry,edition())||cardFor(entry.id);
    const output=pulse.packets.filter(packet=>packet.to===entry.id);
    const dormant=pulse.dormant.find(item=>item.id===entry.id);
    const usesFresh=Object.keys(card.needs||{}).length>0;
    const feeders=usesFresh?[...new Set(output.flatMap(packet=>packet.from))]:[];
    const receivers=[...new Set(pulse.packets.filter(packet=>packet.from.includes(entry.id)).map(packet=>packet.to))];
    const effects=new Set();
    for(const packet of output){
      if(packet.tempest)effects.add("Tempest Bridge adds 1 Time.");
      if(packet.linkedStars)effects.add("Living Bridge and Star Gate raise Falling Stars to 2 Light and 2 Wind.");
      if(packet.trait)effects.add(packet.trait+" adds 1 "+cap(packet.energy)+".");
      if(packet.favored)effects.add("This round’s grove bonus adds 1 "+cap(packet.energy)+".");
    }
    const label=id=>id==="base"?"Roots":graftLabel(R.owned(tree,id));
    $("trayTitle").textContent=graftLabel(entry);
    $("regionIntro").textContent=(viewer===1?"Orrin’s tree":"Your tree")+" · "+R.regions[entry.region].name;
    $("choices").innerHTML='<article class="graft-inspection"><p>'+card.why+'</p>'+
      (soilNote(entry.id)?'<p>'+soilNote(entry.id)+'</p>':"")+'<small>Base output · '+tokens(card.makes)+'</small>'+
      (usesFresh?'<small>Uses fresh · '+tokens(card.needs)+'</small>':"")+
      (dormant?'<p class="world-warning"><strong>Dormant next Pulse</strong><br>'+inputGapText(dormant)+'</p>':
        '<p class="world-feed-plan"><strong>Fires next Pulse</strong><br>'+tokens(Object.fromEntries(output.map(packet=>[packet.energy,packet.amount])))+'</p>')+
      (effects.size?'<small>'+[...effects].join(" ")+'</small>':"")+
      (feeders.length?'<small>Fed by · '+feeders.map(label).join(", ")+'</small>':"")+
      (receivers.length?'<small>Feeds · '+receivers.map(label).join(", ")+'</small>':"")+'</article>';
  }
  const inspectLink=(id,label)=>'<button type="button" class="inspect-inline" data-inspect-graft="'+id+'" aria-label="Inspect '+label+'">'+label+'</button>';
  function renderEngineControls(tree,pulse){
    const channel=tray==="channels",wrap=$("engineControls");
    const targets=channel?new Set(R.channelOptions(tree).map(move=>move.id)):null;
    const available=tree.grafts.filter(entry=>channel?targets.has(entry.id):R.specializations[entry.id]);
    if(!available.some(entry=>entry.id===engineTarget))engineTarget=available[0]?.id;
    const endpoint=tree.channel;
    const status=channel&&endpoint?'<p class="channel-note">Current channel · '+graftName(endpoint.source)+' → '+graftName(endpoint.target)+
      ' · '+cap(endpoint.energy)+(pulse.packets.some(item=>item.channel)?' · Active next Pulse':' · Idle next Pulse')+'</p>':"";
    wrap.hidden=false;
    wrap.innerHTML=status+(available.length?'<label for="engineTarget">'+(channel?'Receiving graft':'Graft to specialize')+'</label>'+
      '<select id="engineTarget">'+available.map(entry=>'<option value="'+entry.id+'" '+(entry.id===engineTarget?'selected':'')+'>'+
        graftLabel(entry)+' · '+R.regions[entry.region].name+'</option>').join("")+'</select>':
      '<p>'+(channel?"Grow two grafts in different areas. One must make an energy the other uses.":
        "Grow a graft that can specialize, such as Root Choir, Sunleaf, Windfern or Year Rings.")+'</p>');
  }
  function graftGuideRow(card,detail){
    const copy='<b>'+card.title+' · '+R.regions[card.move.region].name+'</b><small>'+detail+'</small>';
    return canBuy(card)?'<button type="button" data-world-graft="'+card.move.id+'" data-world-region="'+
      card.move.region+'">'+copy+'</button>':'<article class="graft-reference">'+copy+'</article>';
  }
  function renderEnergy(key,current){
    const tree=s.trees[0],bonus=R.omen(s,s.round+1),next=gamePulse(tree,bonus);
    const sources=current.packets.filter(packet=>packet.energy===key);
    const owned=current.dormant.filter(item=>{
      const graft=R.owned(tree,item.id);
      return key in (R.specialization(graft,edition())||cardFor(item.id)).makes;
    });
    const cards=[];
    for(const region of Object.keys(R.regions))for(const card of graftOptions(region)){
      const {id}=card.move,graft=cardFor(id);
      if(!(key in graft.makes)||card.status&&!card.status.startsWith("Opens with"))continue;
      const after=card.status?null:gamePulse({...tree,grafts:[...tree.grafts,R.graftEntry(s,card.move,0)]},bonus);
      const added=after?after.gain[key]-next.gain[key]:0;
      const affordable=!card.status&&R.enough(tree.bank,card.cost);
      const access=card.status?card.status:affordable?"Affordable":"Need "+tokens(shortage(tree.bank,card.cost));
      const detail=tokens(card.cost)+" · "+access+
        (added?" · Adds "+added+" "+cap(key)+" next round":graft.needs?" · Needs fresh "+tokens(graft.needs):"");
      cards.push({card,added,detail,affordable});
    }
    cards.sort((a,b)=>Number(b.affordable&&b.added>0)-Number(a.affordable&&a.added>0)||b.added-a.added);
    const stonewell=graftOptions("roots").find(card=>card.move.id==="stone");
    const earthSupport=key==="time"&&R.hasAwakening(s)&&gamePulse(tree).gain.earth<3&&!stonewell.status?
      '<div class="world-graft-links">'+graftGuideRow(stonewell,"Makes 2 fresh Earth to power Year Rings")+'</div>':"";
    const seen=new Set();
    $("choices").innerHTML='<section class="energy-inspector" '+energyStyle(key)+'><div class="energy-portrait" style="--tile:url(\''+tile(key)+
      '\')" aria-hidden="true"></div><div><b>'+tree.bank[key]+' saved · +'+collected(current)[key]+' this Pulse</b><p>'+energyWords[key]+'</p></div></section>'+
      (key==="earth"&&current.harvest?fruitStatus(tree,current):"")+
      (energyRoutes[key]&&(key!=="time"||R.hasAwakening(s))?'<p class="flow-empty">'+energyRoutes[key]+'</p>':"")+earthSupport+
      (sources.length?'<div class="energy-sources"><strong>Producing this round</strong>'+sources.map(packet=>
        '<p>'+graftName(packet.to)+' · +'+packet.amount+' '+cap(key)+'</p>').join("")+'</div>':"")+
      (owned.length?'<div class="energy-sources"><strong>Dormant this round</strong>'+owned.map(item=>
        '<p><b>'+graftLabel(R.owned(tree,item.id))+'</b> · '+inputGapText(item)+'</p>').join("")+'</div>':"")+
      (cards.length?'<div class="world-graft-links"><strong>Grafts that can make '+cap(key)+'</strong>'+cards.filter(({card})=>{
        if(seen.has(card.move.id))return false;
        seen.add(card.move.id);return true;
      }).map(({card,detail})=>graftGuideRow(card,detail)).join("")+'</div>':"");
  }
  function renderTray(){
    const root=$("tray"),panel=$("preview"),player=s.trees[0];
    const scar=player.seeds===1&&!player.scar;
    const opening=R.drafting(s),gift=R.giftDue(s,player),free=scar||gift||opening;
    const seeds=seedOffers(player),market=marketOffers();
    const refund=s.winner===null&&R.worldseedRefund(s,player);
    const showWorlds=player.seeds===2&&(seeds.length>0||Boolean(refund));
    const showSeeds=player.seeds!==2&&seeds.length>0;
    if(!free&&(tray==="market"&&!market.length||tray==="seeds"&&!showSeeds||tray==="worlds"&&!showWorlds)){
      tray=growArea;selection=null;replacing=null;
    }
    const prune=$("pruneControls"),local=player.grafts.filter(graft=>graft.region===tray);
    prune.hidden=free||R.seedTarget(s)<7||!local.length||s.winner!==null;
    if(!prune.hidden){
      prune.innerHTML='<label for="replaceFrom">Replace a graft</label><select id="replaceFrom"><option value="">Keep current grafts</option>'+
        local.map(graft=>'<option value="'+graft.id+'" '+(replacing===graft.id?"selected":"")+'>'+graftName(graft.id)+'</option>').join("")+
        '</select>'+(replacing?'<small>The replacement uses one turn and costs its regular price.</small>':"");
    }
    root.hidden=!tray;
    $("engineControls").hidden=true;
    $("grow").setAttribute("aria-expanded",String(Boolean(tray)&&tray!=="flow"));
    $("flow").setAttribute("aria-expanded",String(tray==="flow"));
    panel.hidden=true;
    panel.replaceChildren();
    if(!tray)return;
    const forecast=projected();
    previewForecast=forecast.after||null;
    if(tray==="graftinfo"){
      $("regions").hidden=true;
      renderGraftInfo(viewer===0?forecast.before:R.inspectPulse(s,s.trees[viewer],R.omen(s)));
      return;
    }
    if(tray==="paths"){
      $("trayTitle").textContent="Seed paths";
      $("regions").hidden=true;
      $("regionIntro").textContent=(player.seeds===2?"Choose one seed to track for free. The closest matches to your Pulse come first. Tracking spends no energy or turn.":
        "Open a recipe and choose Track this seed to follow it while you grow. Tracking is free.")+
        (pathStage===2&&player.seeds<2?" Worldseeds open after Skyseed.":"");
      renderSeedPaths(player,forecast.before);
      return;
    }
    if(tray==="energy"){
      $("trayTitle").textContent=cap(selection.id)+" sources";
      $("regions").hidden=true;
      $("regionIntro").textContent="Saved energy pays for growth. Fresh energy is what your tree makes on a Pulse.";
      renderEnergy(selection.id,forecast.before);
      return;
    }
    $("trayTitle").textContent=opening?"Opening Draft":tray==="flow"?"Pulse chain":tray==="best"?"Best Pulse":
      tray==="grand"?"Grand Pulse routes":tray==="specialize"?"Graft Specializations":tray==="channels"?"Energy Channels":
      gift?"Choose a free gift":scar?"Choose a fruit scar":
      R.regions[tray]?.name||({market:"Wild Market",upgrades:"Area upgrades",elder:"Elder grafts",
        seeds:"Next seed",worlds:"Worldseed guide"})[tray]||"Grow your tree";
    if(tray==="best"||tray==="grand"){
      $("regions").hidden=true;
      if(tray==="grand"){
        $("regionIntro").textContent="Complete any one route on a Pulse after Groveseed to unlock your seventh seed.";
        renderGrand(forecast.before);
      }else{
        const record=s.bestPulse;
        $("regionIntro").textContent=record?"Turn "+record.round+" · "+record.activeGrafts+" grafts fired · "+energyText(record.gain)+
          ". Your record is ranked by grafts fired, then total energy.":"Pulse once to start tracking your strongest chain.";
        if(record)renderFlow(record,true);
        else $("choices").replaceChildren();
      }
      return;
    }
    if(tray==="flow"){
      $("regions").hidden=true;
      const target=player.seeds===6?R.expansion(s)?" Each Grand Pulse route needs a firing area upgrade.":
        " A Grand Pulse needs "+R.grandTarget+", including an area upgrade.":
        player.seeds===4?" An Elder Pulse needs "+R.elderGraftTarget+", including an Elder graft.":
        !player.awakened?" Awakening needs "+R.awakeningTarget+" on the same Pulse.":"";
      $("regionIntro").textContent=s.mode==="challenge"?"Next Pulse · "+forecast.before.activeGrafts+" grafts fire. "+
        R.challenges[s.challenge.id].goal:"See what fires on your next Pulse and which grafts feed it."+
          (R.hasAwakening(s)?" "+forecast.before.activeGrafts+" grafts will fire."+target:"");
      renderFlow(forecast.before);
      return;
    }
    $("regions").hidden=free;
    const tabs={...R.regions,...(market.length?{market:{name:"Wild Market"}}:{}),
      ...(R.expansion(s)?{specialize:{name:"Specialize"},channels:{name:"Channels"}}:{}),
      ...(showSeeds?{seeds:{name:"Next seed"}}:{}),
      ...(R.seedTarget(s)>=7&&player.seeds>=5?{upgrades:{name:"Area upgrades"}}:{}),
      ...(player.seeds>=4?{elder:{name:"Elder grafts"}}:{}),...(showWorlds?{worlds:{name:"Worldseed guide"}}:{})};
    $("regions").innerHTML=Object.entries(tabs).map(([region,item])=>
      '<button data-tray="'+region+'" aria-pressed="'+(tray===region)+'">'+item.name+'</button>').join("");
    const nextReveal=s.market?.reveals.length===0?"Skyseed":s.market?.reveals.length===1?"Canopyseed":null;
    $("regionIntro").textContent=opening?"Pick one free starter before Round 1. The keeper who moves second in the duel drafts first.":
      gift?"Choose a permanent +1 energy per Pulse. The gift uses neither a turn nor a graft slot.":
      scar?"Choose what grows from the Rootseed scar. You still get your turn.":
      tray==="market"?"Both keepers can claim these grafts. Each can be claimed once."+
        (nextReveal?" The first "+nextReveal+" reveals another.":" Both milestone offers are revealed."):
      tray==="elder"?(edition()>=12?"Reach 10 growth on a Pulse that fires an Elder graft. A ripe fruit harvest counts for 2.":"Grow an Elder graft your tree can power. It must fire alongside at least nine other grafts to count as an Elder Pulse."):
      tray==="upgrades"?(R.expansion(s)?"Area upgrades open at Groveseed. Every Grand Pulse route needs one to fire.":
        "Area upgrades open at Groveseed. Fire one alongside at least eleven other grafts for a Grand Pulse."):
      tray==="specialize"?"Change a graft’s recipe in its current slot. Opens with Skyseed. Each change costs one turn.":
      tray==="channels"?"Give one graft access to 1 fresh energy from another area. Opens with Rootseed. A new channel replaces your current one.":
      tray==="worlds"&&refund?"Check your next feeding Pulse, or lift the seed to recover its planting energy.":
      tray==="crown"&&!R.hasAwakening(s)?"Skyseed opens the crown and its advanced energy grafts.":regionIntro[tray];
    if(!free&&(tray==="specialize"||tray==="channels"))renderEngineControls(player,forecast.before);
    const trait=R.groveTrait(s);
    if(!free&&trait?.region===tray)$("regionIntro").textContent+=" "+trait.name+" · "+trait.why+" "+upgradeTraitText(trait);
    if(tray==="worlds"&&!free){
      renderWorlds(forecast.before,seeds,refund);
      return;
    }
    const allCards=options(),cards=visibleOptions(allCards);
    $("choices").innerHTML=cards.map(({move,title,energy,makes,needs,cost,desc,status,tag},i)=>{
      const price=cost?tokens(cost):"";
      const detail=[price,tag,status].filter(Boolean).join(" · ");
      const art=move.type==="seed"?ArenaFlora.seedFile(player.seeds):move.type==="graft"||move.type==="draft"?
        ArenaFlora.graftFile(Object.keys(makes||{})[0]||energy):tile(energy);
      return '<button class="choice" data-option="'+i+'" aria-pressed="'+sameMove(selection,move)+'"><img src="'+art+
        '" alt=""><span class="choice-body"><b>'+title+'</b>'+
        (makes?outputBadges(makes):"")+
        (needs&&Object.keys(needs).length?'<small class="graft-needs">Needs fresh '+tokens(needs)+'</small>':"")+
        '<small>'+detail+'</small><small>'+desc+'</small></span></button>';
    }).join("");
    if(!cards.length)$("choices").innerHTML='<p class="flow-empty">'+noGrowthCopy(player,allCards)+'</p>';
    const selected=cards.find(card=>card.move&&sameMove(selection,card.move));
    panel.hidden=!selected;
    if(!selected)return;
    const type=selected.move.type,isGraft=type==="graft",path=type==="specialize"?selected.move.path:null;
    const graft=isGraft||path==="base"?cardFor(selected.move.id):path?R.specializations[selected.move.id][path]:null;
    const extra=forecast.after?energyText(diff(collected(forecast.after),collected(forecast.comparison))):"";
    const lost=forecast.after?energyText(diff(collected(forecast.comparison),collected(forecast.after))):"";
    const activeBefore=new Set((forecast.comparison||forecast.before).packets.map(packet=>packet.to));
    const awakeningHint=R.hasAwakening(s)&&!player.awakened&&forecast.after&&R.growthCount(forecast.after)>R.growthCount(forecast.comparison)?
      growthLine(forecast.after,R.awakeningTarget)+" toward Awakening next round.":"";
    const elderHint=player.seeds===4&&player.elderPulses<R.elderPulseTarget&&forecast.after?
      R.elderPulseReady(forecast.after)?"Next round’s Pulse would count toward your Elder Seed.":
        "Next round · "+growthLine(forecast.after,R.elderGraftTarget)+". An Elder graft must fire.":"";
    const grandHint=player.seeds===6&&!player.grandPulse&&forecast.after?
      R.grandPulseReady(forecast.after,s)?"Next round’s Pulse would qualify as a Grand Pulse.":
        "Next round, "+forecast.after.activeGrafts+" grafts would fire. Check Grand Pulse routes for their targets.":"";
    const wakes=forecast.after?[...new Set(forecast.after.packets.map(packet=>packet.to))]
      .filter(id=>id!==selected.move.id&&!activeBefore.has(id)).map(graftName):[];
    const sleeps=forecast.after?[...activeBefore].filter(id=>id!==selected.move.replace&&
      !forecast.after.packets.some(packet=>packet.to===id)).map(graftName):[];
    const dormant=forecast.after?.dormant.find(item=>item.id===selected.move.id);
    const mothHelp=isGraft&&dormant?previewMothHelp(selected.move,forecast.changed):"";
    const explanation=dormant?"Dormant next Pulse. "+(mothHelp?(energyText(dormant.missing)?"Short "+energyText(dormant.missing)+" in reach. ":"")+mothHelp:inputGapText(dormant)):
      extra?"Next round’s Pulse adds "+extra+".":"";
    const production=graft?(graft.needs&&Object.keys(graft.needs).length?"Uses fresh "+energyText(graft.needs)+" → makes ":"Makes ")+
      energyText(graft.makes)+".":"";
    const surge=selected.move.id==="storm"&&forecast.after?.packets.some(packet=>packet.to==="storm"&&packet.tempest);
    const chargedStars=forecast.preview?.charged;
    const starsFire=chargedStars&&forecast.after.packets.some(packet=>packet.to==="falling"&&packet.linkedStars);
    const bridgeDeal=selected.move.id==="bridge"&&selected.cost.earth<graft.cost.earth;
    const pin=trackedRecipe(),worlds=Object.entries(R.seedCards(s,2)).filter(([id])=>!pin||pin.stage===2&&id===pin.id);
    const readyWorlds=forecast.after&&player.seeds<=2?worlds.filter(([id,world])=>
      (!player.world||id===player.world.id)&&!R.enough(forecast.comparison.gain,world.feed)&&
      R.enough(forecast.after.gain,world.feed)).map(([,world])=>world.name.replace(" Worldseed","")):[];
    const feedHint=readyWorlds.length?"Next round’s pulse makes enough to feed "+readyWorlds.join(" or ")+
      (player.world?".":" once planted."):"";
    const nearerWorlds=forecast.after&&player.seeds===2&&!readyWorlds.length?worlds
      .filter(([id,world])=>(!player.world||id===player.world.id)&&feedGap(forecast.after.gain,world.feed)<feedGap(forecast.comparison.gain,world.feed))
      .map(([,world])=>world.name.replace(" Worldseed","")):[];
    const plantedFeed=player.world?.pulses<2?R.seedCards(s,2)[player.world.id].feed:null;
    const feedLoss=forecast.after&&plantedFeed&&R.enough(forecast.comparison.gain,plantedFeed)&&
      !R.enough(forecast.after.gain,plantedFeed)?"This change would leave your planted Worldseed short on its next feeding Pulse.":"";
    const channelHint=type==="channel"&&forecast.after?(forecast.after.packets.some(item=>item.channel)?
      "This channel feeds "+graftName(selected.move.id)+" on next round’s Pulse.":
      "The channel would be idle next round. The receiver may already fire or need more fresh energy."):"";
    const affordable=!busy&&s.active===0&&R.legal(s,selected.move);
    const prefix=type==="scar"||type==="gift"||type==="draft"?"Choose ":type==="seed"&&player.seeds===2?"Plant ":
      type==="specialize"?(path==="base"?"Restore ":"Evolve to "):type==="channel"?"Connect ":graft?.wild?"Claim ":"Grow ";
    const commitLabel=selected.harvest?"Pulse & plant "+selected.title:selected.move.replace?"Replace "+graftName(selected.move.replace)+" with "+selected.title:prefix+selected.title;
    panel.innerHTML='<strong>'+selected.title+'</strong>'+(production?'<small>'+production+'</small>':"")+
      (surge?'<p class="combo-wakes">Tempest adds 1 Time to Stormglass’s base 2 Time.</p>':"")+
      (chargedStars?'<p class="combo-wakes">'+(starsFire?"Living Bridge and Star Gate boost Falling Stars to 2 Light and 2 Wind.":
        "When Living Bridge and Star Gate both fire, Falling Stars makes 2 Light and 2 Wind.")+'</p>':"")+
      (bridgeDeal?'<p class="combo-wakes">Growing it this Light round saves 1 Earth.</p>':"")+
      (explanation?'<p>'+explanation+'</p>':"")+
      (lost?'<p class="world-warning">Next round’s Pulse gives up '+lost+'.</p>':"")+
      (wakes.length?'<p class="combo-wakes">Also wakes '+wakes.join(" and ")+"."+'</p>':"")+
      (sleeps.length?'<p class="world-warning">Goes dormant · '+sleeps.join(" and ")+".</p>":"")+
      (awakeningHint?'<p class="combo-wakes">'+awakeningHint+'</p>':"")+
      (elderHint?'<p class="combo-wakes">'+elderHint+'</p>':"")+
      (grandHint?'<p class="combo-wakes">'+grandHint+'</p>':"")+
      (feedHint?'<p class="combo-wakes">'+feedHint+'</p>':"")+
      (nearerWorlds.length?'<p class="combo-wakes">Brings these feeding recipes closer · '+nearerWorlds.join(", ")+'.</p>':"")+
      (feedLoss?'<p class="world-warning">'+feedLoss+'</p>':"")+
      (channelHint?'<p class="channel-note">'+channelHint+'</p>':"")+
      (type==="graft"&&soilNote(selected.move.id)?'<p>'+soilNote(selected.move.id)+'</p>':"")+
      (forecast.after?.harvest?.growth&&!forecast.comparison?.harvest?.growth?
        '<p class="combo-wakes">This growth activates your ripe fruit’s harvest next round.</p>':"")+
      (pin?trackComparison(pin,selected,forecast):"")+
      (selected.harvest?'<p class="world-feed-plan">Collect '+tokens(collected(selected.harvest))+'. Pay '+tokens(selected.cost)+' for this seed on the same turn.</p>':"")+
      (type==="seed"?trackButton(player.seeds,selected.move.id):"")+
      '<button id="commit" class="gold" '+(affordable?"":"disabled")+'>'+commitLabel+'</button>';
    $("commit")?.addEventListener("click",()=>act(selected.move));
    const compare=panel.querySelector(".track-compare");
    if(compare)compare.ontoggle=()=>{if(compare.isConnected)compareOpen=compare.open;};
  }
  function openTray(region,next=null){
    endRehearsal();
    if(region==="paths")pathStage=trackedRecipe()?.stage??s.trees[0].seeds;
    if(region!=="graftinfo")viewer=0;
    tray=region;
    if(Object.hasOwn(R.regions,region))growArea=region;
    replacing=null;
    engineTarget=next?.type==="channel"?next.id:null;
    const planted=s.trees[0].world?.id;
    selection=region==="worlds"&&planted?{type:"world",id:planted}:next;
    render();
    $("tray").scrollTop=0;
  }
  function score(tree){
    return tree.seeds+" / "+R.seedTarget(s)+" seeds"+(tree.world&&tree.seeds<3?" · "+tree.world.pulses+" / 2 fed":"");
  }
  function describe(event,who){
    if(!event)return "";
    if(event.type==="pulse")return who+" collected "+energyText(collected(event))+"."+
      (event.flowered?" Buds flowered on the "+event.flowered.target+" bough.":"")+
      (event.delivery?" Bridge Moth carried 1 "+cap(event.delivery.energy)+" from "+graftName(event.delivery.source)+" and woke "+graftName(event.delivery.target)+".":"")+
      (event.harvest?.growth?" Ripe fruit added "+event.harvest.growth+" growth.":"")+
      (event.fed?" Worldseed fed "+event.fed+" / 2.":"")+(event.awakened?" Tree awakened.":"")+
      (event.elderFed?" Elder Pulse "+event.elderFed+" / "+R.elderPulseTarget+".":"")+
      (event.grandFed?" Grand Pulse complete"+(R.expansion(s)?" · "+grandName(event.grandRoute):"")+".":"");
    if(event.type==="seed")return who+" "+(event.harvestPlanted?"pulsed and planted ":event.stage===2?"planted ":"grew ")+R.seedCards(s,event.stage)[event.id].name+"."+
      (event.wildRevealed?" Wild Market revealed "+graftName(event.wildRevealed)+".":"");
    if(event.type==="lift")return who+" lifted "+R.seedCards(s,2)[event.id].name+" and reclaimed "+energyText(event.refund)+".";
    if(event.type==="draft")return who+" drafted "+name(event)+" before Round 1.";
    if(event.type==="specialize")return who+(event.path==="base"?" restored "+graftName(event.id):
      " evolved "+graftName(event.id)+" to "+R.specializations[event.id][event.path].name)+".";
    if(event.type==="channel")return who+" linked "+graftName(event.source)+" to "+graftName(event.id)+" with a "+cap(event.energy)+" channel.";
    if(event.replace)return who+" replaced "+graftName(event.replace)+" with "+graftName(event.id)+".";
    return who+" "+(event.type==="scar"||event.type==="gift"?"chose ":"grew ")+name(event)+".";
  }
  const grandName=id=>R.grandRoutes[id]?.name||"Whole Grove";
  function decisionSeed(){
    return s.mode==="tutorial"&&!s.plantLesson&&s.trees[0].seeds===2&&!s.trees[0].world&&
      recommendation?.type==="seed"&&R.legal(s,recommendation)?recommendation.id:null;
  }
  function openPlantDecision(){
    const id=decisionSeed();
    if(!id)return;
    const tree=s.trees[0],card=R.seedCards(s,2)[id],cost=R.costOfSeed(tree,id,s);
    const bank=Object.fromEntries(Object.keys(cost).map(key=>[key,tree.bank[key]]));
    $("plantDecisionTitle").textContent=card.name+" · your decision";
    $("plantBudget").textContent="You have "+energyText(bank)+" saved. Planting spends "+energyText(cost)+".";
    $("plantFeeds").textContent="Each feed needs "+energyText(card.feed)+" made in a single Pulse. If planted now · "+
      feedOutlook(turn=>gamePulse(tree,R.omen(s,turn)).gain,card.feed,s.round+1,2);
    const graft=R.candidates(s).find(m=>m.type==="graft");
    $("lessonGrow").disabled=!graft;
    $("lessonGrow").onclick=()=>{$("plantDecision").close();openTray(graft.region);};
    $("lessonPlant").onclick=()=>{$("plantDecision").close();act({type:"seed",id});};
    $("lessonPulse").onclick=()=>{$("plantDecision").close();act({type:"pulse"});};
    $("plantDecision").showModal();
  }
  function decisionResult(id,move,event,tree,next,previous){
    const planted=move.type==="seed",seed=planted?move.id:id,card=R.seedCards(s,2)[seed];
    const how=planted?"You planted "+card.name+". It needs two feeding Pulses.":
      move.type==="pulse"?"You banked "+energyText(collected(event))+". The seed is still unplanted.":
      "You "+(move.type==="graft"?"grew "+graftName(move.id):"changed your engine")+". The seed is still unplanted.";
    const gap=planted?"":energyText(shortage(tree.bank,card.cost));
    const budget=planted?"":gap?" Planting is now short "+gap+".":" You can still pay to plant.";
    let production="";
    if(move.type==="graft"||move.type==="specialize"||move.type==="channel"){
      const bonus=R.omen(s,next),before=gamePulse(previous,bonus).gain,after=gamePulse(tree,bonus).gain;
      const added=energyText(diff(after,before)),lost=energyText(diff(before,after));
      production=added||lost?" Next Pulse produces "+[added&&added+" more",lost&&lost+" less"].filter(Boolean).join(" and ")+".":" Next Pulse produces the same energy.";
    }
    const outlook=feedOutlook(turn=>gamePulse(tree,R.omen(s,turn)).gain,card.feed,next+Number(!planted),2);
    return how+production+budget+" "+(planted?"":"If planted on your next turn · ")+outlook;
  }
  function guidance(preview){
    const box=$("advice");
    box.hidden=s.mode!=="tutorial"||s.winner!==null||busy||s.active!==0;
    if(box.hidden)return;
    if(R.tutorialPaths[s.lesson])$("modeLabel").textContent="Tutorial · "+(R.tutorialLesson(s)?.name||"Free play");
    if(adviceState!==s.last){
      recommendation=R.tutorialMove(s);
      adviceState=s.last;
    }
    const move=recommendation,tree=s.trees[0];
    if(!move)return;
    let label=name(move),why="";
    if(move.type==="seed"){
      const closing=edition()>=12&&tree.seeds===6&&R.eternalHarvest(s,tree,move.id,preview);
      label=(closing?"Pulse & plant ":tree.seeds===2?"Plant ":"Grow ")+R.seedCards(s,tree.seeds)[move.id].name;
      why=closing?"This Pulse meets the final milestone or it is already complete. Your saved energy plus this harvest covers the seed price.":seedNote(tree.seeds);
    }else if(move.type==="lift"){
      label="Lift "+R.seedCards(s,2)[tree.world.id].name;
      why="Recover the planting energy and choose a Worldseed your tree can feed.";
    }else if(move.type==="pulse"){
      const feeds=tree.world&&tree.world.pulses<2&&R.enough(preview.gain,R.seedCards(s,2)[tree.world.id].feed);
      const wakes=R.hasAwakening(s)&&!tree.awakened&&R.growthCount(preview)>=R.awakeningTarget;
      const elder=tree.seeds===4&&tree.elderPulses<R.elderPulseTarget&&R.elderPulseReady(preview);
      const grand=tree.seeds===6&&!tree.grandPulse&&R.grandPulseReady(preview,s);
      why=tree.seeds===8&&R.seedBlock(tree)?offshootProgress(tree,preview):grand?grandName(R.grandProgress(s,preview).find(row=>row.ready).id)+" qualifies on this Pulse. This unlocks your Eternal Seed.":
        elder?growthLine(preview,R.elderGraftTarget)+". An Elder graft fires, so this counts toward your Elder Seed.":
        wakes?(feeds?"This Pulse feeds your Worldseed and awakens your tree.":growthLine(preview,R.awakeningTarget)+". This awakens your tree."):
        feeds?"This Pulse feeds your Worldseed.":"Collect "+energyText(collected(preview))+" to pay for future growth.";
      if(s.lesson==="aurora"&&tree.seeds===2&&!tree.world&&R.owned(tree,"loom")){
        const cost=R.costOfSeed(tree,"aurora",s),gain=collected(preview);
        if(cost&&tree.bank.space<cost.space&&Object.entries(cost).every(([key,amount])=>tree.bank[key]+gain[key]>=amount)){
          why="Pulse now to save "+gain.space+" Space. Planting Aurora costs "+cost.space+" saved Space. After planting, feed it with two Pulses. Each must produce "+energyText(R.seedCards(s,2).aurora.feed)+" in fresh energy.";
        }
      }
    }else if(move.type==="gift"){
      label="Choose "+name(move);
      why="Add 1 fresh "+cap(move.id)+" to every Pulse. You still get your turn.";
    }else if(move.type==="scar"){
      why=R.scars[move.id].why+" You still get your turn.";
      if(s.lesson==="split"&&move.id==="blossom")why+=" Stonewell Root will supply extra Earth for the two boughs.";
    }
    else{
      label=(R.grafts[move.id].wild?"Claim ":"Grow ")+label;
      why=cardFor(move.id).why;
        if(move.id==="stone"&&R.tutorialLesson(s)===R.tutorialPaths.linked)why="Stonewell adds 2 Earth each Pulse. Your bridge, Star Gate and later seeds all use that Earth, even when your canopy is full of Light and Wind.";
      if(move.id==="falling"&&R.graftCost(s,move.id,0).space)why="Spend Space from Star Gate. When the gate and Living Bridge both fire, Falling Stars adds 2 Light and 2 Wind.";
      if(move.region==="crown")why="Open Grow and choose Crown to find "+name(move)+". "+why;
      if(R.boughs.includes(move.region))why+=" Place it on the "+R.regions[move.region].name.toLowerCase()+".";
    }
    if(decisionSeed()){
      box.innerHTML='<strong>Your Worldseed decision</strong><p>Compare planting with one more turn of growth or income.</p>'+
        '<div class="lesson-options"><button id="choosePlantTurn">Choose my move</button><button id="playSuggestion">Play move</button></div>';
      $("choosePlantTurn").onclick=openPlantDecision;
    }else{
      box.innerHTML='<strong>Suggested move · '+label+'</strong><p>'+why+'</p><button id="playSuggestion">Play move</button>';
      if(s.plantLesson?.feedback){
        const outcome=document.createElement("p");
        outcome.className="lesson-result";outcome.textContent=s.plantLesson.feedback;box.prepend(outcome);
      }
    }
    $("playSuggestion").onclick=move.type==="lift"?confirmLift:()=>act(move);
  }
  function seedSavingsHint(tree,pulse){
    const recipes=Object.keys(R.seedCards(s,tree.seeds)).map(id=>{
      const missing=shortage(tree.bank,R.costOfSeed(tree,id,s));
      const needed=Object.entries(missing).filter(([,amount])=>amount>0);
      const sources=needed.filter(([key])=>collected(pulse)[key]===0).map(([key])=>cap(key));
      return {name:R.seedCards(s,tree.seeds)[id].name,missing,sources,amount:needed.reduce((total,[,amount])=>total+amount,0)};
    });
    recipes.sort((a,b)=>a.sources.length-b.sources.length||a.amount-b.amount);
    const closest=recipes[0];
    return closest&&closest.amount?closest.name+" needs "+tokens(closest.missing)+" more saved. "+
      (closest.sources.length?"Tap "+closest.sources.join(" or ")+" to find a source.":"Pulse to collect it."):"";
  }
  function offshootProgress(tree,pulse){
    const fed=tree.offshootFed||0, key=tree.offshoot, name=cap(key);
    const target=R.offshootTarget(key);
    return fed>=target?"Offshoot fed. Choose a Forestseed your reserve can pay for.":
      fed+" / "+target+" fresh "+name+" fed. Next Pulse adds "+Math.min(target-fed,pulse.gain[key])+". Keep the energy you collect.";
  }
  function lateGoal(tree,before,affordable){
    if(tree.seeds===8)return offshootProgress(tree,before)+(affordable||R.seedBlock(tree)?"":" "+seedSavingsHint(tree,before));
    if(tree.seeds===7)return "Choose the energy your offshoot will add to every Pulse."+(affordable?"":" "+seedSavingsHint(tree,before));
    const blocked=R.seedBlock(tree);
    if(!blocked&&!affordable)return seedSavingsHint(tree,before);
    if(tree.seeds===5)return "Grow a Groveseed to open area upgrades.";
    if(tree.seeds===6){
      if(affordable&&seedOffers(tree,before).some(([,card,harvest])=>harvest))return "Choose an Eternal Seed to Pulse and plant it in one turn.";
      if(!blocked)return R.seedTarget(s)>7?"Grow an Eternal Seed to open the Daughterseeds.":"Grow an Eternal Seed to finish.";
      if(R.grandPulseReady(before,s))return "Next Pulse is a Grand Pulse.";
      if(R.expansion(s))return "Open Grand Pulse routes to see what your tree still needs.";
      if(!before.packets.some(packet=>R.isAreaUpgrade(packet.to)))return "Get an area upgrade firing along with eleven other grafts.";
      return before.activeGrafts+" / "+R.grandTarget+" grafts will fire. Grow your engine to reach "+R.grandTarget+".";
    }
    if(tree.seeds===3)return blocked?
      (R.growthCount(before)>=R.awakeningTarget?"Pulse to awaken your tree and unlock this seed.":
        "Tree Awakening unlocks this seed. Next Pulse · "+growthLine(before,R.awakeningTarget)+"."):
      "Grow a Canopyseed to open Elder grafts.";
    if(!blocked)return R.seedTarget(s)>=7?"Grow an Elder Seed to unlock the Groveseed recipes.":"Grow an Elder Seed to finish.";
    if(R.elderPulseReady(before))return "Next Pulse counts toward your Elder Seed.";
    if(!tree.grafts.some(item=>R.isElderGraft(item.id)))return edition()>=12?
      "Grow an Elder graft. It must fire on two Pulses with 10 growth each. A ripe fruit harvest adds 2 growth.":
      "Grow an Elder graft. It needs to fire alongside nine others.";
    if(!before.packets.some(item=>R.isElderGraft(item.to)))return "Your Elder graft is dormant. Check its fresh energy needs.";
    return growthLine(before,R.elderGraftTarget)+". An Elder graft must fire on two Pulses.";
  }
  function renderChallenge(preview){
    const {id,used}=s.challenge,challenge=R.challenges[id];
    const box=$("goal"),done=s.winner!==null,left=challenge.turns-used;
    const output=challenge.elder?{}:Object.fromEntries(Object.keys(challenge.need).map(key=>[key,preview.gain[key]]));
    const energy=tokens(output);
    let progress=energy?"Next Pulse · "+energy:"Grow a graft that produces the required energy.";
    if(challenge.elder)progress=preview.activeGrafts+" of "+R.elderGraftTarget+" grafts will fire next Pulse.";
    if(R.challengeWon(s,preview))progress="Next Pulse solves it.";
    box.innerHTML='<strong>'+challenge.name+'</strong>'+(done?'<small>'+(s.winner===0?
      'Solved in '+used+' of '+challenge.turns+' turns.':'Out of turns. Try another sequence of grafts and Pulses.')+'</small>'+
      '<button id="retryChallenge">Retry</button><button id="otherChallenge">Choose a challenge</button>':
      '<small>'+challenge.goal+'</small><span class="challenge-progress">'+left+' '+(left===1?'turn':'turns')+' left · '+progress+
      '</span><button id="challengeHint" aria-expanded="false" aria-controls="hintText">Hint</button><p id="hintText" hidden>'+challenge.hint+'</p>');
    $("retryChallenge")?.addEventListener("click",()=>enter("challenge",true,id));
    $("otherChallenge")?.addEventListener("click",()=>$("challengePicker").showModal());
    $("challengeHint")?.addEventListener("click",event=>{
      const hint=$("hintText");hint.hidden=!hint.hidden;
      event.currentTarget.setAttribute("aria-expanded",String(!hint.hidden));
    });
  }
  function renderMarket(free){
    const badge=$("marketBadge");
    const open=free?0:new Set(marketOffers().map(card=>card.move.id)).size;
    badge.hidden=!open;
    if(open)badge.innerHTML='<strong>Wild Market</strong><small>'+open+' available now</small>';
  }
  let budView=null;
  function openBuds(){
    if(!budView||busy||s.active!==0)return;
    const own=s.trees[0],kind=budView.energy;
    const bank={...own.bank,[kind]:own.bank[kind]+3};
    const after={...s,trees:[{...own,bank,buds:null},s.trees[1]]};
    const purchase=R.candidates(after).find(move=>(move.type==="seed"||move.type==="graft")&&!R.legal(s,move));
    const unlock=purchase&&(purchase.type==="seed"?R.seedCards(s,own.seeds)[purchase.id].name:graftName(purchase.id));
    $("budPayoff").textContent=unlock?"Harvesting lets you buy "+unlock+" this turn.":"Harvesting takes your saved "+cap(kind)+" from "+own.bank[kind]+" to "+bank[kind]+".";
    $("budDialog").showModal();
  }
  $("groveDetails").onclick=()=>{
    const open=$("groveDetails").getAttribute("aria-expanded")!=="true";
    $("groveDetails").setAttribute("aria-expanded",String(open));
    $("groveDetails").textContent=open?"Hide details":"Grove details";
    draw();updateMarks();
  };
  $("budOffer").onclick=openBuds;
  $("budHarvest").onclick=()=>{
    $("budDialog").close();
    if(busy||s.active!==0||!R.harvestBuds(s))return;
    adviceState=null;
    if(!save()){home();return;}
    render();
  };
  $("budLeave").onclick=()=>$("budDialog").close();
  function render(){
    const own=s.trees[0],rival=s.trees[1],done=s.winner!==null;
    setScenery();
    const canAct=!busy&&!done&&s.active===0;
    const solo=R.workshop(s),opening=R.drafting(s);
    budView=canAct&&viewer===0?R.budPreview(s,own):null;
    $("budOffer").hidden=!budView;
    if(budView){
      const {side,target,energy,wakes}=budView,kind=cap(energy);
      const names=wakes.map(id=>graftLabel(R.owned(own,id))).join(", ");
      $("budOffer").textContent="✿ "+cap(side)+" buds · "+(names?"Wake "+names:"Harvest or flower");
      $("budForecast").textContent="Harvest for 3 saved "+kind+" now. It’s free and you still have your turn. Leave the buds and your next Pulse sends 2 fresh "+kind+" to the "+target+" bough. "+(names?"Pulsing now wakes "+names+" (glowing on your tree).":"Pulsing now adds energy without waking another graft.")+" Growing first can change the forecast.";
      const summary=document.createElement("small");
      summary.textContent="Harvest +3 saved "+kind+" · flower +2 fresh "+kind;
      $("budOffer").append(summary);
      $("budHarvest").textContent="Harvest +3 "+kind;
    }
    $("rehearse").disabled=!canAct;
    const moth=R.mothFor(s,0),standardMoth=s.mode==="standard"&&moth;
    const flights=standardMoth&&canAct&&moth.status==="resting"&&R.legal(s,{type:"pulse"})?R.mothRoutes(s):[];
    mothPerch=flights[0]?.target;
    $("visitor").hidden=!solo&&!standardMoth;
    const offer=channelOffer();
    $("visitor").classList.toggle("resting",Boolean(standardMoth&&!offer&&!flights.length&&moth.status==="resting"));
    $("visitor").textContent=offer?"Keep this connection?":flights.length?"Bridge Moth · wake a graft":moth?.flight?"Review moth flight":
      moth?.status==="offered"?"A Bridge Moth arrived":moth?.status==="resting"?"Resting Bridge Moth":"Bridge Moth";
    if(offer){
      const detail=document.createElement("small");
      detail.textContent=offer.price+" · "+offer.effect;
      $("visitor").append(detail);
    }
    const scar=own.seeds===1&&!own.scar,gift=R.giftDue(s,own);
    if((scar||gift||opening)&&canAct&&!tray&&viewer===0){tray=opening?"opening":"seeds";selection=null;}
    const target=R.seedTarget(s),long=target>=5,finishedName=milestones[target-1];
    const {before}=projected(),omen=R.omen(s),challenge=s.mode==="challenge",awakening=R.hasAwakening(s)&&!challenge;
    keeperForecasts=[before,challenge||solo?null:R.inspectPulse(s,rival,omen)];
    $("playerScore").textContent=challenge?own.grafts.length+" grafts":score(own);
    $("rivalPreview").hidden=challenge||solo;
    $("rivalScore").textContent=score(rival);
    const rivalWorld=rival.world?R.seedCards(s,2)[rival.world.id].name.replace(" Worldseed",""):"";
    const rivalOpening=R.orrinOpening(s);
    $("rivalBuild").textContent=rival.grafts.length+(rival.grafts.length===1?" graft":" grafts")+
      (rivalWorld?" · "+rivalWorld:rivalOpening?" · Opening · "+R.tutorialPaths[rivalOpening].name:"")+(rival.seeds===4&&long?" · Elder "+rival.elderPulses+" / "+R.elderPulseTarget:
        rival.awakened?" · Awake":"");
    $("bonus").setAttribute("style","--energy:"+R.colors[omen]);
    const trait=R.groveTrait(s);
    $("bonus").innerHTML='Grove bonus <b>+1 '+cap(omen)+'</b>'+(trait?'<button type="button" id="examineTrait" aria-label="Grove trait · '+trait.name+'">Grove · '+trait.name+'</button>':"");
    $("examineTrait")?.addEventListener("click",()=>openTray(trait.region));
    document.querySelectorAll("[data-keeper]").forEach(button=>button.setAttribute("aria-pressed",String(Number(button.dataset.keeper)===viewer)));
    canvas.setAttribute("aria-label",viewer?"Orrin’s living tree":"Your living tree");
    $("vistaState").hidden=viewer===0;
    $("groveScene").dataset.keeper=viewer;
    $("vistaState").textContent="Orrin’s next pulse · "+energyText(gamePulse(rival,omen).gain);
    $("turnStatus").textContent=opening?(s.active===0?"Opening Draft · Your pick":"Opening Draft · Orrin’s pick"):
      done?(challenge?(s.winner===0?"Challenge solved":"Out of turns"):"Duel complete"):motion?.event.who===0?
      (motion.event.harvestPlanted?"Growing your Eternal Seed":motion.event.type==="pulse"?"Energy flowing":motion.event.type==="lift"?"Lifting your Worldseed":"Your tree is growing"):
      challenge||solo?"Turn "+s.round+" · Your turn":busy||s.active===1?"Orrin’s turn":s.final?"Your final reply":"Round "+s.round+" · Your turn";
    $("pulse").disabled=!canAct||scar||gift||opening;
    $("pulse").querySelector("small").textContent=challenge&&!done&&R.challengeWon(s,before)?"Solve challenge":
      own.seeds===8&&R.seedBlock(own)?"Feed "+cap(own.offshoot)+" offshoot":
      own.seeds===6&&!own.grandPulse&&R.grandPulseReady(before,s)?"Grand Pulse":
      !challenge&&own.seeds===4&&own.elderPulses<R.elderPulseTarget&&R.elderPulseReady(before)?"Charge Elder Seed":
      awakening&&!own.awakened&&R.growthCount(before)>=R.awakeningTarget?"Awaken your tree":"Collect energy";
    $("grow").disabled=done;
    $("grow").querySelector("small").textContent=opening?"Pick a starter":challenge?"Add grafts":"Grafts and seeds";
    $("awakeningRule").hidden=!awakening;
    $("awakeningRule").textContent=edition()>=12?"Reach 8 growth on one Pulse to awaken your tree before the fourth seed. Each firing graft counts once. A ripe fruit harvest adds 2.":
      long?"Tree Awakening happens when eight grafts fire in one Pulse. Awaken before growing your fourth seed.":
      "Awaken your tree by firing eight grafts during the same Pulse. Ripen your Worldseed and awaken your tree to win.";
    $("lateRules").hidden=!long;
    $("elderRules").hidden=!long;
    $("elderRuleCopy").textContent=target>=7?"Grow your fifth seed after two Pulses with ten grafts firing, including an Elder graft.":
      "Grow your fifth and final seed after two Pulses with ten grafts firing, including an Elder graft.";
    if(edition()>=12)$("elderRuleCopy").textContent="Grow your fifth seed after two Pulses that reach 10 growth and fire an Elder graft. Each firing graft counts once. A ripe fruit harvest adds 2.";
    $("extraGroveRules").hidden=target<7;
    $("extraGroveRules").textContent=R.expansion(s)?"Groveseed opens area upgrades and adds space to grow. Complete any Grand Pulse route to unlock your Eternal Seed. Every route needs a firing area upgrade.":
      "Groveseed opens area upgrades and adds space to grow. Fire twelve grafts together, including an area upgrade, to unlock your Eternal Seed.";
    if(edition()>=12)$("extraGroveRules").textContent+=" Choose Pulse & plant when this Pulse and your saved energy together can unlock and pay for an Eternal Seed on the same turn.";
    if(target===9)$("extraGroveRules").textContent+=" Your eighth seed grows an offshoot that makes two extra energy each Pulse. Feed it fresh energy of its type: 10 Space or Time, 14 Soul, Light or Wind, or 18 Earth. Then grow a Forestseed to finish.";
    if(edition()>=16)$("extraGroveRules").textContent+=" After your Worldseed ripens, a bough that makes at least 2 of one energy can grow buds. Harvest for 3 saved energy for free, or let your next Pulse send 2 fresh energy to the opposite bough. A Pulse that opens buds cannot grow another cluster.";
    $("giftRules").hidden=target<7;
    $("pruneRules").hidden=target<7;
    $("duelRules").hidden=challenge;
    $("challengeRules").hidden=!challenge;
    $("workshopRules").hidden=!solo;
    $("draftRules").hidden=s.mode!=="draft";
    $("standardMothRules").hidden=s.mode!=="standard"||edition()<15;
    $("replyRules").hidden=solo;
    $("rivalRules").hidden=solo;
    $("engineRules").hidden=!R.expansion(s);
    $("marketRules").hidden=!s.market;
    renderMarket(scar||gift||opening);
    const awakeningPanel=$("awakening"),needed=R.awakeningTarget;
    awakeningPanel.hidden=!awakening;
    if(awakening){
      const active=own.awakened?needed:Math.min(needed,R.growthCount(before));
      const status=own.awakened?"Complete":active===needed?"Pulse to awaken":active+" / "+needed+" next Pulse";
      awakeningPanel.innerHTML='<button type="button" id="inspectAwakening" aria-label="Tree Awakening · '+status+'">'+
        '<strong>Tree Awakening</strong><small>'+status+'</small><span class="awakening-lights" aria-hidden="true">'+
        Array.from({length:needed},(_,i)=>'<i'+(i<active?' class="lit"':'')+'></i>').join("")+'</span></button>';
      $("inspectAwakening").onclick=()=>openTray("flow");
    }
    $("reserve").innerHTML=R.energies.map(key=>{
      const flash=motion?.event.who===0&&motion.event.gain&&collected(motion.event)[key];
      const stock=own.bank[key],income=collected(before)[key];
      return '<button class="vial '+(flash?"flash":"")+'" data-energy="'+key+'" data-producing="'+Boolean(income)+
        '" style="--energy:'+R.colors[key]+";--tile:url('"+tile(key)+"');--emblem:var(--emblem-"+key+")"+
        '" aria-label="'+cap(key)+' '+stock+' saved, '+income+' on pulse">'+
        '<span class="vial-face" aria-hidden="true"><i class="vial-rings"></i><i class="vial-sparks"></i><i class="vial-sigil"></i></span>'+
        '<span class="vial-copy"><span class="vial-name">'+cap(key)+'</span><strong>'+stock+'</strong><small>'+(income?'+'+income+' on pulse':'Find source')+'</small></span>'+
        (flash?'<span class="vial-gain" aria-hidden="true">+'+flash+'</span>':"")+'</button>';
    }).join("");
    $("goal").classList.toggle("challenge-goal",challenge);
    $("goal").setAttribute("aria-label",challenge?"Challenge goal":"Your next seed");
    const offers=seedOffers(own,before);
    const tracked=trackedRecipe();
    const round=s.round+Number(s.active===1&&s.first===0);
    const fits=own.seeds===2&&!own.world&&!gift&&!done&&!challenge?worldFits(own,round):[];
    const readyWorld=fits.filter(fit=>!fit.gap&&!fit.savedGap&&(!tracked||fit.id===tracked.id))
      .sort((a,b)=>a.feeds[1]-b.feeds[1])[0];
    let seedLabel=own.seeds===6?"Choose Eternal Seed":"See seed recipes",worldTiming="";
    if(own.seeds===2){
      seedLabel="See affordable seeds";
      if(readyWorld){
        const name=readyWorld.card.name.replace(" Worldseed","");
        if(readyWorld.consecutive){
          seedLabel="Plant "+name;
          worldTiming="Your next two Pulses after planting will feed it.";
        }else{
          seedLabel="Plant "+name+" now";
          worldTiming="With this tree, Pulse on "+roundWord()+"s "+readyWorld.feeds.join(" and ")+" to earn seed 3. "+
            readyWorld.shortKeys.map(energyLink).join(" ");
        }
      }
    }
    const seedButton=offers.length?'<button id="recipes">'+seedLabel+'</button>':"";
    if(opening){
      $("goal").innerHTML='<strong>Choose your starter</strong><button id="pickStarter">See draft row</button><br><small>'+
        (s.draft.picks.length?"Orrin chose "+graftName(s.draft.picks[0].id)+".":"Your pick goes straight onto your tree.")+'</small>';
      $("pickStarter").onclick=()=>openTray("opening");
    }else if(challenge)renderChallenge(before);
    else if(done){
      const result=long?(s.winner==="draw"?"Both keepers grew "+target+" seeds. Draw.":s.winner===0?finishedName+" grown. You win.":"Orrin grew his final seed first."):
        awakening?(s.winner==="draw"?"Both keepers finished. Draw.":s.winner===0?"Worldseed ripe. Tree awake. You win.":"Orrin finished both goals first."):
        s.winner==="draw"?"Both Worldseeds ripened. Draw.":s.winner===0?"Your Worldseed ripened. You win.":"Orrin’s Worldseed ripened first.";
      const parent=s.trees[s.winner===1?1:0];
      const sprout=parent.forest&&parent.lastPulseColors?"<small>"+(s.winner===1?"Orrin’s":"Your")+" Forestseed sprouted with "+parent.lastPulseColors.map(cap).join(" and ")+" leaves.</small>":"";
      $("goal").innerHTML=sprout+'<strong>'+result+'</strong><button id="replay">Play again</button>';
      $("replay").onclick=()=>enter(s.mode,true);
    }else if(scar){
      $("goal").innerHTML='<strong>Choose a fruit scar</strong><button id="showScar">Choose your scar</button>'+
        '<br><small>This free choice opens Skyseed purchases.</small>';
      $("showScar").onclick=()=>openTray("seeds");
    }else if(gift){
      $("goal").innerHTML='<strong>Free gift ready</strong><button id="showGift">Choose your gift</button><br><small>+1 fresh energy on every Pulse.</small>';
      $("showGift").onclick=()=>openTray("seeds");
    }else if(long&&own.seeds===target){
      $("goal").innerHTML='<strong>'+finishedName+' grown</strong><br><small>'+
        (solo?"Extra graft slots open. Keep growing and try to beat your best Pulse.":"Orrin has one turn to tie.")+'</small>';
    }else if(long&&own.seeds>=3){
      const elder=own.seeds===4;
      $("goal").innerHTML='<strong>'+milestones[own.seeds]+(elder?' · '+own.elderPulses+' / '+R.elderPulseTarget+' Elder Pulses':"")+'</strong>'+
        seedButton+(elder&&own.elderPulses<R.elderPulseTarget?
          '<button id="findElderGrafts">Elder grafts</button>':"")+(own.seeds===6?'<button id="findAreaUpgrades">Area upgrades</button>'+
          (R.expansion(s)?'<button id="findGrand">Grand Pulse routes</button>':""):"")+
          '<br><small>'+lateGoal(own,before,Boolean(seedButton))+'</small>';
      $("findElderGrafts")?.addEventListener("click",()=>openTray("elder"));
      $("findAreaUpgrades")?.addEventListener("click",()=>openTray("upgrades"));
      $("findGrand")?.addEventListener("click",()=>openTray("grand"));
    }else if(own.world){
      const world=R.seedCards(s,2)[own.world.id];
      const gain=round===s.round?before.gain:gamePulse(own,R.omen(s,round)).gain;
      const willFeed=R.enough(gain,world.feed);
      if(own.world.pulses===1&&willFeed)worldTiming="1 of 2 feeds · Pulse now to earn seed 3.";
      if(!willFeed&&own.world.pulses<2){
        const next=feedingRounds(turn=>gamePulse(own,R.omen(s,turn)).gain,world.feed,round+1,2-own.world.pulses);
        if(next.length)worldTiming="With this tree, Pulse on "+roundWord()+(next.length>1?"s ":" ")+next.join(" and ")+" to earn seed 3.";
      }
      $("goal").innerHTML='<strong>'+world.name+' · '+own.world.pulses+' / 2 fed</strong>'+
        (own.world.pulses<2?'<button id="feedingGuide">Feeding help</button>':"")+'<br><small>'+
        (own.world.pulses===2?"Worldseed ripe. "+(awakening&&!own.awakened?
          R.growthCount(before)>=R.awakeningTarget?"Pulse to finish the duel.":"Get eight grafts firing together.":""):
          worldTiming|| (willFeed?"Next Pulse feeds it.":"Next Pulse needs "+tokens(shortage(gain,world.feed))+" more. See feeding help for your next steps."))+'</small>';
      $("feedingGuide")?.addEventListener("click",()=>openTray("worlds"));
    }else if(own.seeds===2){
      const closest=fits[0];
      let clue="";
      if(closest&&!readyWorld&&!tracked){
        const name=closest.card.name.replace(" Worldseed","");
        if(closest.gap){
          const key=R.energies.find(key=>closest.missing[key]>0);
          clue=name+" is closest. Tap "+cap(key)+" to find a source for its feed.";
        }else clue="Your tree can feed "+name+". Track it to see what to save for planting.";
      }
      $("goal").innerHTML='<strong>Seed 3 · Worldseed</strong>'+seedButton+
        '<br><small>'+(worldTiming||"Plant with saved energy. Then make the seed’s energy on two Pulses to earn seed 3.")+'</small>'+
        (clue?'<br><small>'+clue+'</small>':'');
    }else{
      $("goal").innerHTML='<strong>Next · '+milestones[own.seeds]+'</strong>'+seedButton+
        (!seedButton?'<br><small>'+seedSavingsHint(own,before)+'</small>':"");
    }
    $("recipes")?.addEventListener("click",()=>{
      const selected=tracked?.stage===own.seeds&&R.legal(s,{type:"seed",id:tracked.id})?
        {type:own.seeds===2?"world":"seed",id:tracked.id}:readyWorld?{type:"world",id:readyWorld.id}:null;
      openTray(seedTray(own),selected);
    });
    if(!done&&!challenge&&!opening&&!scar&&!gift&&own.seeds<target){
      if(tracked){
        const goal=$("goal");
        const change='<button type="button" id="seedPaths" class="tracked-name" aria-label="Change tracked seed, '+
          tracked.card.name+'">'+tracked.card.name+' <span aria-hidden="true">⌄</span></button>';
        if(tracked.stage===own.seeds){
          goal.querySelector(":scope > strong").outerHTML=change;
          goal.querySelector(":scope > small")?.remove();
          goal.querySelector(":scope > br")?.remove();
        }
        const next=round===s.round?before:gamePulse(own,R.omen(s,round));
        const timing=s.final?"Final reply · one action left.":worldTiming||feedCalendar(own,tracked,round);
        goal.insertAdjacentHTML("beforeend",'<div class="seed-ledger" aria-label="Tracked recipe">'+
          (tracked.stage!==own.seeds?'<strong>Tracking '+change+' · after Skyseed</strong>':'')+
          trackLines(own,tracked,next,round)+(timing?'<small class="track-timing">'+timing+'</small>':'')+'</div>');
      }else $("goal").insertAdjacentHTML("beforeend",'<button type="button" id="seedPaths">'+
        (own.seeds===2&&!own.world?"Find a Worldseed for my tree":"Track a seed")+'</button>');
      $("seedPaths").onclick=()=>{openTray("paths");$("trayTitle").focus({preventScroll:true});};
      $("goal").querySelectorAll("[data-find-energy]").forEach(button=>{
        button.onclick=()=>openTray("energy",{type:"energy",id:button.dataset.findEnergy});
      });
    }
    if(solo){
      $("goal").insertAdjacentHTML("beforeend",'<br><button id="showBest">Best Pulse'+
        (s.bestPulse?' · '+s.bestPulse.activeGrafts+' grafts':'')+'</button>');
      $("showBest").onclick=()=>openTray("best");
    }
    const last=challenge||solo?s.last[0]:s.last[1]||s.last[0];
    $("lastMove").textContent=s.final?(long?(s.active===0?"Orrin grew his final seed. Grow yours this turn to tie.":
      "Your final seed is grown. Orrin gets one final turn to tie."):awakening?(s.active===0?"Orrin finished both goals. Complete yours this turn to tie.":
      "You finished both goals. Orrin has one turn to tie."):s.active===0?
      "Orrin finished. A pulse can tie only if it ripens your Worldseed.":
      "Your Worldseed ripened. Orrin gets one final turn to tie."):describe(last,last?.who?"Orrin":"You");
    guidance(before);
    updateMarks(before);
    renderTray();
    draw();
  }
  async function play(move,token){
    const before=s.trees[s.active];
    const choice=s.active===0?decisionSeed():null,choiceRound=s.round;
    const beforeTree={...before,grafts:[...before.grafts],world:before.world&&{...before.world}};
    const event=R.apply(s,move);
    if(!event)return;
    if(choice)s.plantLesson={feedback:decisionResult(choice,move,event,s.trees[0],choiceRound+1,beforeTree)};
    else if(event.who===0&&s.plantLesson?.feedback)s.plantLesson={done:true};
    clearFinishedTrack();
    // Keep the recommendation keyed to the game state, including the free scar choice.
    adviceState=null;
    const duration=reduce.matches?45:event.packets?Math.min(1480,850+event.packets.length*56):move.type==="scar"||move.type==="gift"?160:750;
    motion={event,beforeTree,start:performance.now(),duration};
    if(!save()){home();return;}
    render();
    await wait(duration);
    if(token===run)motion=null;
  }
  async function reply(token){
    busy=true;
    while(token===run&&s.active===1&&s.winner===null){
      const move=R.opponentMove(s);
      await play(move,token);
    }
    if(token===run){busy=false;render();}
  }
  async function act(move){
    if(!s||busy||s.active!==0||!R.legal(s,move))return;
    endRehearsal();
    const token=run;
    viewer=0;tray=null;selection=null;replacing=null;busy=true;
    await play(move,token);
    if(token===run)await reply(token);
  }
  $("tutorial").onclick=()=>enter("tutorial");
  $("standard").onclick=()=>enter("standard");
  $("draft").onclick=()=>enter("draft");
  $("workshop").onclick=()=>enter("workshop");
  $("challenge").onclick=()=>enter("challenge");
  $("menu").onclick=home;
  $("resetPage").onclick=()=>{
    const url=new URL(location.href);
    if(url.searchParams.has("mode")){
      url.searchParams.delete("mode");
      location.replace(url.href);
    }else location.reload();
  };
  $("savedGames").onclick=()=>{
    renderSavedGames();
    $("saveManager").showModal();
  };
  $("saveList").onclick=event=>{
    const mode=event.target.closest("[data-delete-save]")?.dataset.deleteSave;
    if(mode)confirmSaveDeletion(mode);
  };
  $("deleteAllSaves").onclick=()=>confirmSaveDeletion(null);
  $("deleteSaveConfirm").onclose=()=>{
    if($("deleteSaveConfirm").returnValue!=="delete")return;
    let message=deleteModes.length===1?"Save deleted.":"Saves deleted.";
    try{for(const mode of deleteModes)localStorage.removeItem(storage+mode);}
    catch{message="Couldn’t finish deleting. The list shows what is still saved.";}
    deleteModes=[];
    home();
    renderSavedGames(message);
    $("saveManagerTitle").focus();
  };
  addEventListener("storage",event=>{
    const livingGrove=event.key===null||Object.keys(gameModes).some(mode=>event.key===storage+mode);
    if(event.storageArea!==localStorage||!livingGrove)return;
    if(!s||event.newValue===null&&(event.key===null||event.key===storage+s.mode))home();
    if($("saveManager").open)renderSavedGames();
  });
  function confirmRestart(mode,lessonId=null){
    restartMode=mode;
    restartLesson=lessonId;
    $("restartTitle").textContent="Start a new "+gameModes[mode]+"?";
    $("restartCopy").textContent="This replaces your current "+gameModes[mode]+" save.";
    $("restartCommit").textContent=mode==="workshop"?"Start new workshop":mode==="challenge"?"Start new challenge":"Start new duel";
    $("restart").returnValue="cancel";
    $("restart").showModal();
  }
  $("newStandard").onclick=()=>confirmRestart("standard");
  $("newDraft").onclick=()=>confirmRestart("draft");
  $("newWorkshop").onclick=()=>$("workshopPicker").showModal();
  $("newTutorial").onclick=()=>$("lessonPicker").showModal();
  $("newChallenge").onclick=()=>$("challengePicker").showModal();
  $("restart").onclose=()=>{if($("restart").returnValue==="confirm")enter(restartMode,true,restartLesson);};
  $("liftConfirm").onclose=()=>{if($("liftConfirm").returnValue==="lift")act({type:"lift"});};
  $("lessonChoices").innerHTML=Object.entries(R.tutorialPaths).map(([id,lesson])=>
    '<button type="button" class="choice" data-lesson="'+id+'"><img src="'+tile(lesson.energy)+'" alt="">'+
    '<span class="choice-body"><b>'+lesson.name+'</b><small>'+lesson.description+'</small></span></button>').join("");
  $("lessonChoices").onclick=event=>{
    const id=event.target.closest("[data-lesson]")?.dataset.lesson;
    if(!id)return;
    $("lessonPicker").close();
    if(read("tutorial")?.winner===null)confirmRestart("tutorial",id);
    else enter("tutorial",true,id);
  };
  $("challengeChoices").innerHTML=Object.entries(R.challenges).map(([id,challenge])=>
    '<button type="button" class="choice" data-challenge="'+id+'"><img src="'+tile(challenge.energy)+'" alt="">'+
    '<span class="choice-body"><b>'+challenge.name+'</b><small>'+challenge.turns+' turns · '+challenge.goal+'</small></span></button>').join("");
  $("challengeChoices").onclick=event=>{
    const id=event.target.closest("[data-challenge]")?.dataset.challenge;
    if(!id)return;
    $("challengePicker").close();
    if(read("challenge")?.winner===null)confirmRestart("challenge",id);
    else enter("challenge",true,id);
  };
  $("workshopChoices").onclick=event=>{
    const id=event.target.closest("[data-workshop]")?.dataset.workshop;
    if(!id)return;
    $("workshopPicker").close();
    if(read("workshop")?.winner===null)confirmRestart("workshop",id);
    else enter("workshop",true,id);
  };
  $("marketBadge").onclick=()=>openTray("market");
  $("help").onclick=()=>$("rules").showModal();
  $("pulse").onclick=()=>act({type:"pulse"});
  $("grow").onclick=()=>{
    const tree=s.trees[0];
    if(tray&&tray!=="flow")closeTray();
    else openTray(R.drafting(s)?"opening":tree.seeds===1&&!tree.scar||R.giftDue(s,tree)?"seeds":growArea);
  };
  $("flow").onclick=()=>tray==="flow"?closeTray():openTray("flow");
  $("rehearse").onclick=()=>{
    if(rehearsal){endRehearsal();draw();return;}
    if(!s||busy||s.active!==0)return;
    viewer=0;closeTray();render();
    if(tray)closeTray();
    rehearsal={event:{type:"pulse",...R.inspectPulse(s,s.trees[0],R.omen(s))}};
    $("rehearsal").hidden=false;$("rehearse").setAttribute("aria-expanded","true");
    showStep(0,!reduce.matches&&!matchMedia("(max-width: 700px)").matches);
  };
  [...$("previewSteps").children].forEach((button,i)=>button.onclick=()=>showStep(i));
  $("endPreview").onclick=()=>{endRehearsal();draw();$("rehearse").focus();};
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&rehearsal&&!document.querySelector("dialog[open]"))$("endPreview").click();
  });
  $("visitor").onclick=()=>{
    endRehearsal();draw();
    const moth=R.mothFor(s,0),actions=$("mothActions");actions.replaceChildren();
    const option=(label,fn)=>{const b=document.createElement("button");b.textContent=label;b.onclick=fn;actions.append(b);};
    const settle=keep=>{
      $("mothDialog").close();
      if(R.chooseMoth(s,keep)&&!save()){home();return;}
      render();
    };
    const lines={offered:"Both boughs fed "+(R.grafts[moth?.perch]?.name||"the crown")+". A Bridge Moth has landed. Let it rest here for a future Pulse?",
      resting:"The moth can carry 1 fresh energy across the tree once. Choose a flight to wake a resting graft on this Pulse, or keep it for later.",
      spent:"Your moth made its delivery and flew on.",declined:"The moth continued through the grove."};
    let note=lines[moth?.status]||"Ripen your third seed, then Pulse with both boughs supplying the same crown graft. A Bridge Moth can visit your tree.";
    if(moth?.status==="offered"){option("Let it stay",()=>settle(true));option("Let it fly on",()=>settle(false));}
    function describeFlight(flight,spent){
      const downstream=flight.wakes.filter(id=>id!==flight.target).map(graftName);
      return graftName(flight.target)+(spent?" was":" is")+" dormant without help. "+graftName(flight.source)+
        (spent?" sent":" can send")+" 1 "+cap(flight.energy)+" across the tree to wake it. "+
        (downstream.length?"That also wakes "+downstream.join(" and ")+". ":"")+
        "Extra fresh energy this Pulse: "+energyText(flight.extra)+".";
    }
    if(moth?.flight){
      const flight=moth.flight,offer=channelOffer();
      note=describeFlight(flight,true)+" The moth has flown on.";
      if(offer){
        note=graftName(flight.source)+" can keep sending 1 "+cap(flight.energy)+" to "+graftName(flight.target)+". "+offer.price+". "+offer.effect;
        const tree=s.trees[0];
        if(tree.channel)note+=" Replaces "+graftName(tree.channel.source)+" → "+graftName(tree.channel.target)+".";
        if(R.legal(s,offer.move))option("Build permanent channel",()=>{
          $("mothDialog").close();act(offer.move);
        });
        else note+=" Save "+energyText(shortage(tree.bank,R.channelCost))+" more to connect it.";
      }
    }
    if(moth?.status==="resting"){
      const routes=s.active===0&&!busy&&R.legal(s,{type:"pulse"})?R.mothRoutes(s):[];
      if(!routes.length){
        const tree=s.trees[0],forecast=R.inspectPulse(s,tree,R.omen(s));
        note=forecast.dormant.length?"One delivery can’t wake a graft this turn. ":"Every graft already fires on this Pulse. ";
        const links=forecast.packets.flatMap(output=>{
          const graft=tree.grafts.find(entry=>entry.id===output.to);
          const needs=graft&&R.pulseCard(graft,edition()).needs;
          const input=forecast.packets.find(p=>output.from.includes(p.to)&&needs?.[p.energy]);
          return input?[{input,output}]:[];
        });
        const link=links.find(({input})=>input.to!=="base")||links[0];
        if(link)note+=graftName(link.input.to)+" supplies "+cap(link.input.energy)+" to "+graftName(link.output.to)+", which produces "+link.output.amount+" "+cap(link.output.energy)+". ";
        note+="Your moth keeps its flight.";
      }
      for(const route of routes)option("Preview "+graftName(route.source)+" → "+graftName(route.target)+" · 1 "+cap(route.energy),()=>{
        actions.replaceChildren();
        $("mothNote").textContent=describeFlight(R.mothFlight(s,route),false)+" This uses the moth’s one flight.";
        option("Pulse with the moth",()=>{$("mothDialog").close();act({type:"pulse",delivery:route});});
        option("Back to flights",()=>{$("mothDialog").close();$("visitor").click();});
        actions.firstElementChild.focus();
      });
    }
    $("mothTitle").textContent=channelOffer()?"Keep this connection?":"Bridge Moth";
    $("mothNote").textContent=note;$("mothDialog").showModal();
  };
  function closeTray(){
    const inspected=tray==="graftinfo"?selection?.id:null;
    const paths=tray==="paths";
    tray=null;selection=null;replacing=null;
    // The free fruit choice can be reopened through Grow.
    $("tray").hidden=true;$("grow").setAttribute("aria-expanded","false");
    $("flow").setAttribute("aria-expanded","false");
    updateMarks();draw();
    if(inspected)$("graftMarks").querySelector('[data-inspect-graft="'+inspected+'"]')?.focus({preventScroll:true});
    if(paths)$("seedPaths")?.focus({preventScroll:true});
  }
  $("closeTray").onclick=closeTray;
  $("pruneControls").onchange=event=>{
    if(event.target.id!=="replaceFrom")return;
    replacing=event.target.value||null;
    selection=null;
    renderTray();draw();
    $("replaceFrom")?.focus({preventScroll:true});
  };
  $("engineControls").onchange=event=>{
    if(event.target.id!=="engineTarget")return;
    engineTarget=event.target.value;
    selection=null;
    renderTray();draw();
    $("engineTarget")?.focus({preventScroll:true});
  };
  $("regionMarks").onclick=event=>{
    const region=event.target.closest("[data-region]")?.dataset.region;
    if(region)openTray(region);
  };
  function inspectGraft(id){
    openTray("graftinfo",{type:"inspect",id});
    $("trayTitle").focus({preventScroll:true});
  }
  $("graftMarks").onclick=event=>{
    if(event.target.closest(".branch-buds")){openBuds();return;}
    const pod=event.target.closest("[data-pod]");
    if(pod){
      const i=Number(pod.dataset.pod),tree=s.trees[viewer];
      $("podName").textContent=i===2&&tree.world?R.seedCards(s,2)[tree.world.id].name:i===7&&tree.offshoot?R.seedCards(s,7)[tree.offshoot].name:i===8&&tree.forest?R.seedCards(s,8)[tree.forest].name:milestones[i];
      $("podPicture").src=ArenaFlora.seedFile(i);
      $("podHistory").textContent=(viewer?"Orrin grew":"You grew")+" this as seed "+(i+1)+" of "+R.seedTarget(s)+". "+
        ["It opened the bridge and more room for grafts.","It opened the crown of the tree.","Two feeding Pulses ripened it.",
         "It opened room for Elder grafts.","It opened the Groveseed recipes.","It opened area upgrades.",R.seedTarget(s)===7?"It completed the seven-seed tree.":"It opened the Daughterseeds.",tree.offshoot?"It adds 2 fresh "+cap(tree.offshoot)+" at your roots.":"","It completed your forest."][i];
      $("podDetail").showModal();return;
    }
    const id=event.target.closest("[data-inspect-graft]")?.dataset.inspectGraft;
    if(id)inspectGraft(id);
  };
  $("regions").onclick=event=>{
    const region=event.target.closest("[data-tray]")?.dataset.tray;
    if(region)openTray(region);
  };
  function toggleTrack(button){
    const stage=Number(button.dataset.trackStage),id=button.dataset.trackSeed,tree=s.trees[0];
    if(s.winner!==null||s.mode==="challenge"||!(stage===tree.seeds||stage===2&&tree.seeds<2)||
       !Object.hasOwn(R.seedCards(s,stage),id)||stage===2&&tree.world&&tree.world.id!==id)return;
    if(s.trackedSeed?.stage===stage&&s.trackedSeed.id===id)delete s.trackedSeed;
    else s.trackedSeed={stage,id};
    if(!save()){home();return;}
    render();
    const target=$("tray").querySelector('[data-track-seed="'+id+'"][data-track-stage="'+stage+'"]');
    if(target){
      const details=target.closest("details");
      if(details)details.open=true;
      target.focus({preventScroll:true});
    }
  }
  $("preview").onclick=event=>{
    const button=event.target.closest("[data-track-seed]");
    if(button)toggleTrack(button);
  };
  $("choices").onclick=event=>{
    const pin=event.target.closest("[data-track-seed]");
    if(pin){toggleTrack(pin);return;}
    const path=event.target.closest("[data-path-stage]");
    if(path){pathStage=Number(path.dataset.pathStage);renderTray();$("choices").querySelector("[data-path-stage]")?.focus();return;}
    const graft=event.target.closest("[data-inspect-graft]")?.dataset.inspectGraft;
    if(graft){inspectGraft(graft);return;}
    if(event.target.closest("[data-seed-paths]")){openTray("paths");return;}
    if(event.target.closest("[data-buy-seeds]")){openTray(seedTray(s.trees[0]));return;}
    if(event.target.closest("[data-grand-routes]")){openTray("grand");return;}
    const energy=event.target.closest("[data-find-energy]")?.dataset.findEnergy;
    if(energy){openTray("energy",{type:"energy",id:energy});return;}
    const target=event.target.closest("[data-world-graft]");
    if(target){
      const {worldGraft:id,worldRegion:region}=target.dataset;
      openTray(region,{type:"graft",id,region});
      $("preview").scrollIntoView({block:"nearest"});
      return;
    }
    const world=event.target.closest("[data-world]")?.dataset.world;
    if(world){
      selection={type:"world",id:world};
      renderTray();
      $("worldGuide")?.scrollIntoView({block:"nearest"});
      $("choices").querySelector('[data-world="'+world+'"]')?.focus({preventScroll:true});
      return;
    }
    const index=event.target.closest("[data-option]")?.dataset.option;
    if(index===undefined)return;
    selection=visibleOptions(options())[Number(index)]?.move;
    renderTray();draw();
    if(selection){
      $("preview").scrollIntoView({block:"nearest"});
      const btn=$("commit");
      (btn&&!btn.disabled?btn:$("choices").querySelector('[data-option="'+index+'"]'))?.focus({preventScroll:true});
    }
  };
  $("reserve").onclick=event=>{
    const key=event.target.closest("[data-energy]")?.dataset.energy;
    if(!key)return;
    openTray("energy",{type:"energy",id:key});
  };
  document.querySelectorAll("[data-keeper]").forEach(button=>button.onclick=()=>{
    endRehearsal();
    const id=Number(button.dataset.keeper);
    viewer=id===viewer?0:id;
    if(viewer!==0||tray==="graftinfo"){tray=null;selection=null;replacing=null;}
    render();
  });
  $("energyGuide").innerHTML=Object.entries(energyWords).map(([key,text])=>
    '<section id="about-'+key+'"><strong class="energy-word" '+energyStyle(key)+'>'+cap(key)+'</strong>'+text+'</section>').join("");
  new ResizeObserver(()=>{updateMarks();draw();}).observe(canvas);
  new ResizeObserver(()=>draw()).observe(rivalCanvas);
  addEventListener("arena-art-ready",()=>{if($("arenaHome").hidden)draw();});
  reduce.addEventListener("change",()=>{draw();startAmbient();});
  home();
  const requested=new URLSearchParams(location.search).get("mode");
  if(Object.hasOwn(gameModes,requested))enter(requested);
})();
