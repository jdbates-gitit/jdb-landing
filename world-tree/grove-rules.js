(() => {
  "use strict";
  const energies=["earth","soul","light","wind","space","time"];
  const colors={earth:"#e2b980",soul:"#f4a8ce",light:"#ffdc83",wind:"#95eac9",space:"#b9b7ff",time:"#ffac80"};
  const grafts={
    moth:{name:"Lantern Moth",stage:0,cost:{earth:2},energy:"soul",copy:"Adds 1 Soul every time you Pulse."},
    root:{name:"Stonewell Root",stage:0,cost:{earth:3},energy:"earth",copy:"Adds 1 Earth every time you Pulse."},
    sun:{name:"Sunleaf",stage:1,cost:{earth:3,soul:1},energy:"light",copy:"When your pulse makes Soul, Sunleaf adds 2 Light.",pair:"sail"},
    fern:{name:"Windfern",stage:1,cost:{earth:2,soul:1},energy:"wind",copy:"When your pulse makes Soul, Windfern adds 2 Wind.",pair:"dawn"},
    sail:{name:"Sky Sail",stage:1,cost:{earth:2,light:2},energy:"wind",copy:"When Sunleaf makes Light, Sky Sail adds 1 Wind to the same pulse.",parent:"sun"},
    dawn:{name:"Dawn Orchid",stage:1,cost:{earth:2,wind:2},energy:"light",copy:"When Windfern makes Wind, Dawn Orchid adds 1 Light to the same pulse.",parent:"fern"},
    star:{name:"Star Gate",stage:1,cost:{earth:5,light:1,wind:1},energy:"space",copy:"Adds 1 Space when the same pulse makes Light and Wind."},
    amber:{name:"Amber Ring",stage:2,cost:{earth:2,space:1},energy:"time",copy:"The first pulse that makes Space charges it. Your next pulse adds 1 Time."},
    veil:{name:"Honey Veil",stage:1,cost:{earth:3,light:2},energy:"wind",copy:"Adds 2 Wind when the same pulse makes at least 2 Light and 1 Soul."},
    cloud:{name:"Cloud Orchid",stage:1,cost:{earth:3,wind:2},energy:"light",copy:"Adds 2 Light when the same pulse makes at least 2 Wind and 1 Soul."},
    cap:{name:"Mooncap Colony",stage:1,cost:{earth:2,soul:2},energy:"soul",copy:"Adds 1 Soul and 2 Earth when the same pulse makes Soul and Wind."},
    prism:{name:"Prism Nest",stage:2,cost:{earth:4,light:1,wind:1},energy:"space",copy:"Adds 1 Space when a pulse makes Light and Wind. Make at least 3 of each to get 2 Space."},
    glass:{name:"Hourglass Vine",stage:2,cost:{earth:3,space:2},energy:"time",copy:"Adds 1 Time right away when the same pulse makes at least 2 Space."},
    echo:{name:"Echo Lotus",stage:2,cost:{earth:2,soul:2},energy:"space",copy:"Adds 2 Space and 1 Light when the same pulse makes Time and Soul."}
  };
  const seeds=[
    {name:"Rootseed",cost:{earth:2,soul:2},purpose:"Scores seed 1 of 3 and unlocks Sunleaf and Windfern."},
    {name:"Skyseed",cost:{light:2,wind:2},purpose:"Scores seed 2 of 3 and unlocks Amber Ring once you have a source of Space."},
    {name:"Worldseed",cost:{space:2,time:2},purpose:"Grow this seed to win the duel."}
  ];
  const makeBank=()=>Object.fromEntries(energies.map(k=>[k,0]));
  const tree=()=>({bank:makeBank(),grown:[],seeds:0,scar:null,charged:false});
  const sites=[
    {name:"Spring Glade",art:"eldergrove",season:"spring",tint:"#9fdf9c",weather:"sun"},
    {name:"Autumn Ravine",art:"violet-grove",season:"autumn",tint:"#ef9b79",weather:"mist"},
    {name:"Frost Glen",art:"frost-glen",season:"frost",tint:"#bce9f5",weather:"snow"},
    {name:"Tidal Grove",art:"tidal-grove",season:"tidal",tint:"#ffe3a9",weather:"tide"},
    {name:"Moon Basin",art:"moon-basin",season:"moon",tint:"#b6c1ff",weather:"mist"}
  ];
  const recipes=[
    {name:"Heartwood",cost:{space:4,time:3,soul:12}},
    {name:"Starfall",cost:{space:7,time:3,light:3}},
    {name:"Solstice",cost:{space:3,time:4,wind:3}}
  ];
  const wildGrafts=[["veil","cloud","cap"],["prism","glass","echo"]];
  const wildIds=wildGrafts.flat();
  function randomizer(seed){
    let n=seed>>>0;
    return length=>{
      n=(n+0x9e3779b9)>>>0;
      let x=Math.imul(n^(n>>>16),0x21f0aaad);
      x=Math.imul(x^(x>>>15),0x735a2d97);
      return ((x^(x>>>15))>>>0)%length;
    };
  }
  function conditions(seed){
    const roll=randomizer(seed);
    const a=roll(sites.length),b=(a+1+roll(sites.length-1))%sites.length;
    const wild=wildGrafts.flatMap(group=>{const skip=roll(group.length);return group.filter((_,i)=>i!==skip);});
    const cycle=["earth","soul","light","wind","space","time"];
    for(let i=cycle.length-1;i>0;i--){const j=roll(i+1);[cycle[i],cycle[j]]=[cycle[j],cycle[i]];}
    return {seed,sites:[a,b],wild,cycle,recipe:roll(recipes.length)};
  }
  // This tutorial opening lets the player go first and teaches a shared graft, Time, and the final reply.
  function fresh(mode,seed=mode==="tutorial"?835829:Date.now()){
    const first=Math.floor(seed/11)%2;
    return {mode,opponentPath:Math.floor(seed/7)%2===0?"fern":"sun",
      first,active:first,round:1,winner:null,trees:[tree(),tree()],log:[],
      conditions:conditions(seed),equalTurns:true};
  }
  const owned=(p,id)=>p.grown.includes(id);
  function recipe(p,s){
    if(p.seeds===1){const n=(s?.conditions?3:2)-Number(p.scar==="blossom");return {light:n,wind:n};}
    if(p.seeds===2&&s?.conditions)return recipes[s.conditions.recipe].cost;
    return seeds[p.seeds]?.cost;
  }
  const omen=(s,round=s.round)=>s.conditions?.cycle[(round-1)%6];
  const afford=(p,cost)=>Object.entries(cost).every(([k,n])=>p.bank[k]>=n);
  function offers(p,s,who=s?.active){
    const other=s?.trees[1-who];
    return Object.entries(grafts).filter(([id,g])=>{
      if(owned(p,id)||g.stage>p.seeds)return false;
      if(g.parent&&!owned(p,g.parent))return false;
      if(id==="sun"&&owned(p,"fern")||id==="fern"&&owned(p,"sun"))return false;
      if(id==="star"&&!["sail","dawn","veil","cloud"].some(k=>owned(p,k)))return false;
      if(id==="amber"&&!owned(p,"star")&&!owned(p,"prism"))return false;
      if(wildIds.includes(id)){
        if(!s?.conditions?.wild.includes(id)||other&&owned(other,id))return false;
        if(["veil","cloud","cap"].includes(id)&&!owned(p,"sun")&&!owned(p,"fern"))return false;
        if(id==="veil"&&!["sun","dawn","cloud"].some(k=>owned(p,k)))return false;
        if(id==="cloud"&&!["fern","sail","veil"].some(k=>owned(p,k)))return false;
      }
      return true;
    }).map(([id])=>id);
  }
  function pulse(p,boost){
    const packets=[],gain=makeBank(),source={};
    const flow=(energy,amount,from,to)=>{
      const favored=boost===energy&&gain[energy]===0;
      if(favored)amount++;
      gain[energy]+=amount;source[energy]=to;
      packets.push({energy,amount,from,to,...(favored?{favored:true}:{})});
    };
    flow("earth",2+Number(owned(p,"root"))+Number(p.scar==="nursery"),null,"root");
    if(gain.earth && owned(p,"moth"))flow("soul",1,"root","moth");
    if(gain.soul && owned(p,"sun"))flow("light",2,"moth","sun");
    if(gain.soul && owned(p,"fern"))flow("wind",2,"moth","fern");
    if(gain.light && owned(p,"sail"))flow("wind",1,"sun","sail");
    if(gain.wind && owned(p,"dawn"))flow("light",1,"fern","dawn");
    const converters=owned(p,"fern")?["cloud","veil"]:["veil","cloud"];
    for(const id of converters){
      const input=id==="veil"?"light":"wind";
      if(gain[input]>=2&&gain.soul&&owned(p,id))flow(grafts[id].energy,2,[source[input],source.soul],id);
    }
    if(gain.soul && gain.wind && owned(p,"cap")){
      flow("earth",2,[source.soul,source.wind],"cap");flow("soul",1,"cap","cap");
    }
    if(gain.light && gain.wind){
      const inputs=[source.light,source.wind];
      if(owned(p,"star"))flow("space",1,inputs,"star");
      if(owned(p,"prism"))flow("space",gain.light>=3&&gain.wind>=3?2:1,inputs,"prism");
    }
    if(p.charged && owned(p,"amber"))flow("time",1,null,"amber");
    const charged=owned(p,"amber")&&gain.space>0;
    if(charged)packets.push({energy:"space",amount:0,from:source.space,to:"amber"});
    if(gain.space>=2 && owned(p,"glass")){
      const spaceSources=packets.filter(packet=>packet.energy==="space"&&packet.amount>0).map(packet=>packet.to);
      flow("time",1,spaceSources,"glass");
    }
    if(gain.time && gain.soul && owned(p,"echo")){
      flow("space",2,[source.time,source.soul],"echo");flow("light",1,"echo","echo");
    }
    return {gain,packets,charged};
  }
  function legal(s,id){
    if(s.winner!==null)return false;
    const p=s.trees[s.active];
    if(p.seeds===3)return false;
    if(p.seeds===1&&!p.scar)return id==="blossom"||id==="nursery";
    if(id==="pulse")return true;
    if(id==="seed")return afford(p,recipe(p,s));
    return offers(p,s).includes(id)&&afford(p,grafts[id].cost);
  }
  const costs=(p,id,s)=>id==="seed"?recipe(p,s):grafts[id].cost;
  function apply(s,id){
    if(!legal(s,id))return null;
    const who=s.active,p=s.trees[who],seed=p.seeds;
    const result={id,who,seed};
    if(id==="blossom"||id==="nursery"){p.scar=id;return result;}
    if(id==="pulse"){
      Object.assign(result,pulse(p,omen(s)));p.charged=result.charged;
      for(const k of energies)p.bank[k]+=result.gain[k];
    }else{
      for(const [k,n] of Object.entries(costs(p,id,s)))p.bank[k]-=n;
      if(id==="seed")p.seeds++;
      else p.grown.push(id);
    }
    if(s.finalReply){
      s.winner=p.seeds===3?"draw":s.first;
      s.finalReply=false;
    }else if(p.seeds===3){
      if(s.equalTurns&&who===s.first)s.finalReply=true;
      else s.winner=who;
    }
    if(s.winner===null){s.active=1-who;if(s.active===s.first)s.round++;}
    return result;
  }
  function suggest(s,preferred="sun"){
    const p=s.trees[s.active];
    if(s.finalReply){
      if(p.seeds===1&&!p.scar)return "blossom";
      return p.seeds===2&&legal(s,"seed")?"seed":"pulse";
    }
    if(s.conditions)return planMove(s,preferred);
    if(p.seeds===1&&!p.scar)return preferred==="sun"?"blossom":"nursery";
    if(p.scar==="nursery"&&legal(s,"star"))return "star";
    if(legal(s,"seed"))return "seed";
    if(!owned(p,"moth"))return legal(s,"moth")?"moth":"pulse";
    if(p.seeds===0)return "pulse";
    const primary=owned(p,"sun")?"sun":owned(p,"fern")?"fern":preferred;
    const companion=grafts[primary].pair;
    if(!owned(p,primary))return legal(s,primary)?primary:"pulse";
    if(!owned(p,companion))return legal(s,companion)?companion:"pulse";
    if(legal(s,"star"))return "star";
    if(legal(s,"amber"))return "amber";
    return "pulse";
  }
  function nextInPlan(s,plan){
    const p=s.trees[s.active],ready=id=>legal(s,id);
    if(p.seeds===1&&!p.scar)return plan.scar;
    if(p.seeds===0){
      if(ready("seed"))return "seed";
      return ready("moth")?"moth":"pulse";
    }
    if(p.seeds===2&&ready("seed"))return "seed";
    const primary=owned(p,"sun")?"sun":owned(p,"fern")?"fern":plan.primary;
    if(!owned(p,primary))return ready(primary)?primary:"pulse";
    const wildSide=primary==="sun"?"veil":"cloud";
    const available=offers(p,s);
    const side=plan.wild&&available.includes(wildSide)?wildSide:grafts[primary].pair;
    if(!["sail","dawn","veil","cloud"].some(k=>owned(p,k)))return ready(side)?side:"pulse";
    if(plan.double&&!owned(p,grafts[primary].pair)&&ready(grafts[primary].pair))return grafts[primary].pair;
    if(plan.combo&&s.conditions.recipe===0&&ready("cap"))return "cap";
    if(p.seeds===1&&p.scar==="nursery"&&ready("star"))return "star";
    if(p.seeds===1)return ready("seed")?"seed":"pulse";
    if(!owned(p,"star")&&!owned(p,"prism")){
      if(plan.wild&&ready("prism"))return "prism";
      return ready("star")?"star":"pulse";
    }
    if(plan.combo){
      if(ready("glass")&&pulse(p,omen(s)).gain.space>=2)return "glass";
      if(ready("prism"))return "prism";
      if((owned(p,"amber")||owned(p,"glass"))&&ready("echo"))return "echo";
    }
    if(ready("amber")&&!owned(p,"glass"))return "amber";
    return "pulse";
  }
  function planMove(s,preferred){
    const who=s.active;
    let best="pulse",score=Infinity;
    for(const primary of [preferred,preferred==="sun"?"fern":"sun"])
      for(const scar of ["blossom","nursery"])
        for(const wild of [true,false])
          for(const combo of [true,false])
            for(const hold of [false,true]){
              const plan={primary,scar,wild,combo,double:wild&&combo};
              const sim={...s,equalTurns:false,trees:s.trees.map(p=>({...p,bank:{...p.bank},grown:[...p.grown]}))};
              const action=hold&&legal(sim,"pulse")?"pulse":nextInPlan(sim,plan);
              let turns=0,moves=0;
              while(moves++<39&&sim.winner===null){
                const round=sim.round,id=moves===1?action:nextInPlan(sim,plan);
                if(!apply(sim,id))break;
                if(id!=="blossom"&&id!=="nursery")turns++;
                sim.active=who;sim.round=round+Number(id!=="blossom"&&id!=="nursery");
                if(turns>score)break;
              }
              const pace=turns+Number(primary!==preferred)*.05+Number(!wild)*.02;
              if(sim.winner===who&&pace<score){best=action;score=pace;}
            }
    return best;
  }
  const api={energies,colors,grafts,seeds,sites,recipes,wildIds,fresh,recipe,omen,offers,pulse,legal,apply,suggest};
  if(typeof module==="object")module.exports=api;
  else window.Grove=api;
})();
